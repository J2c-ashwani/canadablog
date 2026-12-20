export const CALCULATOR_EMAIL_VERSION = 'calculator-email-v4-2026-12-16';
export const CALCULATOR_EMAIL_TEXT = 'Yes, email me funding alerts and occasional product offers from FSI Digital Ltd. Optional. Unsubscribe anytime. No calls or partner sharing. 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada · ashwani@fsidigital.ca';

// Never upgrade stale clients that sent a preselected partner-contact flag.
export function calculatorConsent(body: Record<string, unknown>, now: string) {
  const optedIn = body.marketingEmailOptIn === true &&
    body.marketingConsentVersion === CALCULATOR_EMAIL_VERSION;
  return {
    consentToPartnerContact: false,
    isSubscribed: optedIn,
    consentVersion: optedIn ? CALCULATOR_EMAIL_VERSION : '',
    consentText: optedIn ? CALCULATOR_EMAIL_TEXT : '',
    evidence: optedIn ? {
      source: 'grant_calculator_email_checkbox', timestamp: now, method: 'unchecked_by_default',
      version: CALCULATOR_EMAIL_VERSION, text: CALCULATOR_EMAIL_TEXT,
    } : undefined,
  };
}
