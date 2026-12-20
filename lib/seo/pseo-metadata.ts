import type { Metadata } from 'next';
import type { PseoPage } from '@/lib/pseo-data';
import { getAllPrograms } from '@/lib/data/programs';
import { getStateDetailBySlugOrAbbreviation } from '@/lib/data/stateDetails';
import { getPseoProgramEvidence } from '@/lib/pseo-engine/program-evidence';
import { buildCityFundingBrief } from '@/lib/pseo-engine/local-city-context';
import { getLocalIndexingGuide } from '@/lib/pseo-engine/local-indexing-pilot';
import { getPhase1DeepGuide } from '@/lib/pseo-engine/phase1-deep-guides';
import { verifiedDateDefects } from '@/lib/pseo-engine/editorial-dates';

const CANADIAN_REGION_SLUGS = new Set(['on', 'bc', 'ab', 'qc', 'mb', 'sk', 'ns', 'nl', 'nb', 'pe']);
const FUTURE_DATE_CUTOFF_MS = Date.parse('2026-12-07T23:59:59Z');

/** Describe the research offered; never manufacture award amounts or open intake counts. */
// Two existing URLs only. Ottawa stays unchanged as a directional comparison.
const searchCopyPilot = new Map([
    ['/grants/mb/winnipeg/women-entrepreneurs', {
        title: 'Grants and Loans for Women Entrepreneurs in Winnipeg',
        description: 'Starting or growing a business in Winnipeg? Compare Manitoba funding options, see what you must repay and check which project costs may qualify.',
    }],
    ['/grants/qc/montreal/women-entrepreneurs', {
        title: 'Business Grants for Women in Montreal: Eligibility and Loans',
        description: 'Compare funding for women entrepreneurs in Montreal. Check Quebec and federal eligibility, distinguish grants from loans and plan your next application.',
    }],
]);

export function generatePseoMetadata(page: PseoPage): Metadata {
    const path = `/grants/${page.provinceSlug}/${page.citySlug}/${page.industrySlug}`;
    const phase1Guide = getPhase1DeepGuide(path);
    const guide = getLocalIndexingGuide(path);
    const pilot = searchCopyPilot.get(path);
    const title = pilot?.title ?? guide?.editorialTitle ?? `${page.industryName} Grants in ${page.cityName}, ${page.provinceName} (2026)`;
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
    const rawDescription = phase1Guide
        ? `${page.cityName}, ${page.provinceName} ${page.industryName.toLowerCase()} funding guide: compare ${phase1Guide.programDeepDives.slice(0, 2).map((p) => p.name).join(' and ')} rules, caps, and traps.`
        : guide
            ? guide.answer.split(/(?<=\.)\s/)[0]
            : leadProg
                ? `${page.cityName}, ${page.provinceName} ${page.industryName.toLowerCase()} funding: review ${leadProg} and ${agencyLabel} rules before applying.`
                : `${page.cityName}, ${page.provinceName} ${page.industryName.toLowerCase()} funding via ${agencyLabel}. Compare grants, credits, and loan rules.`;

    const safeRawDescription = pilot?.description ?? rawDescription.replace(/\$\S*/g, 'funding');
    const description = safeRawDescription.length <= 158
        ? safeRawDescription
        : `${safeRawDescription.slice(0, 155).replace(/\s+\S*$/, '')}.`;

    const suppressDate = Boolean(guide)
        || Boolean(phase1Guide)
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

