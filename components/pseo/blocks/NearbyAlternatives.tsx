import React from 'react';
import Link from 'next/link';
import { ArrowRightLeft } from 'lucide-react';
import { getAllStateDetails } from '@/lib/data/stateDetails';
import { getPseoCitySummaries, getPseoProvinceSummary } from '@/lib/pseo-data';

interface Props {
  currentTier: 'A' | 'B' | 'C';
  stateSlug: string;
  anchorText?: string;
  industrySlug?: string;
  currentCitySlug?: string;
}

const CANADIAN_PROVINCE_SLUGS: Record<string, string> = {
  on: 'ontario',
  bc: 'british-columbia',
  ab: 'alberta',
  qc: 'quebec',
  mb: 'manitoba',
  sk: 'saskatchewan',
  ns: 'nova-scotia',
  nb: 'new-brunswick',
};

const REVERSE_CANADA_PROVINCE_SLUGS: Record<string, string> = {
  ontario: 'on',
  'british-columbia': 'bc',
  alberta: 'ab',
  quebec: 'qc',
  manitoba: 'mb',
  saskatchewan: 'sk',
  'nova-scotia': 'ns',
  'new-brunswick': 'nb',
  'newfoundland-and-labrador': 'nl',
  'prince-edward-island': 'pe',
};

function toSlug(text: string): string {
  return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}

export default function NearbyAlternatives({ currentTier, stateSlug, anchorText, industrySlug, currentCitySlug }: Props) {
  const rawSlug = stateSlug.toLowerCase();
  const allStates = getAllStateDetails();
  const currentState = allStates.find(s => s.abbreviation.toLowerCase() === rawSlug || s.slug === rawSlug);
  const normSlug = REVERSE_CANADA_PROVINCE_SLUGS[rawSlug]
    || currentState?.abbreviation?.toLowerCase()
    || rawSlug;
  const provinceMeta = getPseoProvinceSummary(normSlug);
  const provCities = getPseoCitySummaries(normSlug)
    .filter((c) => c.citySlug !== currentCitySlug)
    .slice(0, 3);

  const canadaProvincePath = CANADIAN_PROVINCE_SLUGS[normSlug];
  if (canadaProvincePath || ['nl', 'pe'].includes(normSlug)) {
    return (
      <div className="bg-sky-50 border border-sky-200 p-6 rounded-xl mb-8">
        <h3 className="text-lg font-bold text-sky-900 flex items-center gap-2 m-0 mb-3">
          <ArrowRightLeft className="w-5 h-5 text-sky-600" />
          Compare Regional {provinceMeta?.provinceName || ''} Funding Hubs
        </h3>
        <div className="space-y-2">
          <Link href={`/grants/${normSlug}`} className="block p-3 bg-white rounded-lg border border-sky-100 hover:border-sky-300 hover:shadow-sm transition-all">
            <span className="font-semibold text-sky-700 text-sm">Full {provinceMeta?.provinceName || anchorText} grant directory &rarr;</span>
          </Link>
          {canadaProvincePath && (
            <Link href={`/canada/${canadaProvincePath}`} className="block p-3 bg-white rounded-lg border border-sky-100 hover:border-sky-300 hover:shadow-sm transition-all">
              <span className="font-semibold text-sky-700 text-sm">{provinceMeta?.provinceName} provincial funding &amp; tax credit guide &rarr;</span>
            </Link>
          )}
          {provCities.map((city) => (
            <Link
              key={city.citySlug}
              href={industrySlug ? `/grants/${normSlug}/${city.citySlug}/${industrySlug}` : `/grants/${normSlug}/${city.citySlug}`}
              className="block p-3 bg-white rounded-lg border border-sky-100 hover:border-sky-300 hover:shadow-sm transition-all"
            >
              <span className="font-semibold text-sky-700 text-sm">Compare {city.cityName}, {normSlug.toUpperCase()} programs &rarr;</span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const tierACities = currentState?.cityGuides
    ?.filter(c => toSlug(c.city) !== currentCitySlug && c.tier === 'A')
    ?.slice(0, 2) || provCities.slice(0, 2).map(c => ({ city: c.cityName, keyIndustries: [] as string[] }));

  return (
    <div className="bg-sky-50 border border-sky-200 p-6 rounded-xl mb-8">
      <h3 className="text-lg font-bold text-sky-900 flex items-center gap-2 m-0 mb-3">
        <ArrowRightLeft className="w-5 h-5 text-sky-600" />
        Explore Nearby {currentState?.name || provinceMeta?.provinceName || ''} Funding Hubs
      </h3>
      {currentTier !== 'A' && (
        <p className="text-sm text-sky-800 mb-4">
          Compare {provinceMeta?.provinceName || ''} state-level hubs and nearby metro corridors where regional agencies concentrate partner resources:
        </p>
      )}
      <div className="space-y-2">
        <Link href={`/grants/${normSlug}`} className="block p-3 bg-white rounded-lg border border-sky-100 hover:border-sky-300 hover:shadow-sm transition-all">
          <span className="font-semibold text-sky-700 text-sm">Full {currentState?.name || provinceMeta?.provinceName || anchorText} directory &rarr;</span>
        </Link>
        {currentState && (
          <Link href={`/usa/${currentState.slug}`} className="block p-3 bg-white rounded-lg border border-sky-100 hover:border-sky-300 hover:shadow-sm transition-all">
            <span className="font-semibold text-sky-700 text-sm">{currentState.name} state grant overview &rarr;</span>
          </Link>
        )}
        {tierACities.map((city, idx) => (
          <Link
            key={idx}
            href={`/grants/${normSlug}/${toSlug(city.city)}${industrySlug ? `/${industrySlug}` : ''}`}
            className="block p-3 bg-white rounded-lg border border-sky-100 hover:border-sky-300 hover:shadow-sm transition-all"
          >
            <span className="font-semibold text-sky-700 text-sm">{city.city} business funding guide &rarr;</span>
            {city.keyIndustries && city.keyIndustries.length > 0 && (
              <span className="block text-xs text-gray-500 mt-0.5">{city.keyIndustries.slice(0, 3).join(', ')}</span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
