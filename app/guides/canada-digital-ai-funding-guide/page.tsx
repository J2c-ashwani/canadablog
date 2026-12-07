import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ExternalLink, CheckCircle, Clock, FileText, Users, MessageCircle, Target, DollarSign, AlertTriangle, Download, Brain, Code, Database, Sparkles, HelpCircle, ArrowRight, Laptop } from "lucide-react"
import Link from "next/link"
import type { Metadata } from "next"

import ShortAnswerBox from '@/components/blog/ShortAnswerBox';
import EEATBadge from '@/components/blog/EEATBadge';
import EligibleCheck from '@/components/blog/EligibleCheck';
import StickyTOC from '@/components/blog/StickyTOC';
import InlineCTA from '@/components/blog/InlineCTA';
import AutoLink from '@/components/seo/AutoLink';
import AdSlot from '@/components/blog/AdSlot';

export const metadata: Metadata = {
  title: "AI Startup Grants Canada – Funding & R&D Strategy Guide",
  description: "Explore top AI and technology funding programs in Canada including Scale AI, NRC-IRAP, SR&ED, CSBFP, and BDC LIFT. Check eligibility and application steps.",
  keywords: "AI funding Canada, Scale AI grants, NRC IRAP AI, machine learning grants Canada, artificial intelligence funding, CSBFP software financing, BDC LIFT, CDAP closed alternatives, digital transformation financing Canada",
  alternates: {
    canonical: "https://www.fsidigital.ca/guides/canada-digital-ai-funding-guide",
  },
  openGraph: {
    title: "AI Funding Canada | Scale AI, IRAP & Active Alternatives to CDAP",
    description: "Step-by-step guide to securing Scale AI grants, NRC-IRAP funding, SR&ED credits, and CSBFP/BDC digital financing.",
    url: "https://www.fsidigital.ca/guides/canada-digital-ai-funding-guide",
    images: ["/og-image.png"],
  },
}

