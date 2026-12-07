import React from 'react';
import { Building2, CheckCircle2, Compass, ExternalLink, Layers, MapPin, ShieldCheck } from 'lucide-react';
import type { CityFundingBrief } from '@/lib/pseo-engine/local-city-context';

interface Props {
  cityName: string;
  provinceName: string;
  industryName: string;
  brief: CityFundingBrief;
}

export default function LocalCityFundingBrief({ cityName, provinceName, industryName, brief }: Props) {
  return (
    <section id="landscape" className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800 border border-emerald-200">
              <MapPin className="h-3.5 w-3.5" />
              {brief.marketTierLabel}
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              {cityName} {industryName} Funding Landscape ({provinceName})
            </h2>
          </div>
        </div>

        <p className="text-base sm:text-lg leading-relaxed text-slate-700 mb-6">
          {brief.cityProfileSummary}
        </p>

        <div className="grid gap-4 sm:grid-cols-2 mb-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Regional Delivery Channel</p>
            <h3 className="mt-1 font-bold text-slate-900 text-base">{brief.regionalAgencyName}</h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{brief.regionalAgencyRole}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Primary {brief.regionLabel === 'province' ? 'Provincial' : 'State'} Authority</p>
            <h3 className="mt-1 font-bold text-slate-900 text-base">{brief.primaryAuthorityName}</h3>
            <a
              href={brief.primaryAuthorityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
            >
              Visit official portal <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {brief.cityPrograms.length > 0 && (
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2 flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-emerald-700" />
              Key {cityName} & {provinceName} Tracks to Verify
            </p>
            <div className="flex flex-wrap gap-2">
              {brief.cityPrograms.slice(0, 5).map((prog) => (
                <span key={prog} className="inline-flex items-center rounded-lg bg-white px-3 py-1 text-xs font-semibold text-slate-800 border border-emerald-200/80">
                  {prog}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div id="capital-stacking" className="rounded-2xl border border-blue-200 bg-blue-50/40 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Layers className="h-6 w-6 text-blue-700" />
          Capital Stacking Sequence in {cityName}, {provinceName}
        </h2>
        <ul className="space-y-3">
          {brief.stackingGuidance.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-800">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xs font-bold text-white">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>

      <div id="tax-implications" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-3">
          {provinceName} Tax Treatment & Matching Rules
        </h2>
        <p className="text-slate-700 leading-relaxed">{brief.taxAndMatchingNote}</p>
      </div>

      <div id="disqualifiers" className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-4">
          <ShieldCheck className="h-6 w-6 text-amber-700" />
          Pre-Application Readiness Rules for {industryName}
        </h2>
        <ul className="space-y-2.5">
          {brief.preApplicationRules.map((rule) => (
            <li key={rule} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-amber-700" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>

      {brief.localSupportCenters.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5 text-slate-700" />
            Local & Regional Support Contacts Near {cityName}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {brief.localSupportCenters.map((center) => (
              <a
                key={center.name}
                href={center.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-400 transition-colors"
              >
                <h3 className="font-bold text-slate-900 text-sm">{center.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{center.location}</p>
                <p className="text-xs text-slate-600 mt-2">{center.services.join(' · ')}</p>
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
