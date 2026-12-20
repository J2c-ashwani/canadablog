// A campaign touch is tab-scoped, separate from permanent first-touch data
// and never used for commissions, entitlement or payment verification.
const key = 'fsi_worksheet_referral_v1';
const campaign = 'funding_check_202612';
const valid = (source: string, medium: string) =>
  /^resource_(0[1-9]|1[0-9]|2[0-5])$/.test(source) && ['worksheet', 'referral'].includes(medium);

export function worksheetReferral() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const source = params.get('utm_source') || '';
  const medium = params.get('utm_medium') || '';
  if (valid(source, medium) && params.get('utm_campaign') === campaign) {
    try { sessionStorage.setItem(key, JSON.stringify({source, medium, at: Date.now()})); } catch {}
    return { utmSource: source, utmMedium: medium, utmCampaign: campaign };
  }
  try {
    if (['utm_source','utm_medium','utm_campaign','utmSource','utmMedium','utmCampaign','source','go_action','gclid','fbclid'].some(k => params.has(k)) ||
        (document.referrer && new URL(document.referrer).origin !== window.location.origin)) {
      sessionStorage.removeItem(key);
      return;
    }
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (saved && valid(saved.source, saved.medium) && Number.isFinite(saved.at) &&
        saved.at <= Date.now() && Date.now() - saved.at < 30 * 60 * 1000) {
      return { utmSource: String(saved.source), utmMedium: String(saved.medium), utmCampaign: campaign };
    }
  } catch { /* Attribution must never prevent a purchase. */ }
}
