'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, AlertTriangle, Layers, ArrowRight, CheckCircle2, BookOpen } from 'lucide-react';
import { getProgramDeepBriefing } from '@/lib/programs/programDeepBriefings';

interface ProgramDeepBriefingProps {
  slug: string;
}

export function ProgramDeepBriefing({ slug }: ProgramDeepBriefingProps) {
  const briefing = getProgramDeepBriefing(slug);
  if (!briefing) return null;

  return (
    <div className="space-y-8 my-8">
      {/* Authoritative Practitioner Verdict */}
      <section className="rounded-2xl border border-slate-200 bg-slate-950 p-6 sm:p-8 text-white shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
          <BookOpen className="w-4 h-4" />
          <span>Practitioner Intelligence Briefing • Reviewed by Ashwani K.</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-white">
          {briefing.title}
        </h2>
        <p className="text-slate-200 text-base leading-7 mb-4">
          {briefing.authorVerdict}
        </p>
        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100 leading-6">
          <strong className="text-amber-300">Reality Check:</strong> {briefing.realityCheck}
        </div>
      </section>

      {/* Active Agencies & Program Mechanics Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-xl font-bold text-slate-900 mb-2">
          Active Agencies, Funding Ceilings &amp; Statutory Gatekeepers
        </h3>
        <p className="text-sm text-slate-600 mb-5">
          Compare each real state, federal-match, and credit-enhancement channel before locking equipment purchases or partnership MOUs.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-slate-50 text-slate-900">
                <th className="p-3 font-semibold">Program / Vehicle</th>
                <th className="p-3 font-semibold">Administrator</th>
                <th className="p-3 font-semibold">Typical Award / Limit</th>
                <th className="p-3 font-semibold">Structure</th>
                <th className="p-3 font-semibold">Primary Gatekeeper</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {briefing.agencies.map((row) => (
                <tr key={row.program} className="hover:bg-slate-50/70">
                  <td className="p-3 font-semibold text-slate-900 align-top">{row.program}</td>
                  <td className="p-3 text-slate-700 align-top">{row.administrator}</td>
                  <td className="p-3 font-medium text-emerald-700 align-top">{row.typicalAward}</td>
                  <td className="p-3 text-slate-700 align-top">{row.mechanism}</td>
                  <td className="p-3 text-slate-600 align-top">{row.gatekeeper}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Deep Strategic Playbook Sections */}
      <section className="space-y-6">
        {briefing.sections.map((section) => (
          <div
            key={section.heading}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
          >
            <h3 className="text-xl font-bold text-slate-900 mb-3">
              {section.heading}
            </h3>
            <p className="text-slate-700 text-base leading-7 mb-5">
              {section.body}
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Execution Checklist
              </p>
              <ul className="space-y-2">
                {section.tacticalNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5 text-sm text-slate-700 leading-6">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>

      {/* Capital Stacking Recipes */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-4">
          <Layers className="w-5 h-5 text-emerald-700" />
          <h3 className="text-xl font-bold text-slate-900">
            Proven Capital Stacking Combinations
          </h3>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {briefing.stacking.map((item) => (
            <div key={item.stage} className="rounded-xl bg-white border border-emerald-200 p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 mb-1.5">
                {item.stage}
              </p>
              <p className="text-sm font-bold text-slate-900 mb-2">
                {item.stackFormula}
              </p>
              <p className="text-xs text-slate-600 leading-5">
                {item.whyItWorks}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Disqualifiers & Compliance Traps */}
      <section className="rounded-2xl border border-red-200 bg-red-50/60 p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-5 h-5 text-red-700" />
          <h3 className="text-xl font-bold text-red-950">
            Disqualification &amp; Audit Triggers to Avoid
          </h3>
        </div>
        <ul className="space-y-2.5 text-sm text-red-950/90 leading-6">
          {briefing.disqualifiers.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="font-bold text-red-700 mt-0.5">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Focused Practitioner FAQs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-slate-700" />
          <h3 className="text-xl font-bold text-slate-900">
            State &amp; Federal Sequencing FAQs
          </h3>
        </div>
        <div className="space-y-4">
          {briefing.faqs.map((faq) => (
            <div key={faq.question} className="border-b border-slate-200 last:border-b-0 pb-4 last:pb-0">
              <h4 className="font-bold text-slate-900 text-base mb-1.5">
                {faq.question}
              </h4>
              <p className="text-sm text-slate-700 leading-6">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Practical Next Step */}
      <section className="rounded-2xl bg-slate-900 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold mb-1">Check Timing &amp; Cost-Share Eligibility</h3>
          <p className="text-sm text-slate-300">
            Map your state, sector, and non-dilutive stacking score in two minutes before ordering equipment or signing MOUs.
          </p>
        </div>
        <Link
          href="/calculator"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-3 text-sm shrink-0 transition-colors"
        >
          Run Funding Calculator
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
