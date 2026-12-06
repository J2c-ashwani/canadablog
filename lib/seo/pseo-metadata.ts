import type { Metadata } from 'next';
import type { PseoPage } from '@/lib/pseo-data';
import { PSEO_PROJECT_CHECKS } from '@/lib/pseo-engine/program-evidence';

/** Describe the research offered; never manufacture award amounts or open intake counts. */
export function generatePseoMetadata(page: PseoPage): Metadata {
    const title = `${page.industryName} Grants in ${page.cityName}, ${page.provinceName}`;
    const checks = PSEO_PROJECT_CHECKS[page.industrySlug];
    const description = `Research ${page.industryName.toLowerCase()} funding in ${page.cityName}, ${page.provinceName}. ${checks?.project || 'Compare applicant rules, official sources, and project requirements.'}`;
    return {
        title,
        description,
        alternates: { canonical: `https://www.fsidigital.ca/grants/${page.provinceSlug}/${page.citySlug}/${page.industrySlug}` },
        robots: { index: true, follow: true },
        openGraph: { title, description, type: 'article', publishedTime: page.publishedAt },
    };
}
