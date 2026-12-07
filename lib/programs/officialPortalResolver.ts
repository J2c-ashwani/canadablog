import type { ProgramDetails } from '@/lib/data/programs';

const REGION_NAME_TO_CODE: Record<string, string> = {
  ontario: 'on',
  'british columbia': 'bc',
  alberta: 'ab',
  quebec: 'qc',
  manitoba: 'mb',
  saskatchewan: 'sk',
  'nova scotia': 'ns',
  'new brunswick': 'nb',
  'newfoundland and labrador': 'nl',
  'prince edward island': 'pe',
  california: 'ca',
  texas: 'tx',
  'new york': 'ny',
  florida: 'fl',
  illinois: 'il',
  ohio: 'oh',
  washington: 'wa',
  massachusetts: 'ma',
  colorado: 'co',
  'north carolina': 'nc',
  michigan: 'mi',
  virginia: 'va',
  georgia: 'ga',
  pennsylvania: 'pa',
  'new jersey': 'nj',
};

const PROGRAM_SPECIFIC_OFFICIAL_URLS: Record<string, string> = {
  'ca-clean-energy': 'https://www.energy.ca.gov/',
  'wa-clean-energy': 'https://www.commerce.wa.gov/growing-the-economy/energy/clean-energy-fund/',
  'wa-tech-innovation': 'https://www.commerce.wa.gov/growing-the-economy/business-loans-and-grants/strategic-reserve-fund/',
};

const OFFICIAL_PORTALS_BY_CODE: Record<string, string> = {
  // Canadian provinces
  on: 'https://www.ontario.ca/page/business-and-economy',
  bc: 'https://www2.gov.bc.ca/gov/content/employment-business/business',
  ab: 'https://www.alberta.ca/business-supports-and-services',
  qc: 'https://www.investquebec.com/quebec/en/financial-products.html',
  mb: 'https://www.gov.mb.ca/business/index.html',
  sk: 'https://innovationsask.ca/',
  ns: 'https://investnovascotia.ca/',
  nb: 'https://onbcanada.ca/',
  nl: 'https://www.gov.nl.ca/iet/',
  pe: 'https://innovationpei.com/',
  // US states
  ca: 'https://business.ca.gov/',
  tx: 'https://gov.texas.gov/business',
  ny: 'https://esd.ny.gov/',
  fl: 'https://floridajobs.org/',
  il: 'https://dceo.illinois.gov/',
  oh: 'https://development.ohio.gov/',
  wa: 'https://www.commerce.wa.gov/',
  ma: 'https://www.mass.gov/orgs/massachusetts-office-of-business-development',
  co: 'https://oedit.colorado.gov/',
  nc: 'https://www.commerce.nc.gov/',
  mi: 'https://www.michiganbusiness.org/',
  va: 'https://www.vedp.org/',
  ga: 'https://www.georgia.org/',
  pa: 'https://dced.pa.gov/',
  nj: 'https://www.njeda.gov/',
};

export function isSyntheticPortalUrl(url?: string | null): boolean {
  return Boolean(url && /gov\.example/i.test(url));
}

export function resolveOfficialProgramUrl(
  program: Partial<Pick<ProgramDetails, 'id' | 'slug' | 'region' | 'country' | 'officialWebsite'>>
): string {
  const raw = program.officialWebsite || '';
  if (raw && !isSyntheticPortalUrl(raw)) {
    return raw;
  }

  const slug = (program.slug || program.id || '').toLowerCase();
  if (slug && PROGRAM_SPECIFIC_OFFICIAL_URLS[slug]) {
    return PROGRAM_SPECIFIC_OFFICIAL_URLS[slug];
  }

  const prefixCode = slug.split('-')[0];
  if (prefixCode && OFFICIAL_PORTALS_BY_CODE[prefixCode]) {
    return OFFICIAL_PORTALS_BY_CODE[prefixCode];
  }

  const regionCode = program.region ? REGION_NAME_TO_CODE[program.region.toLowerCase()] : undefined;
  if (regionCode && OFFICIAL_PORTALS_BY_CODE[regionCode]) {
    return OFFICIAL_PORTALS_BY_CODE[regionCode];
  }

  return program.country === 'Canada'
    ? 'https://innovation.ised-isde.canada.ca/'
    : 'https://www.sba.gov/funding-programs/grants';
}
