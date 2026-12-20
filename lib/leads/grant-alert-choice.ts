import { projectKey, projectTags } from '../telemetry/project-check';

export const ALERT_VERSION = 'grant-alerts-email-v1-2026-12-18';
export const ALERT_TEXT = 'Email me funding alerts and occasional product offers from FSI Digital Ltd. Unsubscribe anytime. No calls or partner sharing. 100 King Street West, Suite 5600, Toronto, ON M5X 1C9, Canada · ashwani@fsidigital.ca';
export type AlertSurface = 'footer' | 'blog' | 'popup' | 'project';

export function alertChoice(body: Record<string, unknown>, timestamp: string) {
  const surface = body.alertSurface;
  if (body.marketingEmailOptIn !== true || body.marketingConsentVersion !== ALERT_VERSION ||
      !(surface === 'footer' || surface === 'blog' || surface === 'popup' || surface === 'project')) return null;
  const raw = String(body.pagePath || '').split(/[?#]/)[0];
  const pagePath = /^\/[a-z0-9/-]{0,160}$/i.test(raw) && !/token|unsubscribe|admin|dashboard|checkout-return|report\//i.test(raw) ? raw : '/';
  const key = projectKey(pagePath);
  if (surface === 'project' && !key) return null;
  const tags = key && surface === 'project' ? projectTags(new URLSearchParams({
    utm_source: String(body.projectSource || 'project_check'), utm_campaign: 'project_check_' + key,
  })) : null;
  const evidence = {timestamp, source: surface, pagePath, method:'unchecked_by_default', version: ALERT_VERSION, text: ALERT_TEXT};
  return {
    timestamp, source: 'Newsletter Subscription', pagePath,
    isSubscribed: true, consentToPartnerContact: false,
    consentText: ALERT_TEXT, consentVersion: ALERT_VERSION,
    leadActivity: JSON.stringify({marketingEmailConsent:evidence}),
    ...(tags || {utmSource:'grant_alerts_'+surface,utmMedium:'onsite',utmCampaign:'grant_alerts_v1'}),
  };
}
