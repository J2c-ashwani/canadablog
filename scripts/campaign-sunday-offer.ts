import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

type SendStateEntry = {
  email: string;
  status: 'sent' | 'failed' | 'skipped';
  subjectVariant?: 'A' | 'B' | 'C';
  consentType?: string;
  timezoneBucket?: string;
  provider?: string;
  providerMessageId?: string;
  actionId?: string;
  error?: string;
  timestamp: string;
};

type CampaignStateFile = {
  campaignId: string;
  updatedAt: string;
  sentEmails: string[];
  entries: Record<string, SendStateEntry>;
};

const STATE_FILE = path.join(process.cwd(), 'reports', 'sunday-offer-2026-12-13-state.json');
const LIVE_CONFIRM_PHRASE = 'SEND_SUNDAY_NINE_DOLLAR_CAMPAIGN';

function parseArgs(argv: string[]) {
  const args: Record<string, string | boolean> = {};
  for (const token of argv) {
    if (!token.startsWith('--')) continue;
    const eq = token.indexOf('=');
    if (eq === -1) {
      args[token.slice(2)] = true;
    } else {
      args[token.slice(2, eq)] = token.slice(eq + 1);
    }
  }
  return args;
}

function loadState(): CampaignStateFile {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) as CampaignStateFile;
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.sentEmails)) {
        return {
          campaignId: parsed.campaignId || 'sunday_funding_special_2026_12_13',
          updatedAt: parsed.updatedAt || new Date().toISOString(),
          sentEmails: parsed.sentEmails,
          entries: parsed.entries || {},
        };
      }
    }
  } catch {
    // Corrupted state falls back to empty while Sheet leadActivity remains authoritative.
  }
  return {
    campaignId: 'sunday_funding_special_2026_12_13',
    updatedAt: new Date().toISOString(),
    sentEmails: [],
    entries: {},
  };
}

function saveState(state: CampaignStateFile) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  state.updatedAt = new Date().toISOString();
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  return `${(local || '').slice(0, 2)}***@${domain}`;
}

async function checkDomainHasMx(domain: string): Promise<boolean> {
  const timeout = new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 4500));
  const lookup = (async () => {
    try {
      const mx = await dns.resolveMx(domain);
      if (Array.isArray(mx) && mx.length > 0) return true;
    } catch {
      // Fall back to A record check only on ENODATA/ENOTFOUND if domain exists.
    }
    try {
      const a = await dns.resolve4(domain);
      return Array.isArray(a) && a.length > 0;
    } catch {
      return false;
    }
  })();
  return Promise.race([lookup, timeout]);
}

async function resolveDeadMxDomains(emails: string[]): Promise<Set<string>> {
  const domains = [...new Set(emails.map((e) => e.split('@')[1]?.toLowerCase() || '').filter(Boolean))];
  const dead = new Set<string>();
  const CONCURRENCY = 20;
  for (let i = 0; i < domains.length; i += CONCURRENCY) {
    const chunk = domains.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      chunk.map(async (domain) => ({ domain, valid: await checkDomainHasMx(domain) }))
    );
    for (const r of results) {
      if (!r.valid) dead.add(r.domain);
    }
  }
  return dead;
}

