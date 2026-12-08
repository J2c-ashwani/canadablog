export const LEAD_MAGNET_PILOT_ROLLOUT_ID = 'lead-magnet-pilot-v1';

/**
 * Controlled 10-page Lead Magnet Recovery Pilot strictly scoped to high-traffic
 * /blog and /guides content pages. Zero overlap with the 50-page single-calculator
 * pSEO pilot under /grants/[province]/[city]/[industry].
 */
export const LEAD_MAGNET_PILOT_TREATMENT_PATHS = [
  '/blog/usda-rural-grants-2026',
  '/blog/technology-startup-grants-2026',
  '/blog/sbir-sttr-complete-guide',
  '/blog/women-entrepreneurship-strategy-canada-government-grants',
  '/guides/canada-digital-ai-funding-guide',
] as const;

export const LEAD_MAGNET_PILOT_CONTROL_PATHS = [
  '/blog/clean-technology-2026',
  '/blog/small-business-financing-2026',
  '/blog/bc-small-business-grants-guide',
  '/blog/veterans-business-grants-2026',
  '/guides/women-entrepreneurship-loan-fund-guide',
] as const;

const TREATMENT_SET = new Set<string>(LEAD_MAGNET_PILOT_TREATMENT_PATHS);
const CONTROL_SET = new Set<string>(LEAD_MAGNET_PILOT_CONTROL_PATHS);

export type LeadMagnetPilotCohort = 'treatment' | 'control' | null;

export function normalizePilotPath(pathname: string): string {
  const clean = String(pathname || '/').split('?')[0].trim().toLowerCase();
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean || '/';
}

export function getLeadMagnetPilotCohort(pathname: string): LeadMagnetPilotCohort {
  const normalized = normalizePilotPath(pathname);
  // Explicitly prevent conflict with the /grants/[province]/[city]/[industry] pilot
  if (normalized.startsWith('/grants/')) return null;
  if (TREATMENT_SET.has(normalized)) return 'treatment';
  if (CONTROL_SET.has(normalized)) return 'control';
  return null;
}
