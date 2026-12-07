/**
 * P1 Single-Calculator Controlled Experiment (25 Treatment + 25 Matched Control)
 *
 * Treatment pages remove the duplicate top-of-page InlineGrantChecker form and route
 * visitors directly to the pre-filled interactive calculator (#calculator), keeping
 * prefill, email capture, CRM attribution, bottom EligibleCheck, and commercial offers intact.
 * Control pages retain the existing dual-widget layout as the baseline cohort.
 */

export const SINGLE_CALCULATOR_PILOT_TREATMENT_KEYS = [
  // Canada (12)
  'ab/calgary/technology',
  'on/welland/technology',
  'mb/winnipeg/women-entrepreneurs',
  'ns/halifax/women-entrepreneurs',
  'bc/vancouver/minority-owned',
  'on/toronto/healthcare',
  'on/toronto/education',
  'on/ottawa/minority-owned',
  'on/toronto/restaurants-hospitality',
  'on/toronto/agriculture',
  'on/richmond-hill/arts-entertainment',
  'on/thunder-bay/construction',
  // United States (13)
  'ak/anchorage/retail',
  'nc/charlotte/restaurants-hospitality',
  'ca/san-francisco/technology',
  'ca/sunnyvale/technology',
  'ca/fremont/technology',
  'ca/victorville/women-entrepreneurs',
  'wa/seattle/women-entrepreneurs',
  'tx/the-woodlands/healthcare',
  'ca/victorville/non-profits',
  'ca/victorville/agriculture',
  'ny/new-york-city/education',
  'oh/cincinnati/veterans',
  'ky/louisville/logistics',
] as const;

export const SINGLE_CALCULATOR_PILOT_CONTROL_KEYS = [
  // Canada (12)
  'qc/montreal/technology',
  'on/toronto/technology',
  'qc/montreal/women-entrepreneurs',
  'sk/regina/women-entrepreneurs',
  'ab/calgary/minority-owned',
  'qc/montreal/healthcare',
  'on/hamilton/education',
  'on/toronto/minority-owned',
  'bc/kelowna/restaurants-hospitality',
  'bc/new-westminster/agriculture',
  'on/thunder-bay/arts-entertainment',
  'ab/spruce-grove/construction',
  // United States (13)
  'tx/mcallen/retail',
  'ca/victorville/restaurants-hospitality',
  'la/baton-rouge/technology',
  'ca/santa-clara/technology',
  'sc/columbia/technology',
  'ca/los-angeles/women-entrepreneurs',
  'tx/the-woodlands/women-entrepreneurs',
  'tx/houston/healthcare',
  'la/baton-rouge/non-profits',
  'tx/the-woodlands/agriculture',
  'fl/tallahassee/education',
  'tx/pearland/veterans',
  'nj/newark/logistics',
] as const;

const TREATMENT_SET = new Set<string>(SINGLE_CALCULATOR_PILOT_TREATMENT_KEYS);
const CONTROL_SET = new Set<string>(SINGLE_CALCULATOR_PILOT_CONTROL_KEYS);

export type SingleCalculatorPilotCohort = 'treatment' | 'control' | null;

export function buildPilotRouteKey(
  provinceSlug: string,
  citySlug: string,
  industrySlug: string
): string {
  return `${String(provinceSlug || '').trim().toLowerCase()}/${String(citySlug || '')
    .trim()
    .toLowerCase()}/${String(industrySlug || '')
    .trim()
    .toLowerCase()}`;
}

export function getSingleCalculatorPilotCohort(
  provinceSlug: string,
  citySlug: string,
  industrySlug: string
): SingleCalculatorPilotCohort {
  const key = buildPilotRouteKey(provinceSlug, citySlug, industrySlug);
  if (TREATMENT_SET.has(key)) return 'treatment';
  if (CONTROL_SET.has(key)) return 'control';
  return null;
}

export function isSingleCalculatorPilotTreatment(
  provinceSlug: string,
  citySlug: string,
  industrySlug: string
): boolean {
  return getSingleCalculatorPilotCohort(provinceSlug, citySlug, industrySlug) === 'treatment';
}
