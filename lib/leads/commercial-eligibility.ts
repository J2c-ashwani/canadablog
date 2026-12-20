type CommercialContact = {
  email?: string;
  name?: string;
  leadActivity?: string;
};

export function parseCommercialActivity(value?: string): Record<string, any> {
  try {
    return JSON.parse(value && value !== 'N/A' ? value : '{}');
  } catch {
    return {};
  }
}

export function isTestOrInternalContact(contact: CommercialContact) {
  const identity = `${contact.email || ''} ${contact.name || ''}`.toLowerCase().trim();
  return identity.includes('@example.com')
    || identity.includes('@test.com')
    || identity.includes('@fsidigital.ca')
    || identity.includes('test lead')
    || identity.includes('audit test')
    || identity.includes('alert-nurture-test')
    || identity.includes('sukashwanikumar')
    || identity.includes('jhasalcreativepeople@gmail.com')
    || identity.includes('jhasalcreativepeople')
    || identity.includes('ashwani kumar')
    || identity.includes('sona2015harsh@gmail.com')
    || identity.includes('sona2015harsh')
    || identity.includes('artit@egoblockchain.com')
    || identity.includes('@egoblockchain.com');
}

/** Keep automated commercial contact to one provider-accepted message per 48h. */
export function hasRecentCommercialProviderAcceptance(
  contact: CommercialContact,
  withinHours = 48,
) {
  const activity = parseCommercialActivity(contact.leadActivity);
  const pairs: Array<[unknown, unknown]> = [
    [activity.lastNewsletterAcceptedAt, activity.lastNewsletterProviderMessageId],
    [activity.b2bOutreachAcceptedAt, activity.b2bOutreachProviderMessageId],
    [activity.cartRecoveryEmail1AcceptedAt, activity.cartRecoveryEmail1ProviderMessageId],
    [activity.cartRecoveryEmail2AcceptedAt, activity.cartRecoveryEmail2ProviderMessageId],
    [activity.cartRecoveryEmail3AcceptedAt, activity.cartRecoveryEmail3ProviderMessageId],
    [activity.calcRecoveryEmail1AcceptedAt, activity.calcRecoveryEmail1ProviderMessageId],
    [activity.calcRecoveryEmail2AcceptedAt, activity.calcRecoveryEmail2ProviderMessageId],
    [activity.calcRecoveryEmail3AcceptedAt, activity.calcRecoveryEmail3ProviderMessageId],
    [activity.revenueSprintAcceptedAt, activity.revenueSprintProviderMessageId],
    [activity.engagedResultFollowupAt, activity.engagedResultFollowupProviderMessageId],
    [activity.hunterOutreachSentAt, activity.hunterOutreachProviderMessageId || activity.hunterActionId],
    [activity.fundingWatchInviteSentAt, activity.fundingWatchProviderMessageId],
    [activity.upgradeOutreachSentAt, activity.upgradeOutreachProviderMessageId],
    [activity.touch1SentAt, activity.touch1ProviderId],
    [activity.touch2SentAt, activity.touch2ProviderId],
    [activity.touch3SentAt, activity.touch3ProviderId],
  ];
  const cutoff = Date.now() - withinHours * 60 * 60 * 1000;
  return pairs.some(([acceptedAt, providerMessageId]) => {
    if (!providerMessageId || !acceptedAt) return false;
    const timestamp = new Date(String(acceptedAt)).getTime();
    return Number.isFinite(timestamp) && timestamp >= cutoff;
  });
}

/** Returns the newest recorded outreach timestamp (in epoch ms) across commercial sequences. */
export function getLatestCommercialTouchMs(contact: CommercialContact): number {
  const activity = parseCommercialActivity(contact.leadActivity);
  const candidates = [
    activity.lastContactedAt,
    activity.engagedResultFollowupAt,
    ...(Array.isArray(activity.engagedResultFollowupHistory) ? activity.engagedResultFollowupHistory : []),
    activity.hunterOutreachSentAt,
    activity.fundingWatchInviteSentAt,
    activity.upgradeOutreachSentAt,
    activity.lastNewsletterAcceptedAt,
    activity.b2bOutreachAcceptedAt,
    activity.revenueSprintAcceptedAt,
    activity.touch1SentAt,
    activity.touch2SentAt,
    activity.touch3SentAt,
    activity.cartRecoveryEmail1AcceptedAt,
    activity.cartRecoveryEmail2AcceptedAt,
    activity.cartRecoveryEmail3AcceptedAt,
    activity.calcRecoveryEmail1AcceptedAt,
    activity.calcRecoveryEmail2AcceptedAt,
    activity.calcRecoveryEmail3AcceptedAt,
  ];
  let maxMs = 0;
  for (const raw of candidates) {
    if (!raw) continue;
    const ms = new Date(String(raw)).getTime();
    if (Number.isFinite(ms) && ms > maxMs) maxMs = ms;
  }
  return maxMs;
}
