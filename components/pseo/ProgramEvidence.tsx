import React from 'react';
import type { PseoPage } from '@/lib/pseo-data';
import type { ProgramDetails } from '@/lib/data/programs';
import { PSEO_PROJECT_CHECKS } from '@/lib/pseo-engine/program-evidence';

export default function ProgramEvidence({ page, records, audienceNeedsSector }: {
  page: PseoPage; records: ProgramDetails[]; audienceNeedsSector: boolean;
}) {
  const checks = PSEO_PROJECT_CHECKS[page.industrySlug];
  return <section id="program-evidence" className="max-w-5xl mx-auto px-4 py-10">
    <h2 className="text-2xl font-bold text-slate-900">Build a funding shortlist for {page.industryName.toLowerCase()} in {page.cityName}</h2>
    <p className="mt-3 text-slate-700">Start with a project located in {page.cityName}, {page.provinceName}, then check the applicant and expense rules. A federal or regional listing is not a city-specific award or confirmation that your business qualifies.</p>
    {checks && <div className="grid gap-4 md:grid-cols-3 my-6">
      {[['Define the project', checks.project], ['Prepare the evidence', checks.documents], ['Ask before applying', checks.question]].map(([title, text]) =>
        <div key={title} className="rounded-xl border border-slate-200 p-5"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm text-slate-700">{text}</p></div>)}
    </div>}
    {audienceNeedsSector && <p className="my-4 rounded-lg bg-amber-50 p-4 text-slate-800">Ownership or veteran status does not identify an industry. Use the sector links below to investigate project-based programs; do not assume technology grants apply to every business in this group.</p>}
    {audienceNeedsSector && <nav aria-label="Research by business sector" className="flex flex-wrap gap-4 mb-5">
      {['retail', 'manufacturing', 'technology', 'restaurants-hospitality', 'construction'].map(sector => <a key={sector} className="underline text-emerald-800" href={`/grants/${page.provinceSlug}/${page.citySlug}/${sector}`}>{sector.replaceAll('-', ' ')}</a>)}
    </nav>}
    {records.length === 0 ? <p className="mt-4 text-slate-700">Our structured directory has no sector-specific shortlist for this location and category yet. The regional resources on this page are starting points for research—not evidence of zero available funding.</p> : <>
      <p className="my-4 text-sm text-slate-600">These are directory records, not live agency availability checks. Paused and closed records remain visible for context. Consult each official source before preparing an application.</p>
      <div className="space-y-4">{records.map(program => <article key={program.id} className="rounded-xl border border-slate-200 p-5">
        <h3 className="font-bold text-slate-900">{program.name}</h3>
        <p className="mt-1 text-sm text-slate-700">{program.agency} · {program.region} · {program.fundingType}</p>
        <p className="mt-2 text-sm font-semibold">Directory status: {program.status}{program.lastReviewed ? ` · Record reviewed ${program.lastReviewed}` : ' · No review date recorded'}</p>
        <h4 className="mt-4 font-semibold text-sm">Screening notes to check against the official rules</h4>
        <ul className="list-disc pl-5 mt-2 text-sm text-slate-700">{program.eligibility.slice(0,3).map(item => <li key={item}>{item}</li>)}</ul>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <a href={program.officialWebsite} className="underline text-emerald-800" rel="noopener noreferrer" target="_blank">Official program rules and intake</a>
          <a href={`/programs/${program.slug}`} className="underline text-emerald-800">FSI program guide</a>
        </div>
      </article>)}</div>
    </>}
    <p className="mt-5 text-sm text-slate-600">Before combining support, list every source against the same project costs and ask each program owner about assistance limits. Do not add funding percentages together or assume all grants, loans, and tax credits can be combined.</p>
  </section>;
}
