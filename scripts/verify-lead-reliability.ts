import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { computeCalculatorEstimate, computeDeterministicGrantCount } from '../lib/calculator/estimate';
import { evaluateLeadForBotSignatures } from '../lib/leads/bot-detector';
import { isLikelyAutomatedRequest } from '../lib/growth-os/action-attribution';
import {
  getLeadMagnetPilotCohort,
  LEAD_MAGNET_PILOT_CONTROL_PATHS,
  LEAD_MAGNET_PILOT_TREATMENT_PATHS,
} from '../lib/leads/lead-magnet-pilot';
import {
  SINGLE_CALCULATOR_PILOT_CONTROL_KEYS,
  SINGLE_CALCULATOR_PILOT_TREATMENT_KEYS,
} from '../lib/pseo-engine/single-calculator-pilot';
import { detectAutomatedUserAgent } from '../lib/leads/lead-capture-audit';
import { POST as subscribePOST } from '../app/api/subscribe/route';
import { POST as contactPOST } from '../app/api/contact/route';
import { POST as grantFinderPOST } from '../app/api/grant-finder/route';
import { POST as downloadPOST } from '../app/api/download/route';
import { POST as newsletterPOST } from '../app/api/newsletter/route';
import { POST as downloadGuidePOST } from '../app/api/download-guide/route';

let passed = 0;

function check(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`✅ ${name}`);
}

async function checkAsync(name: string, fn: () => Promise<void>) {
  await fn();
  passed += 1;
  console.log(`✅ ${name}`);
}

let reqSeq = 0;

