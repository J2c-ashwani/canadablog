import {
  getOutreachProspectsFromSheet,
  getPartnerInquiriesFromSheet,
  updateOutreachProspectInSheet,
  updatePartnerInquiryStatusInSheet,
} from '@/lib/google-sheets';
import { getAllPurchases } from '@/lib/products/purchase-store';
import { getAllProductPaymentIntents, type ProductPaymentIntent } from '@/lib/payments/product-payment-intents';
import { PRODUCTS } from '@/lib/products/catalog';
import { SubscriberRepository, ensureScopedSubscriberTokens, type SubscriberProfile } from '@/lib/leads/SubscriberRepository';
import { isLoginToken, isUnsubscribeToken } from '@/lib/auth/subscriber-tokens';
import { getLatestOperationalState, readOperationalRows, setOperationalState } from '@/lib/growth-os/operations-store';
import {
  sendEmail,
  escapeHtml,
  formatRegionPlain,
  formatIndustryPlain,
  sanitizeB2BCompanyName,
  getFirstName,
  isUSMarket,
  stripPlaceholderText,
  buildSafeCheckoutUrl,
  buildSafeUnsubscribeUrl,
} from '@/lib/emails/mailer';
import { resolveProgramHook } from '@/lib/emails/funding-context';
import { forwardInboundRepliesToFounder } from '@/lib/emails/inbound-forwarder';
import { isPartnerAutomationPaused } from './partner-broker-agent';
import {
  getLatestCommercialTouchMs,
  hasRecentCommercialProviderAcceptance,
  isTestOrInternalContact,
  parseCommercialActivity,
} from '@/lib/leads/commercial-eligibility';
import type { CampaignMonitorReport, EngagedRecipientSummary } from './campaign-monitor-agent';
import type { AgentActionItem, AgentExecutionMode, SharedAgentContext } from './types';

export interface ClosedLoopOpenerOptions {
  minOpenerWaitHours?: number;
  allowFreshReopenFollowUp?: boolean;
  minReopenSpacingHours?: number;
  maxFollowUpsIn7d?: number;
}

export interface ClosedLoopReviewReport {
  reviewedAt: string;
  mode: AgentExecutionMode;
  repliesDetected: number;
  repliesHandledCount: number;
  engagedOpenersEvaluated: number;
  adaptiveFollowUpsSent: number;
  unsubscribesProcessed: number;
  founderHotAlerts: string[];
  actions: AgentActionItem[];
  notes: string[];
}

