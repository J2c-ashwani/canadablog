import type { Metadata } from 'next';
import type { PseoPage } from '@/lib/pseo-data';
import { getAllPrograms } from '@/lib/data/programs';
import { getStateDetailBySlugOrAbbreviation } from '@/lib/data/stateDetails';
import { getPseoProgramEvidence } from '@/lib/pseo-engine/program-evidence';
import { buildCityFundingBrief } from '@/lib/pseo-engine/local-city-context';
import { getLocalIndexingGuide } from '@/lib/pseo-engine/local-indexing-pilot';
import { verifiedDateDefects } from '@/lib/pseo-engine/editorial-dates';

const CANADIAN_REGION_SLUGS = new Set(['on', 'bc', 'ab', 'qc', 'mb', 'sk', 'ns', 'nl', 'nb', 'pe']);
const FUTURE_DATE_CUTOFF_MS = Date.parse('2026-12-07T23:59:59Z');

/** Describe the research offered; never manufacture award amounts or open intake counts. */
export function generatePseoMetadata(page: PseoPage): Metadata {
    const title = `${page.industryName} Grants in ${page.cityName}, ${page.provinceName} (2026)`;
    const path = `/grants/${page.provinceSlug}/${page.citySlug}/${page.industrySlug}`;
    const guide = getLocalIndexingGuide(path);
    const isCanada = CANADIAN_REGION_SLUGS.has(page.provinceSlug.toLowerCase());
    const stateDetail = isCanada ? undefined : getStateDetailBySlugOrAbbreviation(page.provinceSlug);
    const evidence = getPseoProgramEvidence(page, getAllPrograms());
    const brief = buildCityFundingBrief(page, stateDetail);

    const leadPrograms = [
        ...evidence.records.map((r) => r.name),
        ...brief.industryLocalPrograms.map((p) => p.name),
    ].filter((name, idx, arr) => Boolean(name) && arr.indexOf(name) === idx);

    const leadProg = leadPrograms[0];
    const agencyLabel = brief.regionalAgencyName.split('·')[0].trim();
    const rawDescription = guide
        ? guide.answer.split(/(?<=\.)\s/)[0]
        : leadProg
            ? `${page.cityName}, ${page.provinceName} ${page.industryName.toLowerCase()} funding: review ${leadProg} and ${agencyLabel} rules before applying.`
            : `${page.cityName}, ${page.provinceName} ${page.industryName.toLowerCase()} funding via ${agencyLabel}. Compare grants, credits, and loan rules.`;

    const description = rawDescription.length <= 158
        ? rawDescription
        : `${rawDescription.slice(0, 155).replace(/\s+\S*$/, '')}.`;

    const suppressDate = Boolean(guide)
        || verifiedDateDefects.has(path)
        || (page.publishedAt ? Date.parse(page.publishedAt) > FUTURE_DATE_CUTOFF_MS : true);

    return {
        title,
        description,
        alternates: { canonical: `https://www.fsidigital.ca${path}` },
        robots: { index: true, follow: true },
        openGraph: {
            title,
            description,
            type: 'article',
            ...(suppressDate ? {} : { publishedTime: page.publishedAt }),
        },
    };
}