function makeJsonRequest(url: string, body: Record<string, unknown>, headers: Record<string, string> = {}) {
  reqSeq += 1;
  return new NextRequest(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      'accept-language': 'en-US,en;q=0.9',
      'x-forwarded-for': `198.51.100.${(reqSeq % 250) + 1}`,
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

async function main() {
  // 1. Estimate Consistency & Formula Preservation
  check('Calculator estimate formula matches CA ON technology 100k-500k expansion ($187,500 - $468,750)', () => {
    const res = computeCalculatorEstimate({
      province: 'on',
      industry: 'technology',
      revenue: '100k-500k',
      goal: 'expansion',
    });
    assert.equal(res.base, 187500);
    assert.equal(res.max, 468750);
    assert.equal(res.grantCount, computeDeterministicGrantCount('on', 'technology', 'expansion'));
  });

  check('Calculator estimate handles US profiles deterministically with no randomness', () => {
    const first = computeCalculatorEstimate({
      province: 'tx',
      industry: 'manufacturing',
      revenue: '500k-1m',
      goal: 'research',
    });
    const second = computeCalculatorEstimate({
      province: 'tx',
      industry: 'manufacturing',
      revenue: '500k-1m',
      goal: 'research',
    });
    assert.deepEqual(first, second);
    assert.equal(first.base, Math.round((50000 + 150000) * 1.5 * 1.25));
    assert.equal(first.max, Math.round((150000 + 200000) * 1.5 * 1.25));
  });

  check('GrantCalculator uses unified computeCalculatorEstimate across live banner, restored state, Step 4, and CRM save', () => {
    const source = fs.readFileSync(path.join(process.cwd(), 'components/calculator/GrantCalculator.tsx'), 'utf8');
    assert.ok(source.includes("from \"@/lib/calculator/estimate\""), 'Expected shared estimate import');
    assert.ok(!source.includes('Math.floor(Math.random() * 8) + 7'), 'Random grant count must remain removed');
    assert.ok(source.includes('const nextData = { ...data, revenue: val }'), 'Step 4 auto-advance must pass updated revenue');
    assert.ok(source.includes('setLeadSaveError'), 'Step 5 must surface explicit inline save errors instead of advancing on failure');
  });

  // 2. Bot Detection & Quarantine Safety
  check('Rule 1c blank calculation fields stays removed so genuine fast calculator submits are never dropped', () => {
    const res = evaluateLeadForBotSignatures({
      email: 'founder@realcompany.ca',
      name: 'Alex',
      state: '',
      industry: '',
      fundingAmount: '',
    });
    assert.equal(res.isBot, false);
  });

  check('High-confidence bots (honeypot / disposable domains) still trigger high_confidence_bot', () => {
    const hp = evaluateLeadForBotSignatures({
      email: 'founder@realcompany.ca',
      website_url: 'https://spam-link.example',
    });
    assert.equal(hp.isBot, true);
    assert.equal(hp.classification, 'high_confidence_bot');

    const disp = evaluateLeadForBotSignatures({
      email: 'scanner@mailinator.com',
      name: 'Scanner',
    });
    assert.equal(disp.isBot, true);
    assert.equal(disp.classification, 'high_confidence_bot');
  });

  check('Automated UA detection flags known headless/crawler signatures cleanly', () => {
    assert.equal(detectAutomatedUserAgent('lightpanda/1.0'), 'lightpanda');
    assert.equal(detectAutomatedUserAgent('Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36'), null);
  });

  // 3. Multi-signal traffic quality (never classify bots by timezone/country alone)
  check('Humans in SG / Asia/Singapore with real Accept-Language and High Confidence Human are NEVER classified as bots', () => {
    const req = new NextRequest('https://www.fsidigital.ca/api/telemetry', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0.0.0 Safari/537.36',
        'accept-language': 'en-US,en;q=0.9',
        'cf-ipcountry': 'SG',
      },
    });
    const res = isLikelyAutomatedRequest(req, {
      timezone: 'Asia/Singapore',
      classification: 'High Confidence Human',
    });
    assert.equal(res.automated, false);
  });

  check('Confirmed bot UA or Suspicious proxy missing Accept-Language still classifies as automated', () => {
    const botReq = new NextRequest('https://www.fsidigital.ca/api/telemetry', {
      headers: {
        'user-agent': 'Bytespider',
      },
    });
    assert.equal(isLikelyAutomatedRequest(botReq).automated, true);

    const noLangProxy = new NextRequest('https://www.fsidigital.ca/api/telemetry', {
      headers: {
        'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0.0.0 Safari/537.36',
        'cf-ipcountry': 'SG',
      },
    });
    assert.equal(isLikelyAutomatedRequest(noLangProxy, { timezone: 'Asia/Singapore' }).automated, true);
  });

  // 4. Static asset & AdSense & Header & P1 Pilot invariants
  check('Both /grid-pattern.svg and /images/grid-pattern.svg exist as valid SVGs', () => {
    for (const rel of ['public/grid-pattern.svg', 'public/images/grid-pattern.svg']) {
      const full = path.join(process.cwd(), rel);
      assert.ok(fs.existsSync(full), `Missing ${rel}`);
      const content = fs.readFileSync(full, 'utf8');
      assert.ok(content.includes('<svg') && content.includes('</svg>'), `Invalid SVG in ${rel}`);
    }
  });

  check('Uncertain heuristic patterns classify as uncertain_heuristic (quarantine review) rather than high_confidence_bot', () => {
    const tokenRes = evaluateLeadForBotSignatures({
      email: 'maybe-human@company.ca',
      name: 'Taylor',
      industry: 'devefue',
      state: 'ON',
    });
    assert.equal(tokenRes.isBot, true);
    assert.equal(tokenRes.classification, 'uncertain_heuristic');
    assert.equal(tokenRes.ruleId, 'gibberish_cipher_token');

    const colonRes = evaluateLeadForBotSignatures({
      email: 'maybe-human2@company.ca',
      name: 'Taylor',
      state: 'xyzqrst:',
      industry: 'technology',
    });
    assert.equal(colonRes.isBot, true);
    assert.equal(colonRes.classification, 'uncertain_heuristic');
    assert.equal(colonRes.ruleId, 'scrambled_province_colon');
  });

  check('P1 Lead Magnet pilot has 5 Treatment + 5 Control blog/guide pages and ZERO overlap with /grants/* pSEO pilot', () => {
    assert.equal(LEAD_MAGNET_PILOT_TREATMENT_PATHS.length, 5);
    assert.equal(LEAD_MAGNET_PILOT_CONTROL_PATHS.length, 5);
    const treatmentSet = new Set<string>(LEAD_MAGNET_PILOT_TREATMENT_PATHS);
    for (const p of LEAD_MAGNET_PILOT_CONTROL_PATHS) {
      assert.equal(treatmentSet.has(p), false, `Overlap between treatment and control on ${p}`);
      assert.equal(getLeadMagnetPilotCohort(p), 'control');
    }
    for (const p of LEAD_MAGNET_PILOT_TREATMENT_PATHS) {
      assert.equal(getLeadMagnetPilotCohort(p), 'treatment');
      assert.equal(p.startsWith('/grants/'), false, `Pilot path must not be under /grants/: ${p}`);
    }
    const allPseoKeys = [
      ...SINGLE_CALCULATOR_PILOT_TREATMENT_KEYS,
      ...SINGLE_CALCULATOR_PILOT_CONTROL_KEYS,
    ];
    assert.equal(allPseoKeys.length, 50);
    for (const pseoKey of allPseoKeys) {
      const pseoPath = `/grants/${pseoKey}`;
      assert.equal(getLeadMagnetPilotCohort(pseoPath), null, `Overlap with pSEO single-calculator pilot on ${pseoPath}`);
    }
  });

  check('Durable queue, duplicate handling, and AdSense/popup transactional exclusions are properly wired', () => {
    const sheetsSrc = fs.readFileSync(path.join(process.cwd(), 'lib/google-sheets.ts'), 'utf8');
    assert.ok(sheetsSrc.includes('enqueueDurableLeadWrite'), 'appendLeadToSheet must fall back to durable queue');
    assert.ok(sheetsSrc.includes('flushPendingLeadWrites'), 'google-sheets must export flushPendingLeadWrites');
    assert.ok(sheetsSrc.includes('appendQuarantinedLeadForReview'), 'google-sheets must export quarantine review writer');

    const finderSrc = fs.readFileSync(path.join(process.cwd(), 'app/api/grant-finder/route.ts'), 'utf8');
    assert.ok(finderSrc.includes('updateSubscriberPreferences'), 'grant-finder route must update existing subscribers on repeat submits');

    const contactSrc = fs.readFileSync(path.join(process.cwd(), 'app/api/contact/route.ts'), 'utf8');
    assert.ok(contactSrc.includes('appendLeadToSheet'), 'contact route must persist via appendLeadToSheet');
    assert.ok(contactSrc.includes('quarantinedForReview'), 'contact route must quarantine uncertain heuristics');

    const calcSrc = fs.readFileSync(path.join(process.cwd(), 'components/calculator/GrantCalculator.tsx'), 'utf8');
    assert.ok(calcSrc.includes('skipAutoSaveRef'), 'GrantCalculator must retain skipAutoSaveRef loop guard for restored/recovery sessions');

    const adsSrc = fs.readFileSync(path.join(process.cwd(), 'components/AdSenseLoader.tsx'), 'utf8');
    const overlaySrc = fs.readFileSync(path.join(process.cwd(), 'components/ClientOverlays.tsx'), 'utf8');
    for (const protectedRoute of ['/calculator', '/checkout', '/contact', '/portfolio', '/download', '/products']) {
      assert.ok(adsSrc.includes(`'${protectedRoute}'`), `AdSenseLoader missing exclusion ${protectedRoute}`);
      assert.ok(overlaySrc.includes(`'${protectedRoute}'`), `ClientOverlays missing exclusion ${protectedRoute}`);
    }
  });

  check('All lead capture routes wire persistence validation + audit logging', () => {
    const routeFiles = [
      'app/api/contact/route.ts',
      'app/api/subscribe/route.ts',
      'app/api/newsletter/route.ts',
      'app/api/grant-finder/route.ts',
      'app/api/download/route.ts',
      'app/api/download-guide/route.ts',
      'app/api/advertise/inquiry/route.ts',
      'app/api/partners/inquiry/route.ts',
      'app/api/affiliates/apply/route.ts',
      'app/api/cron/sync-sheets-queue/route.ts',
    ];
    for (const file of routeFiles) {
      const src = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
      if (file.includes('cron')) {
        assert.ok(src.includes('appendRes.success'), `${file} must verify appendLeadToSheet return value`);
        assert.ok(src.includes('flushPendingLeadWrites'), `${file} must flush durable Redis queue`);
      } else {
        assert.ok(src.includes('recordLeadCaptureAudit'), `${file} must record zero-PII lead capture audit`);
      }
    }
  });

  // 5. Route validation & honeypot checks (NO production Sheets pollution)
  await checkAsync('Validation errors return HTTP 400 across lead endpoints (never fake 200)', async () => {
    const badSubscribe = await subscribePOST(makeJsonRequest('http://localhost/api/subscribe', { email: '' }));
    assert.equal(badSubscribe.status, 400);

    const badNewsletter = await newsletterPOST(makeJsonRequest('http://localhost/api/newsletter', { email: 'not-an-email' }));
    assert.equal(badNewsletter.status, 400);

    const badContact = await contactPOST(makeJsonRequest('http://localhost/api/contact', { email: 'invalid' }));
    assert.equal(badContact.status, 400);

    const badFinder = await grantFinderPOST(makeJsonRequest('http://localhost/api/grant-finder', { email: '' }));
    assert.equal(badFinder.status, 400);

    const badDownload = await downloadPOST(makeJsonRequest('http://localhost/api/download', { email: 'invalid-email' }));
    assert.equal(badDownload.status, 400);

    const badGuide = await downloadGuidePOST(makeJsonRequest('http://localhost/api/download-guide', { email: '' }));
    assert.equal(badGuide.status, 400);
  });

  await checkAsync('High-confidence honeypot submissions are trapped safely without writing CRM leads', async () => {
    const subTrap = await subscribePOST(
      makeJsonRequest('http://localhost/api/subscribe', {
        email: 'probe@example.com',
        confirmEmail: 'bot-filled',
      })
    );
    assert.equal(subTrap.status, 200);
    const subJson = await subTrap.json();
    assert.equal(subJson.success, true);

    const contactTrap = await contactPOST(
      makeJsonRequest('http://localhost/api/contact', {
        email: 'probe@example.com',
        website_hp: 'https://bot.invalid',
      })
    );
    assert.equal(contactTrap.status, 200);

    const dlTrap = await downloadPOST(
      makeJsonRequest('http://localhost/api/download', {
        email: 'probe@example.com',
        confirmEmail: 'bot-filled',
      })
    );
    assert.equal(dlTrap.status, 200);
  });

  await checkAsync('Persistence outage NEVER returns fake 200 (fails closed with HTTP 500 when Sheets and Redis are unavailable)', async () => {
    const prevSheetId = process.env.GOOGLE_SHEET_ID;
    const prevDisableRedis = process.env.DISABLE_REDIS;
    try {
      delete process.env.GOOGLE_SHEET_ID;
      process.env.DISABLE_REDIS = 'true';

      const subOutage = await subscribePOST(
        makeJsonRequest('http://localhost/api/subscribe', {
          email: 'valid-founder@realcompany.ca',
          source: 'Outage Check',
        })
      );
      assert.equal(subOutage.status, 500, 'subscribe must return 500 on unqueued persistence failure');

      const nlOutage = await newsletterPOST(
        makeJsonRequest('http://localhost/api/newsletter', {
          email: 'valid-founder@realcompany.ca',
        })
      );
      assert.equal(nlOutage.status, 500, 'newsletter must return 500 on unqueued persistence failure');

      const contactOutage = await contactPOST(
        makeJsonRequest('http://localhost/api/contact', {
          email: 'valid-founder@realcompany.ca',
          name: 'Valid Founder',
          category: 'Grant Calculator',
          state: 'ON',
          industry: 'technology',
        })
      );
      assert.equal(contactOutage.status, 500, 'contact must return 500 on unqueued persistence failure');

      const finderOutage = await grantFinderPOST(
        makeJsonRequest('http://localhost/api/grant-finder', {
          email: 'valid-founder@realcompany.ca',
          country: 'Canada',
          state: 'ON',
          industry: 'technology',
          businessStage: '100k-500k',
        })
      );
      assert.equal(finderOutage.status, 500, 'grant-finder must return 500 on unqueued persistence failure');

      const dlOutage = await downloadPOST(
        makeJsonRequest('http://localhost/api/download', {
          email: 'valid-founder@realcompany.ca',
          guideName: 'Test Guide',
        })
      );
      assert.equal(dlOutage.status, 500, 'download must return 500 on unqueued persistence failure');
    } finally {
      if (prevSheetId !== undefined) process.env.GOOGLE_SHEET_ID = prevSheetId;
      if (prevDisableRedis !== undefined) process.env.DISABLE_REDIS = prevDisableRedis;
      else delete process.env.DISABLE_REDIS;
    }
  });

  console.log(`\n🎉 All ${passed} lead reliability, estimate consistency, multi-signal bot, and P1 pilot verification checks PASSED.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