async function sleep(ms: number) {
  if (ms <= 0) return;
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const isLive = Boolean(args.live);
  const testTo = typeof args['test-to'] === 'string' ? args['test-to'].trim().toLowerCase() : '';
  const skipMx = Boolean(args['skip-mx']);
  const cooldownHours =
    args['cooldown-hours'] !== undefined
      ? Math.max(0, Number(args['cooldown-hours']) || 0)
      : 48;
  const batchLimit = Math.max(1, Math.min(500, Number(args.batch || 25) || 25));
  const delayMs = Math.max(150, Math.min(5000, Number(args['delay-ms'] || 450) || 450));
  const windowArg = String(args.window || 'DUE').trim().toUpperCase();
  const variantArg = typeof args.variant === 'string' ? args.variant.trim().toUpperCase() : '';
  const forcedVariant =
    variantArg === 'A' || variantArg === 'B' || variantArg === 'C'
      ? (variantArg as 'A' | 'B' | 'C')
      : undefined;
  const businessAddressArg = typeof args.address === 'string' ? args.address.trim() : '';
  const cleanSubject = Boolean(args['clean-subject']);

  const [
    { getCachedSheetValues },
    { SubscriberRepository, ensureScopedSubscriberTokens },
    { createCheckoutPrefillToken },
    { sendEmail },
    { parseCommercialActivity },
    { SUNDAY_PROMO_EXPIRES_AT_ISO, SUNDAY_PROMO_EXPIRES_LABEL },
    {
      CASL_POSTAL_ADDRESS,
      SUNDAY_CAMPAIGN_ID,
      SUNDAY_CAMPAIGN_TAG,
      SUNDAY_PREFILL_EXPIRES_AT_MS,
      TIMEZONE_WINDOW_UTC,
      assignSubjectVariant,
      buildSundayPromoEmail,
      evaluateSundayCampaignEligibility,
      isWindowOpenForBucket,
    },
  ] = await Promise.all([
    import('@/lib/google-sheets'),
    import('@/lib/leads/SubscriberRepository'),
    import('@/lib/auth/subscriber-tokens'),
    import('@/lib/emails/mailer'),
    import('@/lib/leads/commercial-eligibility'),
    import('@/lib/products/sunday-promo'),
    import('@/lib/campaigns/sunday-offer'),
  ]);

  const nowMs = Date.now();
  const expiresMs = Date.parse(SUNDAY_PROMO_EXPIRES_AT_ISO);
  if (nowMs > expiresMs && (isLive || args.audit)) {
    console.warn(`⚠️ Sunday promo expired at ${SUNDAY_PROMO_EXPIRES_LABEL} (${SUNDAY_PROMO_EXPIRES_AT_ISO}).`);
    if (isLive) {
      console.error('❌ Refusing to run --live campaign after promotional expiry.');
      process.exit(1);
    }
  }

  // ── Mode 1: Isolated Internal Test Send (--test-to=email) ──
  if (testTo) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testTo)) {
      console.error(`❌ Invalid --test-to email: ${testTo}`);
      process.exit(1);
    }
    const sampleIdx = Number(args['sample-index'] || 0) || 0;
    const sampleProfiles = [
      {
        email: testTo,
        name: typeof args.name === 'string' ? args.name : 'Alex',
        companyName: typeof args.company === 'string' ? args.company : 'Maple Ridge Bakery Ltd.',
        country: 'Canada' as const,
        region: typeof args.region === 'string' ? args.region : 'ON',
        industry: typeof args.industry === 'string' ? args.industry : 'Food & Beverage / Hospitality',
        companySize: '10-49' as const,
        fundingInterests: ['Grants' as const, 'Tax Credits' as const],
        isSubscribed: true,
        unsubscribeToken: 'unsub_test_preview_do_not_mutate',
        engagementScore: 100,
        fundingAmount: typeof args.amount === 'string' ? args.amount : '$50,000 - $150,000',
        fundingPurpose: typeof args.purpose === 'string' ? args.purpose : 'equipment',
      },
      {
        email: testTo,
        name: 'Jordan',
        companyName: '',
        country: 'Canada' as const,
        region: 'BC',
        industry: 'Technology / Software',
        companySize: '1-9' as const,
        fundingInterests: ['Grants' as const],
        isSubscribed: true,
        unsubscribeToken: 'unsub_test_preview_do_not_mutate',
        engagementScore: 100,
      },
      {
        email: testTo,
        name: '',
        companyName: '',
        country: 'USA' as const,
        region: 'TX',
        industry: '',
        companySize: '1-9' as const,
        fundingInterests: ['Grants' as const],
        isSubscribed: true,
        unsubscribeToken: 'unsub_test_preview_do_not_mutate',
        engagementScore: 100,
      },
    ];
    const sampleSub = sampleProfiles[Math.min(sampleProfiles.length - 1, Math.max(0, sampleIdx))];
    let unsubscribeToken = sampleSub.unsubscribeToken;

    // Ensure recipient-specific scoped unsubscribe token when the test recipient exists in Leads.
    const existing = await SubscriberRepository.getSubscriberByEmail(testTo).catch(() => null);
    if (existing) {
      if (existing.unsubscribeToken?.startsWith('unsub_v3_')) {
        unsubscribeToken = existing.unsubscribeToken;
      } else {
        const ensured = await ensureScopedSubscriberTokens(testTo).catch(() => null);
        if (ensured) unsubscribeToken = ensured.unsubscribeToken;
      }
    }

    const prefillToken = createCheckoutPrefillToken(testTo, {
      expiresAtMs: SUNDAY_PREFILL_EXPIRES_AT_MS,
    });

    const built = buildSundayPromoEmail({
      subscriber: sampleSub,
      prefillToken,
      unsubscribeToken,
      subjectVariant: forcedVariant,
      businessAddress: businessAddressArg || undefined,
    });

    const subject = cleanSubject ? built.subject : `[INTERNAL TEST] ${built.subject}`;
    const result = await sendEmail({
      to: testTo,
      subject,
      html: built.html,
      text: built.text,
      tagType: `${SUNDAY_CAMPAIGN_TAG}-test`,
      forceResend: true,
    });

    console.log('TEST SEND RESULT:', {
      to: testTo,
      sampleIdx,
      subjectVariant: built.subjectVariant,
      subject,
      previewText: built.previewText,
      usesScopedPrefillToken: prefillToken.startsWith('prefill_v1_'),
      containsLoginToken: built.promoUrl.includes('login_v3_'),
      hasRealUnsubToken: unsubscribeToken.startsWith('unsub_v3_'),
      promoUrl: built.promoUrl,
      unsubscribeUrl: built.unsubscribeUrl,
      result,
    });
    if (!result.success) process.exit(1);
    return;
  }

  // ── Shared Audit & Live Candidate Resolution ──
  const state = loadState();
  const alreadySentEmails = new Set(state.sentEmails.map((e) => e.toLowerCase()));

  const subscribers = await SubscriberRepository.getAllSubscribers(true);

  const partnerTabs: Array<[string, number]> = [
    ['Partner Inquiries', 2],
    ['OutreachProspects', 2],
    ['Outreach Leads', 3],
    ['Affiliate Partners', 6],
    ['Publishing Orders', 7],
    ['Publishing Inquiries', 2],
  ];
  const partnerEmails = new Set<string>();
  for (const [tab, col] of partnerTabs) {
    const rows = await getCachedSheetValues(`${tab}!A2:Z5000`).catch(() => []);
    for (const row of rows) {
      const em = String(row[col] || '').trim().toLowerCase();
      if (em.includes('@')) partnerEmails.add(em);
    }
  }

  const buyerEmails = new Set<string>();
  const purchaseRows = await getCachedSheetValues('Product Purchases!A2:Z1000').catch(() => []);
  for (const row of purchaseRows) {
    const status = String(row[9] || '').trim().toLowerCase();
    const em = String(row[1] || '').trim().toLowerCase();
    if (em.includes('@') && (!status || ['completed', 'processing'].includes(status))) {
      buyerEmails.add(em);
    }
  }
  const memberRows = await getCachedSheetValues('Membership Subscriptions!A2:E1000').catch(() => []);
  for (const row of memberRows) {
    const em = String(row[1] || '').trim().toLowerCase();
    if (em.includes('@')) buyerEmails.add(em);
  }

  const suppressedEmails = new Set<string>();
  const openedOrClickedEmails = new Set<string>();
  const emailEventRows = await getCachedSheetValues('Email Events!A2:G10000').catch(() => []);
  for (const row of emailEventRows) {
    const type = String(row[3] || '').toLowerCase();
    const rec = String(row[4] || '').trim().toLowerCase();
    if (rec && (type.includes('open') || type.includes('click'))) {
      openedOrClickedEmails.add(rec);
    }
    if (
      rec &&
      (type.includes('bounce') ||
        type.includes('complaint') ||
        type.includes('spam') ||
        type.includes('unsub') ||
        type.includes('suppress') ||
        type.includes('blocked'))
    ) {
      suppressedEmails.add(rec);
    }
  }

  if (process.env.BREVO_API_KEY) {
    for (let offset = 0; offset < 1000; offset += 100) {
      const res = await fetch(
        `https://api.brevo.com/v3/smtp/blockedContacts?limit=100&offset=${offset}`,
        { headers: { 'api-key': process.env.BREVO_API_KEY } }
      ).catch(() => null);
      if (!res || !res.ok) break;
      const data = await res.json();
      const contacts = data.contacts || [];
      for (const c of contacts) {
        const em = String(c.email || '').trim().toLowerCase();
        if (em) suppressedEmails.add(em);
      }
      if (contacts.length < 100) break;
    }
  }

  let resendSentDec13 = 0;
  if (process.env.RESEND_API_KEY) {
    let afterCursor = '';
    for (let page = 0; page < 4; page++) {
      const url = afterCursor
        ? `https://api.resend.com/emails?limit=100&after=${encodeURIComponent(afterCursor)}`
        : 'https://api.resend.com/emails?limit=100';
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
      }).catch(() => null);
      if (!res || !res.ok) break;
      const data = await res.json();
      const list = data.data || [];
      for (const item of list) {
        if (String(item.created_at || '').startsWith('2026-12-13')) resendSentDec13++;
        const ev = String(item.last_event || '').toLowerCase();
        if (['bounced', 'complained', 'suppressed', 'failed'].includes(ev)) {
          for (const rec of item.to || []) {
            suppressedEmails.add(String(rec).trim().toLowerCase());
          }
        }
      }
      if (!data.has_more || list.length === 0) break;
      afterCursor = list[list.length - 1].id;
    }
  }

  const qRows = await getCachedSheetValues('Quarantined_Bots!A2:C1000').catch(() => []);
  const quarantinedEmails = new Set(
    qRows.map((r) => String(r[2] || '').trim().toLowerCase()).filter((e) => e.includes('@'))
  );

  // First-pass evaluation before MX DNS check so MX checks only run on CASL candidates
  const baseContext = {
    partnerEmails,
    buyerEmails,
    suppressedEmails,
    quarantinedEmails,
    alreadySentEmails,
    openedOrClickedEmails,
    cooldownHours,
  };
  const preMxEvaluated = subscribers.map((sub) =>
    evaluateSundayCampaignEligibility(sub, baseContext, nowMs)
  );
  const preMxPassingEmails = preMxEvaluated.filter((e) => e.eligible).map((e) => e.email);

  const deadMxDomains = skipMx ? new Set<string>() : await resolveDeadMxDomains(preMxPassingEmails);
  const finalEvaluated = subscribers.map((sub) =>
    evaluateSundayCampaignEligibility(sub, { ...baseContext, deadMxDomains }, nowMs)
  );

  const exclusionCounts: Record<string, number> = {};
  const tzCounts: Record<string, { count: number; openNow: boolean; window: string }> = {
    AT: { count: 0, openNow: isWindowOpenForBucket('AT', nowMs), window: TIMEZONE_WINDOW_UTC.AT.localStartLabel },
    ET: { count: 0, openNow: isWindowOpenForBucket('ET', nowMs), window: TIMEZONE_WINDOW_UTC.ET.localStartLabel },
    CT: { count: 0, openNow: isWindowOpenForBucket('CT', nowMs), window: TIMEZONE_WINDOW_UTC.CT.localStartLabel },
    MT: { count: 0, openNow: isWindowOpenForBucket('MT', nowMs), window: TIMEZONE_WINDOW_UTC.MT.localStartLabel },
    PT: { count: 0, openNow: isWindowOpenForBucket('PT', nowMs), window: TIMEZONE_WINDOW_UTC.PT.localStartLabel },
  };
  const consentCounts = { EXPRESS: 0, IMPLIED_6M: 0 };
  const variantCounts = { A: 0, B: 0, C: 0 };

  const eligibleLeads = finalEvaluated
    .filter((entry) => {
      if (!entry.eligible) {
        const key = entry.exclusionReason || 'unknown';
        exclusionCounts[key] = (exclusionCounts[key] || 0) + 1;
        return false;
      }
      if (entry.consentType) consentCounts[entry.consentType]++;
      tzCounts[entry.timezoneBucket].count++;
      variantCounts[assignSubjectVariant(entry.email, forcedVariant)]++;
      return true;
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);

  if (!isLive) {
    console.log('\n════════════════════════════════════════════════════════════');
    console.log(`📊 FSI DIGITAL — SUNDAY $9 CAMPAIGN PRE-SEND AUDIT (${SUNDAY_CAMPAIGN_ID})`);
    console.log('════════════════════════════════════════════════════════════');
    console.log(`Total raw leads checked:     ${subscribers.length}`);
    console.log(`Already sent (local ledger): ${alreadySentEmails.size}`);
    console.log(`Resend emails sent Dec 13:   ${resendSentDec13} (100/day cap on Free tier -> ~${Math.max(0, 100 - resendSentDec13)} left if Free)`);
    console.log(`Dead/no-MX domains filtered: ${deadMxDomains.size} (${[...deadMxDomains].join(', ') || 'none'})`);
    console.log('\nExclusions:');
    for (const [reason, count] of Object.entries(exclusionCounts).sort((a, b) => b[1] - a[1])) {
      console.log(`  - ${reason}: ${count}`);
    }
    console.log(`\n✅ CASL-ELIGIBLE REMAINING:   ${eligibleLeads.length}`);
    console.log(`   Consent breakdown:        Express=${consentCounts.EXPRESS}, Implied<=6m=${consentCounts.IMPLIED_6M}`);
    console.log(`   Subject A/B/C split:      A=${variantCounts.A}, B=${variantCounts.B}, C=${variantCounts.C}`);
    console.log(`   Configured CASL address:  ${businessAddressArg || process.env.CASL_PHYSICAL_ADDRESS || `${CASL_POSTAL_ADDRESS} (REPO DEFAULT - VERIFY BEFORE LIVE)`}`);
    console.log('\nRecipient Timezone Windows:');
    for (const [tz, info] of Object.entries(tzCounts)) {
      console.log(`  - ${tz} (${info.window}): ${info.count} leads | Window open now: ${info.openNow ? 'YES' : 'NOT YET'}`);
    }
    console.log('\nTop 10 Ranked Candidates Preview (PII Masked):');
    for (const lead of eligibleLeads.slice(0, 10)) {
      console.log(
        `  - ${maskEmail(lead.email)} | tz=${lead.timezoneBucket} | score=${lead.priorityScore} | consent=${lead.consentType} | src=${lead.subscriber.source} | region=${lead.subscriber.region || '-'} | industry=${lead.subscriber.industry || '-'}`
      );
    }
    if (eligibleLeads.length > 0) {
      const sample = eligibleLeads[0];
      const previewPrefill =
        createCheckoutPrefillToken(sample.email, { expiresAtMs: SUNDAY_PREFILL_EXPIRES_AT_MS }) ||
        'prefill_v1_PREVIEW';
      const preview = buildSundayPromoEmail({
        subscriber: sample.subscriber,
        prefillToken: previewPrefill,
        unsubscribeToken: sample.subscriber.unsubscribeToken?.startsWith('unsub_v3_') ? sample.subscriber.unsubscribeToken : 'unsub_v3_PREVIEW',
      });
      console.log('\nSample #1 Email Preview:');
      console.log(`Subject: ${preview.subject}`);
      console.log(`Preview text: ${preview.previewText}`);
      console.log('---');
      console.log(preview.text);
      console.log('---');
    }
    console.log('\nNext Safe Execution Commands:');
    console.log('  1. Internal test: npm run campaign:sunday-offer -- --test-to=ashwani@fsidigital.ca');
    console.log(`  2. Pilot batch (20 due now): caffeinate -i npm run campaign:sunday-offer -- --live --batch=20 --window=DUE --confirm=${LIVE_CONFIRM_PHRASE}`);
    return;
  }

  // ── Mode 2: Resumable Live Batch Dispatch (--live --confirm=...) ──
  if (args.confirm !== LIVE_CONFIRM_PHRASE) {
    console.error(`❌ Missing explicit confirmation flag: --confirm=${LIVE_CONFIRM_PHRASE}`);
    process.exit(1);
  }
  const verifiedBusinessAddress = businessAddressArg || process.env.CASL_PHYSICAL_ADDRESS?.trim() || '';
  if (!verifiedBusinessAddress && !args['confirm-repo-address']) {
    console.error(
      '❌ Business mailing address not explicitly verified for live CASL send. Pass --address="Your verified address" or CASL_PHYSICAL_ADDRESS env var, or pass --confirm-repo-address if 100 King Street West, Suite 5600, Toronto, ON M5X 1C9 is confirmed.'
    );
    process.exit(1);
  }

  const targetPool = eligibleLeads.filter((lead) => {
    if (windowArg === 'ALL') return true;
    if (windowArg === 'DUE') return isWindowOpenForBucket(lead.timezoneBucket, nowMs);
    return lead.timezoneBucket === windowArg;
  });

  const batch = targetPool.slice(0, batchLimit);
  console.log(`\n🚀 Starting LIVE Sunday $9 Offer Dispatch`);
  console.log(`   Eligible pool (${windowArg}): ${targetPool.length} | Batch size: ${batch.length} | Delay: ${delayMs}ms`);

  let sentCount = 0;
  let failedCount = 0;
  let quotaStopped = false;

  for (const lead of batch) {
    if (Date.now() > expiresMs) {
      console.warn('🛑 Reached campaign expiry deadline (Dec 13, 11:59 PM ET). Stopping cleanly.');
      break;
    }

    // Double-check persistent state on every iteration for resume safety
    if (state.sentEmails.includes(lead.email)) {
      continue;
    }

    let unsubscribeToken = lead.subscriber.unsubscribeToken;
    if (!unsubscribeToken?.startsWith('unsub_v3_')) {
      const scoped = await ensureScopedSubscriberTokens(lead.email);
      if (scoped) {
        unsubscribeToken = scoped.unsubscribeToken;
      }
    }
    if (!unsubscribeToken?.startsWith('unsub_v3_')) {
      console.warn(`⚠️ Skipping ${maskEmail(lead.email)}: could not ensure valid unsubscribe token.`);
      continue;
    }

    const prefillToken = createCheckoutPrefillToken(lead.email, {
      expiresAtMs: SUNDAY_PREFILL_EXPIRES_AT_MS,
    });

    const emailContent = buildSundayPromoEmail({
      subscriber: lead.subscriber,
      prefillToken,
      unsubscribeToken,
      subjectVariant: forcedVariant,
      businessAddress: verifiedBusinessAddress || undefined,
    });

    if (
      /\[INTERNAL TEST\]/i.test(emailContent.subject) ||
      /test_preview/i.test(emailContent.unsubscribeUrl) ||
      emailContent.promoUrl.includes('login_v3_')
    ) {
      console.error(`❌ Safety guard aborted send to ${maskEmail(lead.email)}: detected test label, test token, or long-lived login token.`);
      process.exit(1);
    }

    const result = await sendEmail({
      to: lead.email,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
      tagType: SUNDAY_CAMPAIGN_TAG,
      forceResend: true,
    });

    const timestamp = new Date().toISOString();

    if (result.success) {
      sentCount++;
      state.sentEmails.push(lead.email);
      state.entries[lead.email] = {
        email: lead.email,
        status: 'sent',
        subjectVariant: emailContent.subjectVariant,
        consentType: lead.consentType,
        timezoneBucket: lead.timezoneBucket,
        provider: result.provider,
        providerMessageId: result.providerMessageId,
        actionId: result.actionId,
        timestamp,
      };
      saveState(state);

      const prevAct = parseCommercialActivity(lead.subscriber.leadActivity);
      await SubscriberRepository.updateSubscriberPreferences(lead.email, {
        leadActivity: JSON.stringify({
          ...prevAct,
          lastContactedAt: timestamp,
          sundayPromoDec13SentAt: timestamp,
          sundayPromoDec13MessageId: result.providerMessageId || '',
          sundayPromoDec13Variant: emailContent.subjectVariant,
        }),
      }).catch((err) => console.warn(`⚠️ Non-fatal CRM leadActivity update error for ${maskEmail(lead.email)}:`, err));

      console.log(`✅ [${sentCount}/${batch.length}] Sent (${emailContent.subjectVariant}) -> ${maskEmail(lead.email)} (${lead.timezoneBucket}, msgId=${result.providerMessageId || 'n/a'})`);
    } else {
      failedCount++;
      const errMsg = String(result.error || 'Unknown send failure');
      state.entries[lead.email] = {
        email: lead.email,
        status: 'failed',
        consentType: lead.consentType,
        timezoneBucket: lead.timezoneBucket,
        error: errMsg,
        timestamp,
      };
      saveState(state);
      console.error(`❌ Failed -> ${maskEmail(lead.email)}: ${errMsg}`);

      if (/(quota|daily|429|rate.?limit|suspended|unauthenticated)/i.test(errMsg)) {
        quotaStopped = true;
        console.error('🛑 Provider quota or rate-limit reached. State saved cleanly; resume later without duplicates.');
        break;
      }
    }

    await sleep(delayMs);
  }

  console.log('\n════════════════════════════════════════════════════════════');
  console.log(`📦 Batch Complete: sent=${sentCount}, failed=${failedCount}, totalSentLedger=${state.sentEmails.length}, quotaStopped=${quotaStopped}`);
  console.log(`   State persisted at: ${STATE_FILE}`);
}

main().catch((err) => {
  console.error('Fatal campaign runner error:', err);
  process.exit(1);
});
