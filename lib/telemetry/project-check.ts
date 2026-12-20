const pages = {
  '/grants/ca/san-francisco/women-entrepreneurs': 'sf',
  '/grants/mo/kansas-city/restaurants-hospitality': 'kc',
  '/grants/oh/columbus/education': 'columbus',
  '/blog/canada-aerospace-defence-innovation-grants': 'aerospace',
  '/download/irap-application-kit': 'irap',
} as const;

export type ProjectKey = typeof pages[keyof typeof pages];
export function projectKey(path: string): ProjectKey | undefined {
  return Object.hasOwn(pages, path) ? pages[path as keyof typeof pages] : undefined;
}

export function projectTags(params: URLSearchParams) {
  const utmSource = params.get('utm_source') || '';
  const utmCampaign = params.get('utm_campaign') || '';
  if (!/^(linkedin|facebook|project_check)$/.test(utmSource) ||
      !/^project_check_(sf|kc|columbus|aerospace|irap)$/.test(utmCampaign)) return;
  return {utmSource, utmMedium: utmSource === 'project_check' ? 'onsite' : 'organic_social', utmCampaign};
}