export function classifyInboundText(
  text: string
): 'UNSUBSCRIBE' | 'COUNTER_OR_OBJECTION' | 'SPONSOR_INTEREST' | 'PARTNER_INTEREST' | 'CALL_OR_QUESTION' {
  const lower = text.toLowerCase();
  if (/(unsubscribe|remove me|stop emailing|take me off|opt out|not interested|do not contact)/i.test(lower)) {
    return 'UNSUBSCRIBE';
  }
  if (
    /(not happening|told you what i need|no thanks|not for us|too expensive|too much|can'?t afford|won'?t work|pass on this|pass for now|stop pushing|quit emailing)/i.test(lower) ||
    /\baged\s*leads?\b/i.test(lower) ||
    /\bpilot\s*batch\b/i.test(lower) ||
    /what\s+does\s+that\s+mean/i.test(lower) ||
    /\$\s*\d+(?:\.\d+)?\s*(?:usd|cad)?\s*(?:each|per\s*lead|\/lead|apiece)/i.test(lower) ||
    /\b\d+\b[^.\n]{0,50}(?:aged\s*leads|leads)\b[^.\n]{0,50}\$\s*\d+/i.test(lower) ||
    /\bi(?:'ll| will)\s+(?:buy|but|pay|take|do|offer)\b[^.\n]{0,60}\$\s*\d+/i.test(lower)
  ) {
    return 'COUNTER_OR_OBJECTION';
  }
  if (/(sponsor|advertise|article|guest post|editorial|resource insertion|media kit|backlink|placement)/i.test(lower)) {
    return 'SPONSOR_INTEREST';
  }
  if (/(partner|pilot|exclusiv|lead batch|leads|sample|lender|broker)/i.test(lower)) {
    return 'PARTNER_INTEREST';
  }
  return 'CALL_OR_QUESTION';
}

export class ClosedLoopReplyAgent {
  static readonly AGENT_NAME = 'ClosedLoopReplyAgent';

  /**
   * Closed-loop autonomous cycle:
   *   1. Review Replies (Resend inbound Receiving + OutreachProspects replied flags + new Publishing Inquiries)
   *   2. Review Engagement Results (recent opens/clicks on Brevo + Resend without conversion yet)
   *   3. Take Adaptive Next Action (opt-out immediately, send tailored booking/upgrade follow-up, queue 24h watch)
   */
  static async run(
    monitor: CampaignMonitorReport,
    ctx: SharedAgentContext,
    maxAdaptiveEmails = 5,
    allowProactiveOpenerFollowUps = true,
    openerOptions: ClosedLoopOpenerOptions = {}
  ): Promise<ClosedLoopReviewReport> {
    type HandledInboundLedgerEntry = {
      handledReplyIds: string[];
      lastReplyReceivedAt: string;
      lastHandledAt: string;
      lastOutcome: string;
    };

    const [prospects, partnerInquiries, allSubs, purchases, pubInquiries, paymentIntents, rawOpenerLedger, rawInboundLedger] = await Promise.all([
      getOutreachProspectsFromSheet({ strict: false }),
      getPartnerInquiriesFromSheet().catch(() => []),
      SubscriberRepository.getAllSubscribers(true),
      getAllPurchases({ strict: false }).catch(() => []),
      readOperationalRows('Publishing Inquiries', ['Inquiry ID']).catch(() => []),
      getAllProductPaymentIntents().catch(() => [] as ProductPaymentIntent[]),
      getLatestOperationalState<Record<string, { sentAt: string; recentTimestamps?: string[]; offer: string; subject: string; openedSubject?: string }>>('engaged_opener_followup_ledger').catch(() => null),
      getLatestOperationalState<Record<string, HandledInboundLedgerEntry>>('inbound_reply_handled_ledger').catch(() => null),
    ]);

    const openerLedger: Record<
      string,
      { sentAt: string; recentTimestamps?: string[]; offer: string; subject: string; openedSubject?: string; actionType?: string }
    > =
      rawOpenerLedger && typeof rawOpenerLedger === 'object' ? { ...rawOpenerLedger } : {};
    const inboundReplyLedger: Record<string, HandledInboundLedgerEntry> =
      rawInboundLedger && typeof rawInboundLedger === 'object' ? { ...rawInboundLedger } : {};
    let inboundReplyLedgerChanged = false;

    // Merge duplicate Leads rows cleanly so companyName, stage, subscription status, and activity remain complete
    const subMap = new Map<string, SubscriberProfile>();
    for (const s of allSubs) {
      const em = String(s.email || '').toLowerCase().trim();
      if (!em) continue;
      const existing = subMap.get(em);
      if (!existing) {
        subMap.set(em, { ...s });
      } else {
        const mergedAct = {
          ...parseCommercialActivity(existing.leadActivity),
          ...parseCommercialActivity(s.leadActivity),
        };
        const cleanExistingName = existing.name && !/^(founder|n\/a|not provided)$/i.test(existing.name.trim()) ? existing.name : '';
        const cleanNewName = s.name && !/^(founder|n\/a|not provided)$/i.test(s.name.trim()) ? s.name : '';
        const cleanExistingCo = existing.companyName && !/^(n\/a|not provided|none)$/i.test(existing.companyName.trim()) ? existing.companyName : '';
        const cleanNewCo = s.companyName && !/^(n\/a|not provided|none)$/i.test(s.companyName.trim()) ? s.companyName : '';
        subMap.set(em, {
          ...existing,
          ...s,
          name: cleanNewName || cleanExistingName || existing.name || s.name,
          companyName: cleanNewCo || cleanExistingCo || existing.companyName,
          region: s.region && s.region !== 'N/A' ? s.region : existing.region,
          industry: s.industry && s.industry !== 'N/A' ? s.industry : existing.industry,
          businessStage: s.businessStage && s.businessStage !== 'N/A' ? s.businessStage : existing.businessStage,
          businessDescription: s.businessDescription && s.businessDescription !== 'N/A' ? s.businessDescription : existing.businessDescription,
          isSubscribed: existing.isSubscribed && s.isSubscribed,
          reportPurchased: Boolean(existing.reportPurchased || s.reportPurchased),
          loginToken: s.loginToken || existing.loginToken,
          unsubscribeToken: s.unsubscribeToken || existing.unsubscribeToken,
          leadActivity: JSON.stringify(mergedAct),
        });
      }
    }

    interface OpenerBuyerProfile {
      name: string;
      region: string;
      industry: string;
      companyName: string;
      ownsReport: boolean;
      ownsRoadmap: boolean;
      ownsBundle: boolean;
      ownsAudit: boolean;
    }

    const buyerProfileMap = new Map<string, OpenerBuyerProfile>();
    const completedBuyerEmails = new Set<string>();
    for (const p of purchases) {
      const em = String(p.email || '').toLowerCase().trim();
      const status = String(p.status || '').toLowerCase();
      const orderId = String(p.paypalOrderId || '').trim();
      if (!em || status !== 'completed') continue;
      if (orderId.startsWith('TEST-') || orderId.startsWith('ORDER_E2E_') || isTestOrInternalContact({ email: em, name: p.name })) {
        continue;
      }
      completedBuyerEmails.add(em);
      const pid = String(p.productId || '').toLowerCase();
      let profData: Record<string, any> = {};
      try {
        profData = typeof p.profileData === 'string' ? JSON.parse(p.profileData || '{}') : (p.profileData || {});
      } catch {}
      const cur = buyerProfileMap.get(em) || {
        name: p.name || 'Founder',
        region: String(profData.province || profData.state || '').trim(),
        industry: String(profData.industry || '').trim(),
        companyName: String(profData.company || '').trim(),
        ownsReport: false,
        ownsRoadmap: false,
        ownsBundle: false,
        ownsAudit: false,
      };
      if (pid.includes('report') || pid === 'report_19') cur.ownsReport = true;
      if (pid.includes('roadmap') || pid.includes('action')) cur.ownsRoadmap = true;
      if (pid.includes('bundle') || pid.includes('blueprint') || pid === 'premium_strategy_79') cur.ownsBundle = true;
      if (pid.includes('audit') || pid.includes('strategy-session')) cur.ownsAudit = true;
      buyerProfileMap.set(em, cur);
    }

    const intentsByEmail = new Map<
      string,
      { attempts: number; latest: ProductPaymentIntent; primaryPid: string; productCounts: Map<string, number> }
    >();
    for (const intent of paymentIntents) {
      const em = String(intent.email || '').toLowerCase().trim();
      if (!em || intent.status === 'completed' || isTestOrInternalContact({ email: em, name: intent.name })) continue;
      const pid = String(intent.productId || 'funding-match-report').toLowerCase().trim();
      const cur = intentsByEmail.get(em);
      if (!cur) {
        intentsByEmail.set(em, {
          attempts: 1,
          latest: intent,
          primaryPid: pid,
          productCounts: new Map([[pid, 1]]),
        });
      } else {
        cur.attempts++;
        cur.productCounts.set(pid, (cur.productCounts.get(pid) || 0) + 1);
        if (new Date(intent.createdAt || 0).getTime() > new Date(cur.latest.createdAt || 0).getTime()) {
          cur.latest = intent;
        }
        let maxCnt = 0;
        for (const [k, v] of cur.productCounts.entries()) {
          if (v > maxCnt) {
            maxCnt = v;
            cur.primaryPid = k;
          }
        }
      }
    }

    const prospectByEmail = new Map<string, (typeof prospects)[number]>();
    for (const pr of prospects) {
      const em = String(pr.email || '').toLowerCase().trim();
      if (em && !prospectByEmail.has(em)) prospectByEmail.set(em, pr);
    }

    const actions: AgentActionItem[] = [];
    const founderHotAlerts: string[] = [];
    const notes: string[] = [];

    let repliesHandledCount = 0;
    let adaptiveFollowUpsSent = 0;
    let unsubscribesProcessed = 0;

    // 0. Guarantee every inbound reply received on the Resend subdomain forwards to ashwani@fsidigital.ca
    if (monitor.inboundReplies.length > 0) {
      const forwardRes = await forwardInboundRepliesToFounder(
        monitor.inboundReplies.map((r) => ({
          id: r.id,
          fromEmail: r.fromEmail,
          subject: r.subject,
          receivedAt: r.receivedAt,
          snippet: r.snippet,
        })),
        ctx.mode === 'live' ? 'live' : 'dry-run'
      ).catch(() => ({ forwardedCount: 0, skippedCount: 0, failedCount: 0, forwardedIds: [] }));
      if (forwardRes.forwardedCount > 0) {
        notes.push(
          `${ctx.mode === 'live' ? 'Forwarded' : 'Planned forwarding'} ${forwardRes.forwardedCount} inbound reply email(s) to founder inbox.`
        );
      }
    }

    // 1. Review Inbound Email Replies (from Resend Receiving API or Webhook-stamped OutreachProspects)
    const pendingReplyEmails = new Map<string, { id?: string; subject: string; snippet: string; receivedAt: string; source: string }>();

    const toEpochMs = (iso: string): number => {
      const ms = new Date(iso || 0).getTime();
      return Number.isFinite(ms) ? ms : 0;
    };

    for (const r of monitor.inboundReplies) {
      if (!r.fromEmail || isTestOrInternalContact({ email: r.fromEmail })) continue;
      const prev = pendingReplyEmails.get(r.fromEmail);
      if (!prev || toEpochMs(r.receivedAt) >= toEpochMs(prev.receivedAt)) {
        pendingReplyEmails.set(r.fromEmail, {
          id: r.id,
          subject: r.subject,
          snippet: r.snippet,
          receivedAt: r.receivedAt,
          source: 'resend_receiving_api',
        });
      }
    }

    for (const p of prospects) {
      const email = String(p.email || '').toLowerCase().trim();
      const dl = String(p.deliveryStatus || '').toLowerCase();
      if (!email || !p.replied || dl.includes('reply_handled') || dl.includes('reply_opted_out') || dl.includes('reply_escalated')) continue;
      if (!pendingReplyEmails.has(email)) {
        pendingReplyEmails.set(email, {
          subject: `Prospect Reply (${p.prospectName || email})`,
          snippet: p.personalizedHook || '',
          receivedAt: p.repliedAt || new Date().toISOString(),
          source: 'outreach_sheet_replied_flag',
        });
      }
    }

    for (const [email, reply] of pendingReplyEmails.entries()) {
      const matchedProspect = prospects.find((p) => p.email.toLowerCase().trim() === email);
      const matchedPartner = partnerInquiries.find((i) => i.email.toLowerCase().trim() === email);
      const matchedSub = subMap.get(email);
      const existingActivity = matchedSub ? parseCommercialActivity(matchedSub.leadActivity) : {};
      const replyId = reply.id || reply.receivedAt;
      const replyMs = toEpochMs(reply.receivedAt);
      const ledgerEntry = inboundReplyLedger[email];

      if (
        existingActivity.handledInboundReplyIds?.includes(reply.receivedAt) ||
        ledgerEntry?.handledReplyIds?.includes(replyId) ||
        ledgerEntry?.handledReplyIds?.includes(reply.receivedAt) ||
        (ledgerEntry?.lastReplyReceivedAt && toEpochMs(ledgerEntry.lastReplyReceivedAt) >= replyMs) ||
        (matchedPartner?.lastFollowup && toEpochMs(matchedPartner.lastFollowup) >= replyMs) ||
        (matchedProspect?.repliedAt &&
          toEpochMs(matchedProspect.repliedAt) >= replyMs &&
          /reply_(handled|opted_out|escalated)/i.test(String(matchedProspect.deliveryStatus || '')))
      ) {
        continue;
      }

      const recordHandledReply = async (outcome: string, customNotes?: string) => {
        const prevEntry = inboundReplyLedger[email];
        inboundReplyLedger[email] = {
          handledReplyIds: Array.from(new Set([...(prevEntry?.handledReplyIds || []), replyId, reply.receivedAt])).slice(-20),
          lastReplyReceivedAt:
            prevEntry?.lastReplyReceivedAt && toEpochMs(prevEntry.lastReplyReceivedAt) > replyMs
              ? prevEntry.lastReplyReceivedAt
              : reply.receivedAt,
          lastHandledAt: new Date().toISOString(),
          lastOutcome: outcome,
        };
        inboundReplyLedgerChanged = true;

        if (ctx.mode !== 'live') return;
        if (matchedSub) {
          const ids = Array.isArray(existingActivity.handledInboundReplyIds)
            ? existingActivity.handledInboundReplyIds
            : [];
          ids.push(reply.receivedAt);
          existingActivity.handledInboundReplyIds = ids.slice(-10);
          existingActivity.lastReplyHandledAt = new Date().toISOString();
          await SubscriberRepository.updateSubscriberPreferences(email, {
            leadActivity: JSON.stringify(existingActivity),
          }).catch(() => {});
        }
        if (matchedPartner) {
          await updatePartnerInquiryStatusInSheet(matchedPartner.sheetRow, {
            lastFollowup: new Date().toISOString(),
            notes: customNotes || `Handled inbound reply (${outcome}).`,
          }).catch(() => {});
        }
      };

      const bodyFirstText = reply.snippet?.trim() ? `${reply.snippet}\n${reply.subject}` : reply.subject;
      if (matchedPartner && isPartnerAutomationPaused(matchedPartner)) {
        const excerpt = (reply.snippet || reply.subject).slice(0, 140);
        founderHotAlerts.push(`Paused/Manual partner reply from ${email} forwarded only (auto-reply blocked): "${excerpt}"`);
        await recordHandledReply('MANUAL_PARTNER_PAUSED', `Auto-reply blocked (${matchedPartner.status}): ${excerpt}`);
        actions.push({
          agent: this.AGENT_NAME,
          recipientKey: email,
          recipientEmail: email,
          actionType: 'REPLY_PARTNER_AUTOMATION_PAUSED',
          targetOffer: 'Founder Manual Handling Only (Auto-Reply Blocked)',
          expectedValueUSD: 0,
          status: ctx.mode === 'live' ? 'EXECUTED' : 'PLANNED',
          consentProof: `Partner paused/manual (${matchedPartner.status} / ${matchedPartner.assignedManager})`,
        });
        repliesHandledCount++;
        continue;
      }

      let intent = classifyInboundText(bodyFirstText);
      if (matchedPartner && intent === 'CALL_OR_QUESTION') intent = 'PARTNER_INTEREST';
      if (matchedProspect && intent === 'CALL_OR_QUESTION') intent = 'SPONSOR_INTEREST';

      if (intent === 'UNSUBSCRIBE') {
        unsubscribesProcessed++;
        if (ctx.mode === 'live') {
          if (matchedSub) {
            await SubscriberRepository.updateSubscriberPreferences(email, { isSubscribed: false }).catch(() => {});
          }
          if (matchedProspect) {
            await updateOutreachProspectInSheet(matchedProspect.rowIndex, {
              status: 'rejected',
              replied: true,
              deliveryStatus: 'reply_opted_out',
              repliedAt: reply.receivedAt,
            }).catch(() => {});
          }
        }
        await recordHandledReply('UNSUBSCRIBE', 'Opted out via inbound reply.');
        actions.push({
          agent: this.AGENT_NAME,
          recipientKey: email,
          recipientEmail: email,
          actionType: 'REPLY_OPT_OUT_SUPPRESSED',
          targetOffer: 'Suppression / Compliance',
          expectedValueUSD: 0,
          status: ctx.mode === 'live' ? 'EXECUTED' : 'PLANNED',
          consentProof: `Inbound reply requested removal (${reply.source})`,
        });
        repliesHandledCount++;
        continue;
      }

      if (intent === 'COUNTER_OR_OBJECTION') {
        const excerpt = (reply.snippet || reply.subject).slice(0, 140);
        founderHotAlerts.push(`Inbound counter-offer/objection from ${email} (paused auto-replies): "${excerpt}"`);
        await recordHandledReply('COUNTER_OR_OBJECTION', `ESCALATED TO FOUNDER: ${excerpt}`);
        if (ctx.mode === 'live' && matchedProspect) {
          await updateOutreachProspectInSheet(matchedProspect.rowIndex, {
            replied: true,
            repliedAt: reply.receivedAt,
            deliveryStatus: 'reply_escalated',
          }).catch(() => {});
        }
        actions.push({
          agent: this.AGENT_NAME,
          recipientKey: email,
          recipientEmail: email,
          actionType: 'REPLY_COUNTER_OR_OBJECTION_ESCALATED',
          targetOffer: 'Founder Manual Follow-Up (Auto-Reply Paused)',
          expectedValueUSD: 0,
          status: ctx.mode === 'live' ? 'EXECUTED' : 'PLANNED',
          consentProof: `Counter-offer/objection detected in inbound body: "${excerpt}"`,
        });
        repliesHandledCount++;
        continue;
      }

      if (ctx.sameDayClaimedEmails.has(email) || ctx.remainingGlobalEmails <= 0 || adaptiveFollowUpsSent >= maxAdaptiveEmails) {
        founderHotAlerts.push(`Reply awaiting follow-up from ${email}: "${reply.subject}"`);
        continue;
      }

      const bookUrl =
        intent === 'PARTNER_INTEREST'
          ? 'https://www.fsidigital.ca/partners/checkout?package=exclusive-pilot&utm_source=reply_agent'
          : intent === 'SPONSOR_INTEREST'
            ? 'https://www.fsidigital.ca/advertise/order/done-for-you?utm_source=reply_agent'
            : 'https://www.fsidigital.ca/products/bundle?source=reply-followup';

      const targetOffer =
        intent === 'PARTNER_INTEREST'
          ? 'Exclusive Lead Pilot ($750)'
          : intent === 'SPONSOR_INTEREST'
            ? 'Done-for-You Sponsored Article ($349)'
            : 'Complete Funding Blueprint ($79)';
      const valueUsd = intent === 'PARTNER_INTEREST' ? 750 : intent === 'SPONSOR_INTEREST' ? 349 : 79;
      const subject = `Re: ${reply.subject || 'FSI Digital Follow-Up'}`;
      const html = `
        <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; line-height: 1.6;">
          <p>Hi,</p>
          <p>Thank you for your reply. Here is the direct self-serve link to lock in your ${escapeHtml(targetOffer)} immediately:</p>
          <p style="margin: 20px 0;">
            <a href="${bookUrl}" style="background:#0f172a;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;">
              Complete ${escapeHtml(targetOffer)} &rarr;
            </a>
          </p>
          <p>Reply anytime with specific questions or filters you'd like included.</p>
          <p>Best regards,<br/>Ashwani K · FSI Digital</p>
        </div>`;
      const text = `Thank you for your reply. Complete your ${targetOffer} directly here: ${bookUrl}\n\nReply anytime if you need custom details.\n\nAshwani K — FSI Digital`;

      if (ctx.mode === 'live') {
        const res = await sendEmail({
          to: email,
          subject,
          html,
          text,
          tagType: 'closed-loop-reply-response',
          forceResend: true,
        });
        if (res.success && res.providerMessageId) {
          repliesHandledCount++;
          adaptiveFollowUpsSent++;
          ctx.sameDayClaimedEmails.add(email);
          ctx.remainingGlobalEmails--;
          founderHotAlerts.push(`Handled inbound ${intent} reply from ${email} -> sent ${targetOffer}`);

          if (matchedProspect) {
            await updateOutreachProspectInSheet(matchedProspect.rowIndex, {
              replied: true,
              positiveConversation: true,
              repliedAt: reply.receivedAt,
              deliveryStatus: 'reply_handled',
            }).catch(() => {});
          }
          await recordHandledReply(intent, `Replied & auto-sent direct ${targetOffer} checkout.`);

          actions.push({
            agent: this.AGENT_NAME,
            recipientKey: email,
            recipientEmail: email,
            actionType: `REPLY_${intent}_RESPONSE`,
            targetOffer,
            expectedValueUSD: valueUsd,
            status: 'EXECUTED',
            provider: res.provider,
            providerMessageId: res.providerMessageId,
            checkoutUrl: bookUrl,
          });
        }
      } else {
        repliesHandledCount++;
        actions.push({
          agent: this.AGENT_NAME,
          recipientKey: email,
          recipientEmail: email,
          actionType: `REPLY_${intent}_RESPONSE`,
          targetOffer,
          expectedValueUSD: valueUsd,
          status: 'PLANNED',
          checkoutUrl: bookUrl,
          consentProof: `Classified reply (${reply.source})`,
        });
      }
    }

    // 1B. Monitor New Publishing Inquiries awaiting auto-checkout confirmation
    for (const row of pubInquiries) {
      const email = String(row[3] || '').toLowerCase().trim();
      const status = String(row[13] || '').toLowerCase();
      if (!email || status.includes('responded') || status.includes('paid')) continue;
      founderHotAlerts.push(`New Sponsor Inquiry awaiting checkout: ${row[4] || email} (${row[6] || 'package'})`);
    }

    // 2. Review Delivery/Open/Click Results -> Strictly Context-Matched Follow-Up for Engaged Openers/Clickers
    // (Only runs proactive outreach when allowProactiveOpenerFollowUps=true inside bounded scheduled waves)
    const recentBuyersOrClickers = monitor.recentEngagements;
    const minWaitHours = openerOptions.minOpenerWaitHours ?? 24;
    const allowFreshReopenFollowUp = openerOptions.allowFreshReopenFollowUp ?? false;
    const minReopenSpacingMs = (openerOptions.minReopenSpacingHours ?? 336) * 60 * 60 * 1000;
    const maxFollowUpsIn7d = openerOptions.maxFollowUpsIn7d ?? 1;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const crossEngineCooldownMs = 72 * 60 * 60 * 1000;
    let ledgerChanged = false;

    if (allowProactiveOpenerFollowUps) {
      const eligibleOpeners: Array<{
        eng: EngagedRecipientSummary;
        sub?: SubscriberProfile;
        prospect?: (typeof prospects)[number];
        buyerProf?: OpenerBuyerProfile;
        intentSummary?: { attempts: number; latest: ProductPaymentIntent; primaryPid: string; productCounts: Map<string, number> };
        score: number;
      }> = [];

      const partnerByEmail = new Map<string, (typeof partnerInquiries)[number]>();
      for (const pi of partnerInquiries) {
        const em = String(pi.email || '').toLowerCase().trim();
        if (em && !partnerByEmail.has(em)) partnerByEmail.set(em, pi);
      }

      for (const eng of recentBuyersOrClickers) {
        if (ctx.bouncedEmails.has(eng.email) || ctx.sameDayClaimedEmails.has(eng.email)) continue;

        const sub = subMap.get(eng.email);
        const prospect = prospectByEmail.get(eng.email);
        const partner = partnerByEmail.get(eng.email);
        const buyerProf = buyerProfileMap.get(eng.email);
        const intentSummary = intentsByEmail.get(eng.email);

        if (partner && isPartnerAutomationPaused(partner)) continue;
        if (isTestOrInternalContact({ email: eng.email, name: sub?.name || buyerProf?.name })) continue;
        if (sub && !sub.isSubscribed) continue;
        if (
          prospect &&
          (prospect.replied ||
            prospect.positiveConversation ||
            ['failed', 'rejected', 'unsubscribed'].includes(String(prospect.status || '').toLowerCase()))
        ) {
          continue;
        }
        // Require at least one valid CRM, Buyer, Intent, or Sponsor record (never email unknown strangers)
        if (!sub && !prospect && !buyerProf && !intentSummary) continue;
        if (sub && hasRecentCommercialProviderAcceptance(sub, 72)) continue;
        const latestCrmTouchMs = sub ? getLatestCommercialTouchMs(sub) : 0;
        if (latestCrmTouchMs > 0 && ctx.nowMs - latestCrmTouchMs < crossEngineCooldownMs) continue;

        const providerHistory = monitor.recentSentByEmail?.[eng.email];
        const providerLastMs = providerHistory?.lastSentAt ? new Date(providerHistory.lastSentAt).getTime() : 0;
        if (providerLastMs > 0 && ctx.nowMs - providerLastMs < crossEngineCooldownMs) {
          notes.push(`Cross-engine cooldown active for ${eng.email} (provider sent ${((ctx.nowMs - providerLastMs) / 3600000).toFixed(1)}h ago).`);
          continue;
        }

        // Never follow up repeatedly on B2B sponsor outreach if touch 2+ / closed-loop sponsor follow-up already landed
        if (
          prospect &&
          (String(prospect.deliveryStatus || '').includes('media_touch_2') ||
            String(prospect.deliveryStatus || '').includes('media_touch_3') ||
            providerHistory?.tags?.includes('closed-loop-sponsor-followup'))
        ) {
          continue;
        }

        const engagedMs = new Date(eng.occurredAt || 0).getTime();
        if (!Number.isFinite(engagedMs) || ctx.nowMs - engagedMs < minWaitHours * 60 * 60 * 1000) {
          notes.push(
            `Monitoring active opener ${eng.email} (${eng.lastEventType} at ${eng.occurredAt}) — ${minWaitHours}h follow-up timer armed.`
          );
          continue;
        }

        const activity = sub ? parseCommercialActivity(sub.leadActivity) : {};
        const led = openerLedger[eng.email];
        const tsList = Array.from(
          new Set([
            ...(led?.recentTimestamps || []),
            ...(Array.isArray(activity.engagedResultFollowupHistory) ? activity.engagedResultFollowupHistory.map(String) : []),
            ...(activity.engagedResultFollowupAt ? [String(activity.engagedResultFollowupAt)] : []),
            ...(led?.sentAt ? [String(led.sentAt)] : []),
          ])
        )
          .map((s) => new Date(s).getTime())
          .filter((ms) => Number.isFinite(ms) && ms > 0 && ctx.nowMs - ms < thirtyDaysMs)
          .sort((a, b) => a - b);

        const lastFollowupMs = tsList.length > 0 ? tsList[tsList.length - 1] : 0;
        if (providerHistory?.tags?.some((tag) => tag.startsWith('closed-loop-'))) {
          const effectiveSpacingMs = allowFreshReopenFollowUp ? Math.max(minReopenSpacingMs, sevenDaysMs) : fourteenDaysMs;
          if (providerLastMs > 0 && ctx.nowMs - providerLastMs < effectiveSpacingMs) continue;
        }
        if (lastFollowupMs > 0) {
          if (!allowFreshReopenFollowUp) continue;
          const countIn7d = tsList.filter((ms) => ctx.nowMs - ms < sevenDaysMs).length;
          if (countIn7d >= maxFollowUpsIn7d) continue;
          if (ctx.nowMs - lastFollowupMs < Math.max(minReopenSpacingMs, sevenDaysMs)) {
            notes.push(`Spacing active for ${eng.email} (last follow-up ${((ctx.nowMs - lastFollowupMs) / 3600000).toFixed(1)}h ago).`);
            continue;
          }
          // Only follow up again if they opened/clicked AFTER (or right as) our prior follow-up landed
          if (engagedMs < lastFollowupMs - 60_000) continue;
        }

        const isFirstFollowup = lastFollowupMs === 0 ? 100 : 0;
        const multiOpenBoost = (eng.openCount || 1) >= 2 || eng.lastEventType === 'clicked' ? 25 : 0;
        const sponsorOrBuyerBoost = prospect || buyerProf ? 20 : intentSummary ? 15 : 5;

        eligibleOpeners.push({
          eng,
          sub,
          prospect,
          buyerProf,
          intentSummary,
          score: isFirstFollowup + multiOpenBoost + sponsorOrBuyerBoost,
        });
      }

      eligibleOpeners.sort((a, b) => b.score - a.score);

      for (const item of eligibleOpeners) {
        if (adaptiveFollowUpsSent >= maxAdaptiveEmails || ctx.remainingGlobalEmails <= 0) break;
        const { eng, sub, prospect, buyerProf, intentSummary } = item;

        let loginToken = sub && isLoginToken(sub.loginToken, sub.loginToken) ? sub.loginToken! : '';
        let unsubscribeToken = sub && isUnsubscribeToken(sub.unsubscribeToken, sub.unsubscribeToken) ? sub.unsubscribeToken! : '';
        if (ctx.mode === 'live' && sub && (!loginToken || !unsubscribeToken)) {
          const creds = await ensureScopedSubscriberTokens(eng.email).catch(() => null);
          if (creds) {
            loginToken = creds.loginToken;
            unsubscribeToken = creds.unsubscribeToken;
          }
        }

        const unsubFooterUrl = buildSafeUnsubscribeUrl(unsubscribeToken);

        const plan = buildContextualOpenerFollowUp({
          eng,
          sub,
          prospect,
          buyerProf,
          intentSummary,
          recipientEmail: eng.email,
          unsubFooterUrl,
        });

        if (!plan) continue;
        const ledExisting = openerLedger[eng.email];
        const providerHistory = monitor.recentSentByEmail?.[eng.email];
        if (
          ledExisting?.subject?.toLowerCase() === plan.subject.toLowerCase() ||
          providerHistory?.subjects?.some((subj) => subj.toLowerCase() === plan.subject.toLowerCase())
        ) {
          notes.push(`Duplicate subject suppressed for ${eng.email} ("${plan.subject}").`);
          continue;
        }

        if (ctx.mode === 'dry-run') {
          adaptiveFollowUpsSent++;
          ctx.sameDayClaimedEmails.add(eng.email);
          ctx.remainingGlobalEmails--;
          actions.push({
            agent: this.AGENT_NAME,
            recipientKey: eng.email,
            recipientEmail: eng.email,
            actionType: plan.actionType,
            targetOffer: plan.targetOffer,
            expectedValueUSD: plan.expectedValueUSD,
            status: 'PLANNED',
            subject: plan.subject,
            checkoutUrl: plan.checkoutUrl,
            consentProof: plan.reason,
          });
          continue;
        }

        const res = await sendEmail({
          to: eng.email,
          subject: plan.subject,
          html: plan.html,
          text: plan.text,
          tagType: plan.tagType,
          companyName: sub?.companyName || buyerProf?.companyName || prospect?.prospectName,
        });

        if (res.success && res.providerMessageId) {
          const nowIso = new Date().toISOString();
          adaptiveFollowUpsSent++;
          ctx.sameDayClaimedEmails.add(eng.email);
          ctx.remainingGlobalEmails--;

          const prevLed = openerLedger[eng.email];
          const recentTimestamps = [
            ...(prevLed?.recentTimestamps || []).filter((ts) => ctx.nowMs - new Date(ts).getTime() < thirtyDaysMs),
            nowIso,
          ].slice(-3);
          openerLedger[eng.email] = {
            sentAt: nowIso,
            recentTimestamps,
            offer: plan.targetOffer,
            subject: plan.subject,
            openedSubject: eng.openedSubject ? eng.openedSubject.slice(0, 80) : undefined,
            actionType: plan.actionType,
          };
          ledgerChanged = true;

          if (sub) {
            const act = parseCommercialActivity(sub.leadActivity);
            const prevHistory = Array.isArray(act.engagedResultFollowupHistory) ? act.engagedResultFollowupHistory : [];
            act.engagedResultFollowupAt = nowIso;
            act.engagedResultFollowupProviderMessageId = res.providerMessageId;
            act.engagedResultFollowupHistory = [...prevHistory, nowIso].slice(-5);
            act.engagedResultFollowupOffer = plan.targetOffer;
            act.engagedResultFollowupSubject = plan.subject;
            act.lastContactedAt = nowIso;
            await SubscriberRepository.updateSubscriberPreferences(eng.email, {
              leadActivity: JSON.stringify(act),
            }).catch((err) => console.warn('Subscriber leadActivity persistence failed in ClosedLoopReplyAgent:', err?.message || err));
          }

          if (prospect && plan.actionType === 'ENGAGED_SPONSOR_FOLLOWUP') {
            await updateOutreachProspectInSheet(prospect.rowIndex, {
              deliveryStatus: 'media_touch_2',
              sentAt: nowIso,
              providerMessageId: res.providerMessageId,
            }).catch((err) => console.warn('Sponsor prospect update failed in ClosedLoopReplyAgent:', err?.message || err));
          }

          actions.push({
            agent: this.AGENT_NAME,
            recipientKey: eng.email,
            recipientEmail: emailOrSelf(eng.email),
            actionType: plan.actionType,
            targetOffer: plan.targetOffer,
            expectedValueUSD: plan.expectedValueUSD,
            status: 'EXECUTED',
            provider: res.provider,
            providerMessageId: res.providerMessageId,
            subject: plan.subject,
            checkoutUrl: plan.checkoutUrl,
            consentProof: plan.reason,
          });
        }
      }
    } else {
      notes.push(`Hourly reactive check: ${recentBuyersOrClickers.length} engaged contacts tracked; proactive opener follow-ups held cleanly for scheduled conversion windows.`);
    }

    if (ctx.mode === 'live' && ledgerChanged) {
      for (const [emailKey, entry] of Object.entries(openerLedger)) {
        const sentMs = new Date(entry?.sentAt || 0).getTime();
        if (!Number.isFinite(sentMs) || ctx.nowMs - sentMs > thirtyDaysMs) {
          delete openerLedger[emailKey];
        }
      }
      // Keep cell JSON well under Google Sheets' 50,000-character limit
      while (JSON.stringify(openerLedger).length > 38_000) {
        const oldestKey = Object.entries(openerLedger)
          .sort((a, b) => new Date(a[1]?.sentAt || 0).getTime() - new Date(b[1]?.sentAt || 0).getTime())[0]?.[0];
        if (!oldestKey) break;
        delete openerLedger[oldestKey];
      }
    }

    const report: ClosedLoopReviewReport = {
      reviewedAt: new Date().toISOString(),
      mode: ctx.mode,
      repliesDetected: pendingReplyEmails.size,
      repliesHandledCount,
      engagedOpenersEvaluated: recentBuyersOrClickers.length,
      adaptiveFollowUpsSent,
      unsubscribesProcessed,
      founderHotAlerts,
      actions,
      notes,
    };

    if (ctx.mode === 'live') {
      if (ledgerChanged) {
        await setOperationalState('engaged_opener_followup_ledger', openerLedger).catch((err) => {
          console.warn('Could not persist engaged_opener_followup_ledger:', err?.message || err);
        });
      }
      if (inboundReplyLedgerChanged) {
        await setOperationalState('inbound_reply_handled_ledger', inboundReplyLedger).catch(() => {});
      }
      await setOperationalState('ceo_closed_loop_latest', report).catch(() => {});
    }

    return report;
  }
}

interface ContextualFollowUpPlan {
  actionType: string;
  targetOffer: string;
  expectedValueUSD: number;
  subject: string;
  checkoutUrl: string;
  tagType: string;
  reason: string;
  html: string;
  text: string;
}

export function buildContextualOpenerFollowUp(params: {
  eng: EngagedRecipientSummary;
  sub?: SubscriberProfile;
  prospect?: any;
  buyerProf?: {
    name: string;
    region: string;
    industry: string;
    companyName: string;
    ownsReport: boolean;
    ownsRoadmap: boolean;
    ownsBundle: boolean;
    ownsAudit: boolean;
  };
  intentSummary?: { attempts: number; latest: ProductPaymentIntent; primaryPid: string; productCounts: Map<string, number> };
  recipientEmail: string;
  unsubFooterUrl: string;
}): ContextualFollowUpPlan | null {
  const { eng, sub, prospect, buyerProf, intentSummary, recipientEmail, unsubFooterUrl } = params;
  const rawName = (sub?.name && !/^(founder|n\/a|not provided)$/i.test(sub.name.trim()) ? sub.name : '') || buyerProf?.name || intentSummary?.latest.name || prospect?.name || 'there';
  const rawFirstWord = stripPlaceholderText(rawName).split(/\s+/)[0] || '';
  const firstNameText = !rawFirstWord || /^(founder|n\/a|not)$/i.test(rawFirstWord) ? 'there' : rawFirstWord;
  const firstNameHtml = escapeHtml(firstNameText);

  const rawCompany =
    stripPlaceholderText(sub?.companyName) ||
    stripPlaceholderText(buyerProf?.companyName) ||
    stripPlaceholderText(prospect?.prospectName);
  const companyText = rawCompany;
  const companyHtml = companyText ? escapeHtml(companyText) : '';

  const rawRegion =
    stripPlaceholderText(sub?.region) ||
    stripPlaceholderText(buyerProf?.region) ||
    '';
  const displayRegion = rawRegion ? formatRegionPlain(rawRegion) : 'Canada';
  const displayRegionHtml = escapeHtml(displayRegion);
  const displayIndustry = formatIndustryPlain(sub?.industry || buyerProf?.industry);
  const displayIndustryHtml = escapeHtml(displayIndustry);
  const hasSpecificIndustry = Boolean(displayIndustry && !/^(business|small business|general|general business|other)$/i.test(displayIndustry));
  const rawFundingAmount = stripPlaceholderText(sub?.fundingAmount);
  const fundingAmountNote = rawFundingAmount && !/^(n\/a|unknown|\$?0)$/i.test(rawFundingAmount) ? rawFundingAmount : '';
  const programHook = resolveProgramHook(displayRegion, displayIndustry, rawRegion || displayRegion);
  const isUS = isUSMarket(rawRegion || displayRegion);

  const rawOpenedSubject = (eng.openedSubject || '').trim();
  const hasMalformedOpenedSubject =
    /\b(?:Your Company|Your Enterprise|Your Business|Money lost by not applying|THE FUNDING LEAK RECEIPT)\b/i.test(rawOpenedSubject) ||
    /\byour (?:on|bc|ab|qc|mb|sk|ns|nb|pe|nl|yt|nt|nu|az|ca|tx|ny|fl|british-columbia)\b/.test(rawOpenedSubject) ||
    /\b(?:Q3\/Q4|Q4)\b/.test(rawOpenedSubject);
  const openedSubject = hasMalformedOpenedSubject ? '' : rawOpenedSubject;
  const cleanReSubject = openedSubject ? `Re: ${openedSubject.replace(/^Re:\s*/i, '')}` : '';
  const openedTag = (eng.openedTag || '').toLowerCase();
  const openedSubLower = rawOpenedSubject.toLowerCase();
  const openCountLabel = (eng.openCount || 1) >= 2 ? `opened ${eng.openCount}x` : `engaged (${eng.lastEventType})`;
  const safeUnsubUrl = buildSafeUnsubscribeUrl(unsubFooterUrl.split('token=')[1]);

  const footerHtml = `<div style="margin-top:26px;padding-top:18px;border-top:1px solid #e2e8f0;font-size:13px;color:#334155;line-height:1.5;">
    <strong>Ashwani K</strong><br/>
    <span style="color:#64748b;">Founder, FSI Digital</span>
  </div>
  <hr style="border:none;border-top:1px solid #f1f5f9;margin:20px 0;"/>
  <p style="font-size:11px;color:#64748b;line-height:1.5;">
    FSI Digital · 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada · Independent funding research (not a lender or government agency).<br/>
    <a href="${escapeHtml(safeUnsubUrl)}" style="color:#64748b;text-decoration:underline;">Unsubscribe from follow-up emails</a>
  </p>`;

  // 1. B2B SPONSORED MEDIA THREAD (strictly relative to sponsor placement open)
  if (openedTag.includes('sponsored-media') || openedSubLower.includes('sponsored placement') || (prospect && String(prospect.deliveryStatus || '').includes('media_'))) {
    const cleanSponsor = sanitizeB2BCompanyName(companyText || prospect?.prospectName, prospect?.website);
    const sponsorName = cleanSponsor || 'your team';
    const doneForYouUrl = `https://www.fsidigital.ca/advertise/order/done-for-you?utm_source=opener_followup&company=${encodeURIComponent(sponsorName)}`;
    const resourceUrl = `https://www.fsidigital.ca/advertise/contact?package=resource-insertion&utm_source=opener_followup&company=${encodeURIComponent(sponsorName)}`;
    const subject = cleanReSubject || `Re: Sponsored placement on FSI Digital for ${sponsorName}`;
    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;color:#1e293b;line-height:1.6;">
        <p>Hi ${firstNameHtml},</p>
        <p>Following up quickly on our note about a sponsored editorial placement for <strong>${escapeHtml(sponsorName)}</strong>.</p>
        <p>If you want fast turnaround before next week&apos;s editorial schedule locks, both self-serve booking options are live right here:</p>
        <ul>
          <li><strong>Done-for-You Sponsored Article ($349 USD):</strong> Our editorial team writes &amp; publishes a 1,200–1,500 word original feature with 2 contextual <code>rel=&quot;sponsored&quot;</code> links hosted 12+ months.</li>
          <li><strong>Client-Supplied Article ($199 USD)</strong> or <strong>Sponsored Resource Mention ($149–$199 USD)</strong> directly inside our US/Canada grant guides.</li>
        </ul>
        <p style="margin:22px 0;">
          <a href="${doneForYouUrl}" style="background:#0f172a;color:#ffffff;padding:12px 22px;text-decoration:none;border-radius:8px;font-weight:700;display:inline-block;">Book Done-for-You Placement ($349) &rarr;</a>
        </p>
        <p style="font-size:13px;color:#334155;">Prefer starting smaller? <a href="${resourceUrl}" style="color:#1d4ed8;font-weight:600;">Request a $149–$199 Resource Mention slot here &rarr;</a></p>
        ${footerHtml}
      </div>`;
    const text = `Hi ${firstNameText},\n\nFollowing up quickly on our sponsored editorial placement note for ${sponsorName} (100% advance payment via PayPal).\n\n- Done-for-You Sponsored Article ($349 USD): ${doneForYouUrl}\n- Resource Mention inside US/Canada grant guides ($149-$199 USD): ${resourceUrl}\n\nUnsubscribe: ${safeUnsubUrl}\nAshwani K., FSI Digital`;
    return {
      actionType: 'ENGAGED_SPONSOR_FOLLOWUP',
      targetOffer: 'Done-for-You Sponsored Article ($349) / Resource Mention ($149–$199)',
      expectedValueUSD: 349,
      subject,
      checkoutUrl: doneForYouUrl,
      tagType: 'closed-loop-sponsor-followup',
      reason: `Sponsor ${openCountLabel} "${rawOpenedSubject || 'Sponsored placement'}"`,
      html,
      text,
    };
  }

  // 2. PAID $19 BUYER UPGRADE THREAD ($60 NET BLUEPRINT, strictly when they opened Upgrade email OR aren't inside Funding Watch thread)
  const isBuyer = Boolean(buyerProf?.ownsReport || buyerProf?.ownsRoadmap || sub?.reportPurchased);
  const ownsBundle = Boolean(buyerProf?.ownsBundle);
  const openedWatchInvite = openedTag.includes('funding-watch-mrr') || openedSubLower.includes('funding watch ($29/mo)');
  const openedUpgradeEmail = openedTag.includes('customer-upgrade-agent') || openedSubLower.includes('automatic credit') || openedSubLower.includes('blueprint');

  if (isBuyer && !ownsBundle && (!openedWatchInvite || openedUpgradeEmail)) {
    const bundleUrl = buildSafeCheckoutUrl('/products/bundle', recipientEmail, {
      source: 'closed_loop_upgrade_opener',
    });
    const reportPrice = PRODUCTS['funding-match-report'].priceUsd;
    const bundlePrice = PRODUCTS['funding-bundle'].priceUsd;
    const netPrice = buyerProf?.ownsRoadmap ? bundlePrice - PRODUCTS['funding-roadmap'].priceUsd : bundlePrice - reportPrice;
    const subject = cleanReSubject || `Re: Your $${bundlePrice - netPrice} credit — Complete Blueprint ($${netPrice} net)`;
    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;color:#1e293b;line-height:1.6;">
        <p>Hi ${firstNameHtml},</p>
        <p>Quick follow-up on the upgrade note you opened earlier${companyHtml ? ` for <strong>${companyHtml}</strong>` : ''}: your full <strong>$${bundlePrice - netPrice} USD</strong> prior purchase credit is active right now.</p>
        <p>That brings the <strong>Complete Funding Blueprint</strong> (application templates, compliance checklists, deadline timeline, and 100% credit toward any future 1-on-1 strategy session) down to just <strong>$${netPrice} USD net</strong>.</p>
        <p style="margin:22px 0;">
          <a href="${escapeHtml(bundleUrl)}" style="background:#1d4ed8;color:#ffffff;padding:12px 22px;text-decoration:none;border-radius:8px;font-weight:700;display:inline-block;">Unlock Complete Blueprint ($${netPrice} net) &rarr;</a>
        </p>
        <p style="font-size:13px;color:#475569;">Direct debit/credit card and PayPal work seamlessly on both mobile and desktop — zero subscription required.</p>
        ${footerHtml}
      </div>`;
    const text = `Hi ${firstNameText},\n\nQuick follow-up on the Blueprint upgrade email you opened: your $${bundlePrice - netPrice} credit is active, making the Complete Funding Blueprint just $${netPrice} USD net.\n\nComplete checkout ($${netPrice} net): ${bundleUrl}\n\nNo subscription required.\n\nUnsubscribe: ${safeUnsubUrl}`;
    return {
      actionType: 'ENGAGED_BUYER_BLUEPRINT_FOLLOWUP',
      targetOffer: `Complete Funding Blueprint ($${netPrice} net w/ prior credit)`,
      expectedValueUSD: netPrice,
      subject,
      checkoutUrl: bundleUrl,
      tagType: 'closed-loop-upgrade-followup',
      reason: `Prior buyer ${openCountLabel} "${rawOpenedSubject || 'Upgrade offer'}"`,
      html,
      text,
    };
  }

  // 3. HISTORICAL MULTI-ATTEMPT $19/$49 NON-BUYER LEAD
  const hasOneTimeEntryIntent =
    !isBuyer &&
    intentSummary &&
    (intentSummary.primaryPid === 'funding-match-report' ||
      intentSummary.primaryPid === 'funding-roadmap' ||
      intentSummary.primaryPid === 'report_19' ||
      intentSummary.attempts >= 2);

  if (hasOneTimeEntryIntent && intentSummary) {
    const reportUrl = buildSafeCheckoutUrl('/products/funding-match-report', recipientEmail, {
      source: 'intent_matched_opener',
    });
    const actionPlanUrl = buildSafeCheckoutUrl('/products/action-plan', recipientEmail, {
      source: 'intent_matched_opener',
    });
    const wantsActionPlan = intentSummary.primaryPid === 'funding-roadmap';
    const priceUsd = wantsActionPlan ? PRODUCTS['funding-roadmap'].priceUsd : PRODUCTS['funding-match-report'].priceUsd;
    const primaryUrl = wantsActionPlan ? actionPlanUrl : reportUrl;
    const primaryName = wantsActionPlan ? 'Funding Strategy & Action Plan ($49 one-time)' : 'Funding Recommendation Report ($19 one-time)';
    const stageHints = `${sub?.businessStage || ''} ${sub?.businessDescription || ''}`.toLowerCase();
    const isPreLaunch = /(refin|launch|onboarding|pre_revenue|pre-revenue|startup)/i.test(stageHints);

    const subject = companyText
      ? `Following up on ${companyText} — $${priceUsd} one-time funding ${wantsActionPlan ? 'action plan' : 'report'} (no monthly fee)`
      : `Quick follow-up — your $${priceUsd} ${displayRegion} funding ${wantsActionPlan ? 'action plan' : 'report'} (one-time checkout)`;

    const html = `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;color:#1e293b;line-height:1.6;">
        <p>Hi ${firstNameHtml},</p>
        <p>Reviewing your ${displayRegionHtml} file${companyHtml ? ` for <strong>${companyHtml}</strong>` : ''}${isPreLaunch ? ' as you move from early development toward launch' : ''}, you don&apos;t need a monthly recurring plan.</p>
        <p>Earlier, our mobile popup checkout interrupted your <strong>$${priceUsd} USD one-time</strong> order (${intentSummary.attempts} logged attempt${intentSummary.attempts > 1 ? 's' : ''}). Direct mobile Safari/iOS card &amp; PayPal checkout is live right here:</p>
        <p style="margin:22px 0;">
          <a href="${escapeHtml(primaryUrl)}" style="background:#059669;color:#ffffff;padding:12px 22px;text-decoration:none;border-radius:8px;font-weight:700;display:inline-block;">Get ${escapeHtml(primaryName)} &rarr;</a>
        </p>
        ${
          !wantsActionPlan
            ? `<p style="font-size:13px;color:#334155;">If you already want step-by-step launch timelines &amp; application templates instead, you can grab the <strong>$49 USD one-time Action Plan</strong> directly here: <a href="${escapeHtml(actionPlanUrl)}" style="color:#1d4ed8;font-weight:600;">Open $49 Action Plan &rarr;</a> (zero recurring subscription).</p>`
            : ''
        }
        ${footerHtml}
      </div>`;
    const text = `Hi ${firstNameText},\n\nReviewing your ${displayRegion} history${companyText ? ` for ${companyText}` : ''}, a monthly subscription isn't required — your prior ${intentSummary.attempts} checkout attempts were for the one-time $${priceUsd} ${primaryName}.\n\nDirect mobile card/PayPal checkout is open with zero popups and NO recurring fee:\n- Get $${priceUsd} one-time: ${primaryUrl}\n${!wantsActionPlan ? `- Or launch-ready $49 Action Plan (one-time): ${actionPlanUrl}\n` : ''}\nBest,\nAshwani K., FSI Digital\n\nUnsubscribe: ${safeUnsubUrl}`;

    return {
      actionType: 'ENGAGED_INTENT_MATCHED_FOLLOWUP',
      targetOffer: wantsActionPlan ? 'Funding Strategy & Action Plan ($49 one-time)' : 'Funding Recommendation Report ($19 one-time) / Action Plan ($49)',
      expectedValueUSD: priceUsd,
      subject,
      checkoutUrl: primaryUrl,
      tagType: 'closed-loop-intent-matched',
      reason: `${openCountLabel} + ${intentSummary.attempts} historical $${priceUsd} intent(s) matched (no $29/mo push)`,
      html,
      text,
    };
  }

  // 4. THREAD-RELATIVE FOLLOW-UP FOR OPENERS OF FUNDING WATCH ($29/mo) OR FUNDING RADAR
  const openedRadarOrWatch =
    openedTag.includes('funding-watch-mrr') ||
    openedSubLower.includes('funding radar') ||
    openedSubLower.includes('funding watch');

  if (openedRadarOrWatch) {
    const commonParams = {
      province: rawRegion ? displayRegion : undefined,
      industry: hasSpecificIndustry ? displayIndustry : undefined,
      utm_source: 'closed_loop_followup',
      utm_medium: 'email',
      source: 'closed_loop_watch_opener',
    };
    const watchUrl = buildSafeCheckoutUrl('/membership', recipientEmail, commonParams);
    const actionPlanUrl = buildSafeCheckoutUrl('/products/action-plan', recipientEmail, commonParams);
    const reportUrl = buildSafeCheckoutUrl('/products/funding-match-report', recipientEmail, commonParams);
    const prefersActionPlan = Boolean(sub?.fundingAmount && /150|187|225|100k/i.test(sub.fundingAmount));
    const oneTimeAltUrl = prefersActionPlan ? actionPlanUrl : reportUrl;
    const oneTimeAltLabel = prefersActionPlan ? 'Funding Strategy & Action Plan ($49 one-time)' : 'Funding Match Report ($19 one-time)';
    const primaryUrl = isBuyer ? watchUrl : oneTimeAltUrl;
    const primaryOfferLabel = isBuyer ? 'Funding Watch ($29/mo)' : oneTimeAltLabel;

    const subject = isBuyer
      ? `${companyText ? `${companyText}: ` : ''}${displayRegion} weekly grant alert activation ($29/mo)`
      : `${companyText ? `${companyText}: ` : ''}Your ${displayRegion} ${hasSpecificIndustry ? `${displayIndustry} ` : ''}grant shortlist (one-time, no subscription)`;

    const html = `
      <div style="background:#f8fafc;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1e293b;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          <div style="background:#0f172a;padding:18px 28px;color:#ffffff;">
            <span style="font-size:17px;font-weight:800;letter-spacing:-0.4px;">FSI <span style="color:#10b981;">DIGITAL</span></span>
            <span style="float:right;font-size:11px;font-weight:700;color:#10b981;text-transform:uppercase;letter-spacing:0.8px;">${displayRegionHtml} Funding Brief</span>
          </div>
          <div style="padding:28px;font-size:15px;line-height:1.65;">
            <p style="margin-top:0;">Hi ${firstNameHtml},</p>
            <p>Earlier you opened your <strong>${displayRegionHtml}</strong>${hasSpecificIndustry ? ` (${displayIndustryHtml})` : ''} funding radar${companyHtml ? ` for <strong>${companyHtml}</strong>` : ''}.</p>
            <p>Across ${isUS ? 'federal and state' : 'federal and provincial'} agencies right now, key active options include <strong>${escapeHtml(programHook.programPair)}</strong> — focused on ${escapeHtml(programHook.costFocus)}.</p>
            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:18px;margin:20px 0;">
              <div style="font-weight:800;color:#064e3b;margin-bottom:8px;">${escapeHtml(primaryOfferLabel)}</div>
              <ul style="margin:0;padding-left:18px;font-size:14px;color:#1e293b;line-height:1.65;">
                <li>Verified open ${displayRegionHtml} programs filtered to your business profile</li>
                <li>Exact funding caps, match % rules, and upcoming intake deadlines</li>
                <li>Direct official government application links (zero sales calls or brokerage fees)</li>
              </ul>
            </div>
            <p style="margin:22px 0;">
              <a href="${escapeHtml(primaryUrl)}" style="background:#059669;color:#ffffff;padding:13px 24px;text-decoration:none;border-radius:8px;font-weight:700;display:inline-block;">Unlock ${escapeHtml(primaryOfferLabel)} &rarr;</a>
            </p>
            ${
              !isBuyer
                ? `<p style="font-size:13px;color:#475569;">Prefer ongoing weekly intake monitoring across 120+ programs instead? <a href="${escapeHtml(watchUrl)}" style="color:#0369a1;font-weight:600;">Activate Funding Watch ($29/mo, cancel anytime) &rarr;</a></p>`
                : ''
            }
            <p style="font-size:13px;color:#64748b;">Questions about eligibility before unlocking? Reply directly to this email.</p>
            ${footerHtml}
          </div>
        </div>
      </div>`;
    const text = `Hi ${firstNameText},\n\nEarlier you reviewed your ${displayRegion}${hasSpecificIndustry ? ` (${displayIndustry})` : ''} funding radar${companyText ? ` for ${companyText}` : ''}.\n\nActive ${isUS ? 'federal/state' : 'federal/provincial'} tracks include: ${programHook.programPair} (${programHook.costFocus}).\n\nUnlock ${primaryOfferLabel}: ${primaryUrl}\n${!isBuyer ? `Or activate ongoing weekly alerts ($29/mo): ${watchUrl}\n` : ''}\nQuestions? Reply directly to this email.\n\nAshwani K — Founder, FSI Digital\nUnsubscribe: ${safeUnsubUrl}`;

    return {
      actionType: 'ENGAGED_WATCH_THREAD_FOLLOWUP',
      targetOffer: primaryOfferLabel,
      expectedValueUSD: isBuyer ? 29 : (prefersActionPlan ? 49 : 19),
      subject,
      checkoutUrl: primaryUrl,
      tagType: 'closed-loop-engaged-followup',
      reason: `Founder ${openCountLabel} "${rawOpenedSubject || 'Funding radar'}"`,
      html,
      text,
    };
  }

  // 5. DEFAULT WARM SELF-SERVE FOLLOW-UP (Personalized Funding Brief + Program Hook + One-Time Checkout)
  const wantsRoadmap = Boolean(
    sub?.fundingAmount && !/under-25k/i.test(sub.fundingAmount) && (sub.leadActivity || '').includes('calculatorCompletedAt')
  );
  const profileParams = {
    province: rawRegion ? displayRegion : undefined,
    industry: hasSpecificIndustry ? displayIndustry : undefined,
    company: companyText || undefined,
    utm_source: 'closed_loop_followup',
    utm_medium: 'email',
    source: openedUpgradeEmail
      ? 'closed_loop_blueprint_opener'
      : wantsRoadmap
        ? 'closed_loop_opener'
        : 'closed_loop_opener',
  };

  const targetUrl = openedUpgradeEmail
    ? buildSafeCheckoutUrl('/products/bundle', recipientEmail, profileParams)
    : wantsRoadmap
      ? buildSafeCheckoutUrl('/products/action-plan', recipientEmail, profileParams)
      : buildSafeCheckoutUrl('/products/funding-match-report', recipientEmail, profileParams);
  const offerPrice = openedUpgradeEmail ? 79 : wantsRoadmap ? 49 : 19;
  const offerName = openedUpgradeEmail
    ? 'Complete Funding Blueprint ($79)'
    : wantsRoadmap
      ? 'Funding Strategy & Action Plan ($49)'
      : 'Funding Match Report ($19)';

  const subject = openedUpgradeEmail
    ? `${companyText ? `${companyText}: ` : ''}${displayRegion} grant stacking blueprint & submission checklist`
    : wantsRoadmap
      ? `${companyText ? `${companyText}: ` : ''}${displayRegion} ${hasSpecificIndustry ? `${displayIndustry} ` : ''}funding action plan & filing order`
      : `${companyText ? `${companyText}: ` : ''}${firstNameText !== 'there' ? `${firstNameText}, your ` : 'Your '}${displayRegion} ${hasSpecificIndustry ? `${displayIndustry} ` : ''}grant & credit shortlist`;

  const html = `
    <div style="background:#f8fafc;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;box-shadow:0 4px 12px rgba(15,23,42,0.06);">
        <div style="background:#0f172a;padding:18px 28px;color:#ffffff;">
          <span style="font-size:17px;font-weight:800;letter-spacing:-0.4px;">FSI <span style="color:#10b981;">DIGITAL</span></span>
          <span style="float:right;font-size:11px;font-weight:700;color:#10b981;text-transform:uppercase;letter-spacing:0.8px;padding-top:2px;">Saved ${displayRegionHtml} Shortlist</span>
        </div>
        <div style="padding:28px;font-size:15px;line-height:1.65;">
          <p style="margin-top:0;">Hi ${firstNameHtml},</p>
          <p>I pulled together your saved <strong>${displayRegionHtml}</strong>${hasSpecificIndustry ? ` (<strong>${displayIndustryHtml}</strong>)` : ''} funding profile${companyHtml ? ` for <strong>${companyHtml}</strong>` : ''}${fundingAmountNote ? ` (target estimate: <strong>${escapeHtml(fundingAmountNote)}</strong>)` : ''} so you do not waste hours sorting through closed portals or mismatched programs.</p>
          <p>For your profile right now, the strongest active ${isUS ? 'federal and state' : 'federal and provincial'} funding tracks center on <strong>${escapeHtml(programHook.programPair)}</strong> — specifically covering <strong>${escapeHtml(programHook.costFocus)}</strong>.</p>
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-left:4px solid #059669;border-radius:8px;padding:18px 20px;margin:20px 0;">
            <div style="font-weight:800;font-size:16px;color:#064e3b;margin-bottom:8px;">${escapeHtml(offerName)} — One-Time Access</div>
            <p style="margin:0 0 10px 0;font-size:13.5px;color:#065f46;">Everything pre-loaded from your assessment, ready in your browser &amp; downloadable PDF:</p>
            <ul style="margin:0;padding-left:18px;font-size:14px;color:#1e293b;line-height:1.65;">
              <li><strong>Matched ${displayRegionHtml} shortlist:</strong> open grants, rebates &amp; tax credits filtered to ${hasSpecificIndustry ? displayIndustryHtml : 'your business stage'}</li>
              <li><strong>Exact funding caps, match % &amp; intake timing:</strong> know what requires cost-sharing before you apply</li>
              <li><strong>Direct official agency links:</strong> apply directly on government portals — <strong>no recurring fee</strong>, and 100% credited toward any higher-tier plan</li>
            </ul>
          </div>
          <p style="margin:22px 0;">
            <a href="${escapeHtml(targetUrl)}" style="background:#059669;color:#ffffff;padding:14px 26px;text-decoration:none;border-radius:8px;font-weight:700;display:inline-block;font-size:15px;">Unlock My ${displayRegionHtml} Shortlist ($${offerPrice} One-Time) &rarr;</a>
          </p>
          <p style="font-size:13px;color:#475569;margin-bottom:14px;">
            Direct secure checkout link: <a href="${escapeHtml(targetUrl)}" style="color:#0369a1;word-break:break-all;">${escapeHtml(targetUrl)}</a>
          </p>
          <p style="font-size:13px;color:#64748b;margin-bottom:0;">
            Not sure which program fits first? Hit reply — it goes directly to my inbox.
          </p>
          ${footerHtml}
        </div>
      </div>
    </div>`;
  const text = [
    `Hi ${firstNameText},`,
    '',
    `I pulled together your saved ${displayRegion}${hasSpecificIndustry ? ` (${displayIndustry})` : ''} funding profile${companyText ? ` for ${companyText}` : ''}${fundingAmountNote ? ` (estimated target: ${fundingAmountNote})` : ''}.`,
    '',
    `Key active ${isUS ? 'federal and state' : 'federal and provincial'} tracks for this profile include: ${programHook.programPair} — covering ${programHook.costFocus}.`,
    '',
    `Unlock your ${offerName} (one-time payment, no subscription, 100% upgrade credit, direct official agency links):`,
    targetUrl,
    '',
    'Questions before ordering? Reply directly to this email.',
    '',
    'Ashwani K',
    'Founder, FSI Digital',
    '',
    `Unsubscribe: ${safeUnsubUrl}`,
  ].join('\n');

  return {
    actionType: 'ENGAGED_SELF_SERVE_FOLLOWUP',
    targetOffer: offerName,
    expectedValueUSD: offerPrice,
    subject,
    checkoutUrl: targetUrl,
    tagType: 'closed-loop-engaged-followup',
    reason: `Founder ${openCountLabel} "${openedSubject || 'Recent funding update'}"`,
    html,
    text,
  };
}

function emailOrSelf(email: string): string {
  return email;
}
