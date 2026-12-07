import React from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Layers,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { Phase1DeepGuide } from '@/lib/pseo-engine/phase1-deep-guides';

interface Props {
  guide: Phase1DeepGuide;
}

const INSTRUMENT_BADGE_CLASS: Record<string, string> = {
  'Non-Repayable Grant': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Cost-Shared Reimbursement': 'bg-teal-50 text-teal-800 border-teal-200',
  'Tax Credit': 'bg-sky-50 text-sky-800 border-sky-200',
  '0% Repayable Contribution': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Term Loan / Microloan': 'bg-amber-50 text-amber-800 border-amber-200',
  'Loan Guarantee': 'bg-slate-100 text-slate-800 border-slate-300',
  'Training Benefit': 'bg-violet-50 text-violet-800 border-violet-200',
  'Procurement Certification': 'bg-blue-50 text-blue-800 border-blue-200',
  'Utility Rebate': 'bg-lime-50 text-lime-800 border-lime-200',
  'Equity Co-Investment': 'bg-purple-50 text-purple-800 border-purple-200',
};

export default function Phase1AuthoritativeGuide({ guide }: Props) {
  return (
    <div className="space-y-10">
      {/* Authoritative Field Briefing by Ashwani K. */}
      <section
        id="author-verdict"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3.5 py-1 text-xs font-bold text-white">
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
            Practitioner Field Analysis · Ashwani K.
          </div>
          <span className="text-xs font-medium text-slate-500">
            Principal Funding Researcher · Verified 2026 Criteria
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-4">
          {guide.authorNoteHeadline}
        </h2>

        <div className="space-y-4 text-base leading-relaxed text-slate-700">
          {guide.authorNoteParagraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </section>

      {/* Funding Reality Matrix */}
      <section
        id="reality-matrix"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs"
      >
        <div className="mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800 border border-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Grant vs. Loan vs. Cost-Share Separation
          </span>
          <h2 className="mt-2.5 text-2xl font-bold text-slate-900">
            {guide.realityMatrixTitle}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            {guide.realityMatrixIntro}
          </p>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3 px-3">Program &amp; Agency</th>
                <th className="py-3 px-3">Instrument</th>
                <th className="py-3 px-3">Maximum / Cap</th>
                <th className="py-3 px-3">Operational Rule &amp; Fit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {guide.realityRows.map((row) => (
                <tr key={row.program} className="align-top hover:bg-slate-50/70">
                  <td className="py-3.5 px-3">
                    <div className="font-bold text-slate-900">{row.program}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{row.administeringBody}</div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${
                        INSTRUMENT_BADGE_CLASS[row.instrumentType] || 'bg-slate-100 text-slate-800 border-slate-200'
                      }`}
                    >
                      {row.instrumentType}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-slate-800">{row.maxCap}</td>
                  <td className="py-3.5 px-3 text-slate-700 space-y-1">
                    <div>{row.cashOutlayRule}</div>
                    <div className="text-xs font-medium text-emerald-800">{row.localFit}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Deep-Dive Program Breakdowns */}
      <section id="local-options" className="space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {guide.programsSectionTitle}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            {guide.programsSectionIntro}
          </p>
        </div>

        <div className="space-y-5">
          {guide.programDeepDives.map((item) => (
            <article
              key={item.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{item.name}</h3>
                  <p className="text-sm font-medium text-slate-600 mt-0.5">
                    {item.agency} · {item.instrument}
                  </p>
                </div>
                <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-900">
                  {item.fundingCap}
                </span>
              </div>

              <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-700">
                <p>
                  <strong className="text-slate-900">How funding works in practice: </strong>
                  {item.howItActuallyWorks}
                </p>
                <p>
                  <strong className="text-slate-900">Why this city angle matters: </strong>
                  {item.citySpecificAngle}
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-sm text-amber-950">
                <span className="font-bold">Avoid this trap: </span>
                {item.watchOutTrap}
              </div>

              <div>
                <a
                  href={item.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  {item.linkLabel}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Capital Stacking Order */}
      <section
        id="capital-stacking"
        className="rounded-2xl border border-blue-200 bg-blue-50/40 p-6 sm:p-8"
      >
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-2">
          <Layers className="h-6 w-6 text-blue-700 shrink-0" />
          {guide.stackingTitle}
        </h2>
        <p className="text-sm sm:text-base text-slate-700 mb-6">{guide.stackingIntro}</p>

        <div className="space-y-4">
          {guide.stackingSteps.map((step) => (
            <div
              key={step.stepNumber}
              className="rounded-xl border border-blue-100 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xs font-bold text-white">
                  {step.stepNumber}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {step.stageName}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{step.action}</p>
                  <p className="text-xs sm:text-sm text-slate-600">
                    <strong className="text-slate-800">Why sequence here:</strong>{' '}
                    {step.whySequenceHere}
                  </p>
                  <p className="text-xs font-semibold text-emerald-800 pt-0.5">
                    Target Outcome: {step.expectedOutcome}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Disqualification & Audit Traps */}
      <section
        id="disqualifiers"
        className="rounded-2xl border border-rose-200 bg-rose-50/35 p-6 sm:p-8"
      >
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-5">
          <AlertTriangle className="h-6 w-6 text-rose-600 shrink-0" />
          {guide.trapsTitle}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {guide.disqualificationTraps.map((trap) => (
            <div
              key={trap.title}
              className="rounded-xl border border-rose-200/80 bg-white p-4 space-y-1.5"
            >
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">{trap.title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{trap.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pre-Submission Document Checklist */}
      <section
        id="checklist"
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs"
      >
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="h-6 w-6 text-emerald-700 shrink-0" />
            {guide.checklistTitle}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">{guide.checklistIntro}</p>
        </div>

        <div className="space-y-3">
          {guide.documentChecklist.map((item) => (
            <div
              key={item.document}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3"
            >
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">{item.document}</h3>
                <p className="text-sm text-slate-700">{item.whyReviewersCheckIt}</p>
                <p className="text-xs font-medium text-slate-500">
                  Where to prepare: {item.whereToPrepare}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Local Offices & Agencies */}
      <section id="local-offices" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-5">
          <Building2 className="h-6 w-6 text-slate-800 shrink-0" />
          {guide.localOfficesTitle}
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {guide.localOffices.map((office) => (
            <div
              key={office.name}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                  {office.name}
                </h3>
                <p className="text-xs text-slate-600 flex items-start gap-1">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{office.districtNote}</span>
                </p>
                <ul className="space-y-1 pt-1">
                  {office.services.map((svc) => (
                    <li key={svc} className="text-xs text-slate-700 flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{svc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={office.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline pt-1"
              >
                Visit official resource
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Ashwani K. Closing Verdict */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:p-7">
        <h2 className="text-xl font-bold text-emerald-950 mb-2">{guide.closingHeadline}</h2>
        <p className="text-sm sm:text-base leading-relaxed text-emerald-950/90">
          {guide.closingVerdict}
        </p>
      </section>
    </div>
  );
}
