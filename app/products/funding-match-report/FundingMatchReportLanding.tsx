"use client"

import { useEffect, useState } from "react"
import { SampleReportPreview } from "@/components/products/SampleReportPreview"
import {
  CheckCircle, ArrowRight, Star, Shield, Zap, Clock,
  BarChart3, FileText, TrendingUp, DollarSign, Users, AlertCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { StandaloneCheckout } from "@/components/products/StandaloneCheckout"
import { calculateTrafficQuality } from "@/lib/telemetry/traffic-quality"
import { worksheetReferral } from "@/lib/telemetry/worksheet-referral"

function trackReportLink(eventName: 'report_sample_clicked' | 'report_checkout_clicked' | 'report_sample_to_checkout') {
  try {
    const sessionId = sessionStorage.getItem('fsi_session_id')
    if (!sessionId) return
    const quality = calculateTrafficQuality()
    void fetch('/api/telemetry', {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventName, sessionId, pagePath: window.location.pathname, productId: 'funding-match-report',
        trafficQualityScore: quality.score, trafficQualityClassification: quality.classification,
        ...worksheetReferral(),
      }),
    }).catch(() => {})
  } catch { /* Links must also work with browser storage disabled. */ }
}

export function FundingMatchReportLanding({ trackedProgramsCount }: { trackedProgramsCount?: number } = {}) {
  const countLabel = trackedProgramsCount ? `${trackedProgramsCount}` : "Tracked";
  const [promoBanner, setPromoBanner] = useState<{
    status: 'none' | 'active' | 'expired';
    message?: string;
  }>({ status: 'none' });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const promo = new URLSearchParams(window.location.search).get('promo')?.trim() || '';
    if (!promo) return;
    fetch(`/api/products/promo-status?promo=${encodeURIComponent(promo)}&productId=funding-match-report`, {
      cache: 'no-store',
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.applied && data?.valid) {
          setPromoBanner({
            status: 'active',
            message: `Sunday Funding Special Active: $9 USD today only (Regularly $19 USD · 52.6% Off) — Ends ${data.expiresLabel || 'December 13, 2026 at 11:59 PM Eastern Time'}.`,
          });
        } else if (data?.expired) {
          setPromoBanner({
            status: 'expired',
            message: String(data.reason || 'This $9 Sunday Funding Special has expired. Regular price ($19 USD) applies below.'),
          });
        }
      })
      .catch(() => {});
  }, []);
  return (
    <main className="min-h-screen bg-white">
      {/* ═══════ Hero ═══════ */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_50%)]"></div>
        <div className="max-w-6xl mx-auto px-4 pt-8 pb-12 lg:py-20 relative grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-start">
          {/* LEFT COLUMN: Pitch */}
          <div className="lg:col-span-7 space-y-3 lg:space-y-6 text-left">
            {promoBanner.status === 'active' && (
              <div className="inline-flex items-center gap-2 bg-amber-400/15 border border-amber-300/40 text-amber-200 text-xs sm:text-sm font-semibold rounded-xl px-4 py-2.5">
                <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{promoBanner.message}</span>
              </div>
            )}
            {promoBanner.status === 'expired' && (
              <div className="inline-flex items-center gap-2 bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs sm:text-sm font-semibold rounded-xl px-4 py-2.5">
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
                <span>{promoBanner.message}</span>
              </div>
            )}
            <div className="hidden lg:inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-sm font-medium rounded-full px-4 py-1.5">
              <DollarSign className="w-4 h-4" />
              {trackedProgramsCount ? `${trackedProgramsCount} Tracked Funding Programs Matched` : "Curated Federal & Regional Programs Matched"}
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold leading-tight text-slate-100">
              See Which Funding Programs{' '}
              <span className="text-emerald-400">Your Business Qualifies For</span>
            </h1>

            <p className="hidden lg:block text-base text-slate-300 leading-relaxed max-w-xl font-medium">
              Your personalized Funding Match Report identifies specific government grants, tax credits, and loans
              matched to your industry, location, and business stage — with estimated amounts, application difficulty,
              and recommended next steps.
            </p>

            {/* Trust Row */}
            <div className="hidden lg:flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-400 border-t border-slate-800 pt-4">
              <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-emerald-400" /> Instant Digital Access</span>
              <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-400" /> One-Time Purchase</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald-400" /> No Subscription</span>
            </div>
            
            <p className="lg:hidden text-sm text-slate-300">Compare grants, loans and tax credits for your business. One payment, no subscription.</p>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-semibold">
              <a href="#sample-report" onClick={() => trackReportLink('report_sample_clicked')} className="text-emerald-300 underline underline-offset-4 py-3">
                Free sample · No email
              </a>
              <a href="#report-checkout" onClick={() => trackReportLink('report_checkout_clicked')} className="rounded-lg bg-emerald-400 px-4 py-3 text-slate-950 hover:bg-emerald-300">
                Get report · US $19
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN: Checkout */}
          <div id="report-checkout" className="lg:col-span-5 text-slate-900 scroll-mt-24">
            <StandaloneCheckout
              productId="funding-match-report"
              price={19}
              productName="Funding Match Report"
            />
          </div>
        </div>
      </section>

      {/* ═══════ What's Included ═══════ */}
      <section className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">What&apos;s In Your Report</h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              Everything you need to understand your funding landscape — personalized to your exact business profile.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: BarChart3,
                title: 'Matched Programs',
                desc: 'Specific grants, tax credits, and loans matched to your industry, region, and business stage.',
                color: 'emerald',
              },
              {
                icon: DollarSign,
                title: 'Estimated Funding Ranges',
                desc: 'Dollar-value estimates scaled to your revenue tier so you know what to expect.',
                color: 'blue',
              },
              {
                icon: Star,
                title: 'Priority Ranking',
                desc: 'Programs ranked by match strength — Strong Match, Good Match, or Potential Match.',
                color: 'amber',
              },
              {
                icon: FileText,
                title: 'Application Requirements',
                desc: 'Eligibility criteria, required documents, and step-by-step application instructions.',
                color: 'indigo',
              },
              {
                icon: TrendingUp,
                title: 'Readiness Score',
                desc: 'A 0-100 score showing how ready your business is to apply for matched programs.',
                color: 'violet',
              },
              {
                icon: CheckCircle,
                title: 'Recommended Next Steps',
                desc: 'Clear, actionable steps for each program so you know exactly what to do next.',
                color: 'teal',
              },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
                  item.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' :
                  item.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                  item.color === 'amber' ? 'bg-amber-100 text-amber-600' :
                  item.color === 'indigo' ? 'bg-indigo-100 text-indigo-600' :
                  item.color === 'violet' ? 'bg-violet-100 text-violet-600' :
                  'bg-teal-100 text-teal-600'
                }`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ Sample Preview ═══════ */}
      <section id="sample-report" className="py-16 sm:py-20 scroll-mt-16">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">Preview Your Report</h2>
            <p className="text-slate-500">This example shows the format. Your matches depend on your business profile.</p>
          </div>

          <SampleReportPreview />

          <div className="text-center mt-8">
            <a href="#report-checkout" onClick={() => trackReportLink('report_sample_to_checkout')} className="inline-flex items-center justify-center rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-3">
                <FileText className="w-5 h-5 mr-2" />
                Get my personalized report · US $19 once
            </a>
          </div>
        </div>
      </section>

      {/* ═══════ How It Works ═══════ */}
      <section className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">How It Works</h2>
          </div>

          <div className="grid sm:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Answer 4 Questions', desc: 'Location, industry, revenue, and funding goal.', icon: FileText },
              { step: '2', title: 'We Match Programs', desc: `Analysis against ${trackedProgramsCount ? `${trackedProgramsCount} tracked` : 'curated'} funding programs.` , icon: BarChart3 },
              { step: '3', title: 'Pay $19', desc: 'One-time, no subscription. Secure PayPal checkout.', icon: DollarSign },
              { step: '4', title: 'Get Your Report', desc: 'Delivered instantly. Access anytime via your link.', icon: CheckCircle },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3 font-bold text-lg">
                  {item.step}
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">{item.title}</h3>
                <p className="text-sm text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ Social Proof / Stats ═══════ */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-3xl font-bold text-emerald-600">{countLabel}</p>
              <p className="text-sm text-slate-500 mt-1">Tracked Programs</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-emerald-600">$19</p>
              <p className="text-sm text-slate-500 mt-1">One-Time Price</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-emerald-600">60s</p>
              <p className="text-sm text-slate-500 mt-1">Time to Complete</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-emerald-600">Instant</p>
              <p className="text-sm text-slate-500 mt-1">Report Delivery</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ FAQ ═══════ */}
      <section className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Frequently Asked Questions</h2>

          <div className="space-y-5">
            {[
              {
                q: 'What exactly do I get for $19?',
                a: 'A personalized report listing the specific government grants, tax credits, and loans your business may qualify for — with estimated funding ranges, application requirements, match strength ratings, and recommended next steps.',
              },
              {
                q: 'Is this a subscription?',
                a: 'No. It is a one-time purchase. You pay $19 once and get permanent access to your report via a secure link.',
              },
              {
                q: 'How is this different from free government program listings?',
                a: 'Free listings show every program to everyone. Your report matches programs specifically to your industry, region, revenue tier, and funding goal — and tells you which ones are strongest matches with estimated amounts scaled to your business.',
              },
              {
                q: 'Can I get help applying for programs in my report?',
                a: 'Yes. Continue independently with the $49 Funding Action Plan or the $79 Complete Funding Blueprint for templates, sequencing, and preparation tools. No call or live session is required.',
              },
              {
                q: 'How fast is delivery?',
                a: 'Instant. Your report is generated and displayed immediately after payment. You also receive an email with a permanent access link.',
              },
            ].map((faq) => (
              <div key={faq.q} className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-800 mb-2">{faq.q}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ Bottom CTA ═══════ */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-emerald-600 to-emerald-800 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Find Out What You May Qualify For
          </h2>
          <p className="text-emerald-100 mb-8 max-w-xl mx-auto">
            Answer 4 quick questions. Get your personalized Funding Match Report. Delivered instantly for $19.
          </p>
          <Link href="/calculator">
            <Button size="lg" className="bg-white text-emerald-700 hover:bg-slate-100 text-lg h-14 px-10 shadow-xl font-semibold">
              Start Your Free Assessment <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
          <div className="flex items-center justify-center gap-6 mt-6 text-sm text-emerald-200">
            <span className="flex items-center gap-1.5"><Zap className="w-4 h-4" /> Instant Delivery</span>
            <span className="flex items-center gap-1.5"><Shield className="w-4 h-4" /> One-Time Purchase</span>
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> No Subscription</span>
          </div>
        </div>
      </section>
    </main>
  );
}