export default function CanadaDigitalAIFundingGuide() {
  return (
    <>
      <Header />
      <div className="container mx-auto px-4 py-4">
        <AdSlot adSlot={process.env.NEXT_PUBLIC_ADSENSE_HEADER_AD!} adFormat="horizontal" className="mb-6" style={{ minHeight: '90px' }} />
      </div>
      <div className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-indigo-800 to-purple-900 text-white py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10"></div>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="mb-6 bg-indigo-500/20 text-indigo-100 border-indigo-400/30 backdrop-blur-sm">
                🤖 AI & Digital Adoption
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance tracking-tight">
                Canada AI Grants Guide
              </h1>
              
              <div className="text-left mb-6 max-w-4xl mx-auto shadow-sm mt-6 relative z-20">
                 <ShortAnswerBox content="Canada Digital & AI Funding Guide — Funding opportunities for digital transformation and AI development projects." />
              </div>
              <div className="flex justify-center mb-8 relative z-20">
                 <div className="inline-block text-left bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-xl overflow-hidden">
                    <EEATBadge authorName="Ashwani K." authorImage="/author-ashwani.jpg" date="2026-02-25" />
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-900/50" asChild>
                  <Link href="#programs">
                    View Programs
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-indigo-800/50 border-indigo-400/30 text-indigo-100 hover:bg-indigo-800/80 backdrop-blur-sm" asChild>
                  <Link href="/guides/canada-digital-ai-funding-guide">
                    AI Strategy
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
        <div className="container mx-auto px-4 max-w-4xl my-8"><EligibleCheck /></div>

        <StickyTOC links={[
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ]} />


        {/* QUERY HOOK: Common Questions */}
        <div className="bg-white border-b border-indigo-100 sticky top-0 z-20 shadow-sm/80 backdrop-blur-md bg-white/90">
          <div className="container mx-auto px-4 py-3">
            <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between text-sm text-indigo-900 gap-4">
              <span className="font-semibold text-indigo-900 flex items-center shrink-0">
                <Brain className="w-4 h-4 mr-2 text-indigo-600" />
                Innovation Track:
              </span>
              <div className="flex gap-6 overflow-x-auto no-scrollbar whitespace-nowrap mask-linear-fade">
                <Link href="#programs" className="hover:text-indigo-700 transition-colors flex items-center gap-1"><Target className="w-3 h-3" /> Top Grants</Link>
                <Link href="#scale-ai" className="hover:text-indigo-700 transition-colors flex items-center gap-1"><Database className="w-3 h-3" /> Scale AI</Link>
                <Link href="#cdap" className="hover:text-indigo-700 transition-colors flex items-center gap-1"><Laptop className="w-3 h-3" /> Digital Financing (Post-CDAP)</Link>
                <Link href="#process" className="hover:text-indigo-700 transition-colors flex items-center gap-1"><Clock className="w-3 h-3" /> Timeline</Link>
                <Link href="#faq" className="hover:text-indigo-700 transition-colors flex items-center gap-1"><HelpCircle className="w-3 h-3" /> FAQs</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Reference Stats */}
        <section className="py-12 bg-white border-b border-indigo-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="grid md:grid-cols-4 gap-8 text-center divide-x divide-indigo-50">
                <div className="p-4">
                  <div className="text-3xl font-bold text-indigo-600 mb-2">$5M+</div>
                  <div className="text-indigo-800 text-sm font-medium uppercase tracking-wide">Scale AI Max</div>
                </div>
                <div className="p-4">
                  <div className="text-3xl font-bold text-purple-600 mb-2">$150K</div>
                  <div className="text-indigo-800 text-sm font-medium uppercase tracking-wide">CSBFP Intangibles (Post-CDAP)</div>
                </div>
                <div className="p-4">
                  <div className="text-3xl font-bold text-blue-600 mb-2">50%</div>
                  <div className="text-indigo-800 text-sm font-medium uppercase tracking-wide">Cost Reimbursement</div>
                </div>
                <div className="p-4">
                  <div className="text-3xl font-bold text-violet-700 mb-2">25+</div>
                  <div className="text-indigo-800 text-sm font-medium uppercase tracking-wide">AI Streams</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Programs Section */}
        <section id="programs" className="py-20 bg-indigo-50/50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">Top AI & Digital Funding Streams</h2>

              <div className="space-y-8">
                {/* Scale AI */}
                <Card id="scale-ai" className="border-l-4 border-l-indigo-600 shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Brain className="w-8 h-8 text-indigo-600" />
                        <CardTitle className="text-xl">Scale AI Supercluster</CardTitle>
                      </div>
                      <Badge variant="outline" className="border-indigo-300 text-indigo-700">Supply Chain AI</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 mb-4">
                      Canada's dedicated AI Supercluster. Funds collaborative projects that apply AI to <strong>supply chains, logistics, and operations</strong>.
                    </p>
                    <div className="grid md:grid-cols-2 gap-4 bg-white border border-indigo-100 p-4 rounded-lg text-sm">
                      <div>
                        <strong className="block text-indigo-900 mb-2">The Offer:</strong>
                        <ul className="list-disc list-inside text-slate-600 space-y-1">
                          <li>Reimburse up to 50% eligible costs</li>
                          <li>Projects must be collaborative (multiple partners)</li>
                          <li>Focus on commercialization & scale</li>
                        </ul>
                      </div>
                      <div>
                        <strong className="block text-indigo-900 mb-2">Requirements:</strong>
                        <ul className="list-disc list-inside text-slate-600 space-y-1">
                          <li>Adopter + Solution Provider partnership</li>
                          <li>Incremental IP generated</li>
                          <li>Data sharing component</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Digital Financing (Post-CDAP Alternatives) */}
                <Card id="cdap" className="border-l-4 border-l-purple-600 shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-3">
                        <Laptop className="w-8 h-8 text-purple-600 shrink-0" />
                        <CardTitle className="text-xl">Digital Transformation Financing (CDAP Closed)</CardTitle>
                      </div>
                      <Badge variant="outline" className="border-amber-300 text-amber-800 bg-amber-50">CDAP Closed — Active Alternatives</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 mb-4">
                      <strong>Program Status Update:</strong> Both federal <strong>Canada Digital Adoption Program (CDAP)</strong> grant streams (Boost Your Business Technology &amp; Grow Your Business Online) are <strong>closed to new applications</strong>. Canadian SMEs adopting commercial AI tools, cloud ERP, or software systems now utilize <strong>CSBFP intangible financing</strong>, <strong>BDC Technology / LIFT Financing</strong>, and provincial workforce training grants.
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge className="bg-purple-100 text-purple-800">CSBFP: Up to $150K Software &amp; Intangibles</Badge>
                      <Badge className="bg-purple-100 text-purple-800">BDC LIFT &amp; Tech Term Loans</Badge>
                      <Badge className="bg-slate-100 text-slate-700">CDAP: Closed to New Applicants</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* IRAP */}
                <Card className="border-l-4 border-l-green-600 shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Code className="w-8 h-8 text-green-600" />
                        <CardTitle className="text-xl">NRC IRAP (AI R&D)</CardTitle>
                      </div>
                      <Badge variant="outline" className="border-green-300 text-green-700">Technical Risk</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 mb-4">
                      For solving technical hurdles in AI development (e.g., training a new novel model structure).
                    </p>
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100 text-xs text-green-800">
                      <strong>Key Difference:</strong> Unlike Scale AI (which funds deployment), IRAP funds the <em>development</em> of the technology itself.
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Application Timeline */}
        <section id="process" className="py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              
        <div className="container mx-auto px-4 max-w-4xl my-12"><InlineCTA {...{
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }} /></div>
<h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">AI Project Lifecycle</h2>

              <div className="relative border-l-2 border-slate-200 pl-8 space-y-12 ml-4 md:ml-0">

                {/* Step 1 */}
                <div className="relative">
                  <div className="absolute -left-[41px] bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">1</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Data Readiness Assessment</h3>
                  <p className="text-slate-600 text-sm mb-4">
                    Before applying for funding, you must prove you have the data. "We will collect data later" is a red flag. You need a data governance plan and sample datasets.
                  </p>
                  <div className="bg-indigo-50 p-4 rounded border border-indigo-200">
                    <span className="text-xs font-mono text-indigo-600 bg-indigo-100 px-2 py-1 rounded">TIP</span>
                    <span className="text-sm text-indigo-800 ml-2">For Scale AI, you need to show how multiple partners contribute/share data.</span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="relative">
                  <div className="absolute -left-[41px] bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">2</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Partner MOU</h3>
                  <p className="text-slate-600 text-sm mb-4">
                    For superclusters, sign a Memorandum of Understanding (MOU) with your consortium partners (e.g., the factory implementing your AI).
                  </p>
                </div>

                {/* Step 3 */}
                <div className="relative">
                  <div className="absolute -left-[41px] bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">3</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Project Submission</h3>
                  <p className="text-slate-600 text-sm mb-4">
                    Submit detailed technical architecture (Model types, infrastructure) and ROI calculations.
                  </p>
                </div>

                {/* Step 4 */}
                <div className="relative">
                  <div className="absolute -left-[41px] bg-green-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">4</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Model Training & Deployment</h3>
                  <p className="text-slate-600 text-sm">
                    Funding is released against milestones (e.g., "Model Training Complete", "Pilot Deployment", "Final Rollout").
                  </p>
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* Success Strategies */}
        <section className="py-16 bg-indigo-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">AI Winning Strategies</h2>
              <div className="grid md:grid-cols-2 gap-8">

                <Card className="bg-white">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Users className="w-6 h-6 text-indigo-600" />
                      <CardTitle className="text-lg">The "Adopter" Lead</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600">
                      Don't lead with the tech company. Lead with the <strong>industrial adopter</strong> (the customer). Funding agencies want to see demand pull, not technology push.
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-6 h-6 text-purple-600" />
                      <CardTitle className="text-lg">IP Strategy</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600">
                      Be clear on who owns the model vs who owns the weights vs who owns the data. Ambiguous IP agreements kill consortium deals.
                    </p>
                  </CardContent>
                </Card>

              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        
        <div className="container mx-auto px-4 py-8">
          <AdSlot adSlot={process.env.NEXT_PUBLIC_ADSENSE_IN_CONTENT_RECTANGLE!} adFormat="rectangle" style={{ minHeight: 250 }} />
        </div>
        <section id="faq" className="py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-left">
              <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center">
                <HelpCircle className="w-6 h-6 text-indigo-600 mr-2" />
                AI Funding FAQs
              </h2>
              <div className="divide-y divide-indigo-100">
                <div className="py-4">
                  <h3 className="font-bold text-slate-900 mb-2">Can I hire foreign AI talent?</h3>
                  <p className="text-slate-600 text-sm">Generally, federal grants (IRAP, Scale AI) require the employees to be on Canadian payroll and often physically present in Canada.</p>
                </div>
                <div className="py-4">
                  <h3 className="font-bold text-slate-900 mb-2">Does CDAP still pay for AI software or Copilot fees?</h3>
                  <p className="text-slate-600 text-sm">No — both federal <a href="https://ised-isde.canada.ca/site/canada-digital-adoption-program/en" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">CDAP</a> grant streams are closed to new applicants. Commercial software licenses, cloud setups, and ERP deployments can instead be financed through CSBFP (up to $150,000 for intangible assets and working capital) or BDC Technology Financing.</p>
                </div>
                <div className="py-4">
                  <h3 className="font-bold text-slate-900 mb-2">What about SR&ED for AI?</h3>
                  <p className="text-slate-600 text-sm">AI SR&ED is tricky. You must prove "technological uncertainty." Using standard libraries (PyTorch) isn't enough; you need to be improving the architecture or applying it in a novel, unproven way.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Common Questions Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-900 mb-8">Common Questions About AI Funding</h2>

              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">1. Is the CDAP grant or 0% loan still available?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    No. Both streams of the <a href="https://ised-isde.canada.ca/site/canada-digital-adoption-program/en" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">Canada Digital Adoption Program (CDAP)</a> — Boost Your Business Technology (closed Feb 19, 2024) and Grow Your Business Online — are permanently closed to new applications. SMEs seeking digital implementation capital can use the <strong>Canada Small Business Financing Program (CSBFP)</strong> (up to $150,000 for software/intangibles) or <strong>BDC Technology Financing</strong>.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">2. Can I use ChatGPT for my project?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Simply using ChatGPT prompts is not considered &ldquo;R&amp;D&rdquo; for IRAP or SR&amp;ED. Because federal CDAP grants are closed, building a standard wrapper or API integration generally requires commercial financing (CSBFP or BDC LIFT), whereas solving genuine technical uncertainty qualifies for <strong>IRAP</strong> or <strong>SR&amp;ED</strong>.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">3. What is the minimum project size?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    For Scale AI collaborative projects, consortia typically involve projects of $1M+ to justify multi-partner administration. For smaller AI R&amp;D teams, <strong>NRC-IRAP</strong> supports projects starting from tens of thousands of dollars, and <strong>BDC / CSBFP</strong> cover commercial software rollouts without consortium minimums.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">4. Do I need to be profitable?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Not necessarily for R&amp;D grants, though financial runway matters. Lenders (under CSBFP or BDC) evaluate creditworthiness and cash-flow capacity, whereas pre-profit startups with strong technical merit and runway regularly qualify for NRC-IRAP and SR&amp;ED.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">5. Can I use funds for hardware?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    <strong>CSBFP loans</strong> and <strong>BDC Equipment Financing</strong> cover hardware, servers, and commercial software rollouts, whereas NRC-IRAP generally funds internal technical labour and sub-contractors rather than capital equipment.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">6. How long does the approval take?</h3>
                  <p className="text-slate-600 leading-relaxed">
                    CSBFP lender underwriting typically takes 2–4 weeks depending on the participating bank, NRC-IRAP project approvals commonly take 6–12 weeks, and collaborative Scale AI consortium projects can take 3–6 months to finalize.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Neural Network: Related Guides */}
        <section className="py-16 bg-slate-50 border-t border-slate-200">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Related Funding Pathways</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <Link href="/guides/apply-irap-grants" className="group block h-full">
                  <div className="bg-white border hover:border-green-300 rounded-lg p-4 transition-all hover:shadow-md h-full flex flex-col">
                    <div className="text-sm text-green-600 font-semibold mb-2">R&D</div>
                    <h4 className="font-bold text-slate-900 group-hover:text-green-700 mb-2">NRC IRAP</h4>
                    <p className="text-sm text-slate-500 flex-grow">Essential regarding technical AI risk funding.</p>
                    <div className="mt-3 text-xs text-green-600 font-medium flex items-center">Read Guide <ArrowRight className="w-3 h-3 ml-1" /></div>
                  </div>
                </Link>
                <Link href="/guides/sred-application-guide" className="group block h-full">
                  <div className="bg-white border hover:border-blue-300 rounded-lg p-4 transition-all hover:shadow-md h-full flex flex-col">
                    <div className="text-sm text-blue-600 font-semibold mb-2">Tax Credits</div>
                    <h4 className="font-bold text-slate-900 group-hover:text-blue-700 mb-2">SR&ED Guide</h4>
                    <p className="text-sm text-slate-500 flex-grow">Recover 35% of your AI developer salaries.</p>
                    <div className="mt-3 text-xs text-blue-600 font-medium flex items-center">Read Guide <ArrowRight className="w-3 h-3 ml-1" /></div>
                  </div>
                </Link>
                <Link href="/guides/canada-cleantech-funding-guide" className="group block h-full">
                  <div className="bg-white border hover:border-teal-300 rounded-lg p-4 transition-all hover:shadow-md h-full flex flex-col">
                    <div className="text-sm text-teal-600 font-semibold mb-2">Green AI</div>
                    <h4 className="font-bold text-slate-900 group-hover:text-teal-700 mb-2">CleanTech Guide</h4>
                    <p className="text-sm text-slate-500 flex-grow">If your AI reduces energy usage, check this.</p>
                    <div className="mt-3 text-xs text-teal-600 font-medium flex items-center">Read Guide <ArrowRight className="w-3 h-3 ml-1" /></div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gradient-to-r from-indigo-900 to-purple-900 text-white text-center">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Accelerate Your AI Roadmap</h2>
            <p className="text-lg text-indigo-100 mb-8 max-w-2xl mx-auto">
              Our specialists help you stack NRC-IRAP, SR&amp;ED, Scale AI, CSBFP, and BDC financing cleanly without relying on closed programs.
            </p>
            <Button size="lg" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-900/50" asChild>
              <Link href="/contact?service=ai-expert-help">
                Get AI Expert Help
              </Link>
            </Button>
          </div>
        </section>

      </div>
      <Footer />
    </>
  )
}
