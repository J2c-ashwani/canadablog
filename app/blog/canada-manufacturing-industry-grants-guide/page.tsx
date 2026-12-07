import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Clock, DollarSign, Target, AlertCircle, Building, Users, FileText, Download, Shield, Award, Factory, Settings, Cog, MapPin, Briefcase, HelpCircle, TrendingUp, Zap, Rocket } from 'lucide-react'
import Link from "next/link"
import type { Metadata } from "next"
import { getBlogPostBySlug } from '@/lib/data/blogPosts'
import EEATBadge from '@/components/blog/EEATBadge'
import LastVerifiedBadge from '@/components/blog/LastVerifiedBadge'
import { GrantSuccessTable } from '@/components/blog/GrantSuccessTable'
import { ExpertTipBox } from '@/components/blog/ExpertTipBox'
import EligibleCheck from '@/components/blog/EligibleCheck'
import ShortAnswerBox from '@/components/blog/ShortAnswerBox'
import InlineCTA from '@/components/blog/InlineCTA'
import AdSlot from '@/components/blog/AdSlot';
import AutoLink from '@/components/seo/AutoLink';

export const metadata: Metadata = {
  title: "Canada Manufacturing & Industry Grants Guide: NGen, O-AMP, IRAP & SR&ED",
  description: "Verified guide to Canadian manufacturing funding: NGen consortium projects (~40% cost-share), Ontario O-AMP ($150K auto parts), NRC-IRAP R&D, CRA SR&ED ($6M CCPC cap), and 0% RDA repayable contributions.",
  keywords: "Canada manufacturing grants, advanced manufacturing funding, NGen grants, O-AMP Ontario, NRC-IRAP manufacturing, industry 4.0 funding Canada",
  alternates: {
    canonical: "https://www.fsidigital.ca/blog/canada-manufacturing-industry-grants-guide",
  },
  openGraph: {
    title: "Canada Manufacturing & Industry Grants Guide: NGen, O-AMP, IRAP & SR&ED",
    description: "Verified breakdown of Canadian manufacturing grants, 0% repayable RDA financing, and CRA SR&ED / CleanTech investment tax credits.",
    url: "https://www.fsidigital.ca/blog/canada-manufacturing-industry-grants-guide",
    images: ["/og-image.png"],
  },
}

export default function CanadaManufacturingIndustryGrantsGuidePage() {
  // EEAT Data from blogPosts.ts
  const postData = getBlogPostBySlug("canada-manufacturing-industry-grants-guide");
  const iconMap: Record<string, any> = { DollarSign, Target, TrendingUp, Users, Award, Shield, CheckCircle, Zap, MapPin, Rocket, FileText, Percent: Target, Flag: Target, Gift: Target };

  const faqData = [
    {
      question: "What is the NGen Supercluster?",
      answer: "NGen is Canada's Advanced Manufacturing Supercluster, providing funding and support for collaborative projects that develop and scale high-potential technologies."
    },
    {
      question: "What funding is available for manufacturing automation?",
      answer: "Various programs like the Advanced Manufacturing Investment Strategy (AMIS) and provincial streams offer grants and loans for adopting robotics, AI, and automation systems."
    },
    {
      question: "Can I get funding for hiring new staff?",
      answer: "Yes, many programs include provisions for workforce development, training, and hiring skilled personnel to operate new equipment or technologies."
    },
    {
      question: "Are these grants taxable?",
      answer: "Government grants are generally considered taxable income. Loans are not income, but interest payments may be deductible. Consult an accountant."
    }
  ];

    return (
    <><Header />
      {/* Header Ad */}
      <div className="container mx-auto px-4 py-4">
        <AdSlot adSlot={process.env.NEXT_PUBLIC_ADSENSE_HEADER_AD!} adFormat="horizontal" className="mb-6" style={{ minHeight: '90px' }} />
      </div>
      <div className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-gray-700 to-gray-900 text-white py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="mb-4 bg-white/20 text-white border-white/30">
                🏭 Manufacturing & Industry Excellence Funding
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Canada Manufacturing & Industry Grants Guide
              </h1>
              <p className="text-xl text-gray-100 mb-8">
                Understand which Canadian manufacturing programs offer non-repayable grants (NGen consortia, Ontario O-AMP, NRC-IRAP) versus 0% interest-free repayable Regional Development Agency loans, CSBFP equipment guarantees, and refundable CRA tax credits.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-white text-gray-700 hover:bg-gray-100" asChild>
                  <Link href="/grant-finder?category=manufacturing-industry">
                    Find Your Manufacturing Program
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 bg-white/10" asChild>
                  <Link href="/canada/government-grants">
                    Back to All Programs
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* EEAT ENRICHMENT COMPONENTS */}
        {postData?.shortAnswer && (
          <section className="py-6 bg-emerald-50 dark:bg-emerald-950/20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto bg-white dark:bg-neutral-900 rounded-xl p-6 shadow-sm border border-emerald-200">
                <p className="text-gray-800 dark:text-gray-200 text-base leading-relaxed">
                  <span className="font-bold text-emerald-700">The Short Answer: </span>
                  {postData.shortAnswer}
                </p>
              </div>
            </div>
          </section>
        )}

        {postData?.eligibleCheck && (
          <section className="py-4">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto">
                <EligibleCheck />
              </div>
            </div>
          </section>
        )}

        {postData?.metrics && (
          <section className="py-6">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto">
                <GrantSuccessTable
                  title="Quick Funding Facts"
                  metrics={postData.metrics.map((m: any) => {
                    const IconComponent = (m.iconName && iconMap[m.iconName]) ? iconMap[m.iconName] : Target;
                    return { ...m, icon: <IconComponent className="w-6 h-6" /> };
                  })}
                />
              </div>
            </div>
          </section>
        )}

        {postData?.expertTip && (
          <section className="py-6">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-4xl mx-auto">
                <ExpertTipBox type={postData.expertTip.type} title={postData.expertTip.title}>
                  <div dangerouslySetInnerHTML={{ __html: postData.expertTip.content }} />
                </ExpertTipBox>
              </div>
            </div>
          </section>
        )}

        <section className="py-2">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
              <EEATBadge authorName="Ashwani K." authorImage="/author-ashwani.jpg" date="2026-12-07" />
              <LastVerifiedBadge date="2026-12-07" />
            </div>
          </div>
        </section>

        {/* In-Content Horizontal Ad */}
        <div className="container mx-auto px-4 py-4">
          <AdSlot adSlot={process.env.NEXT_PUBLIC_ADSENSE_IN_CONTENT_HORIZONTAL!} adFormat="horizontal" style={{ minHeight: '120px', width: '100%' }} />
        </div>



        {/* Manufacturing Funding Summary */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-4 gap-8 text-center mb-12">
                <div>
                  <div className="text-3xl font-bold text-gray-700 mb-2">~40% Rate</div>
                  <div className="text-gray-600">NGen Consortium Share</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600 mb-2">Up to $150K</div>
                  <div className="text-gray-600">Ontario O-AMP (50%)</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-purple-600 mb-2">$6M Cap</div>
                  <div className="text-gray-600">SR&amp;ED CCPC (Dec 2024+)</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-orange-600 mb-2">Closed</div>
                  <div className="text-gray-600">CDAP Boost (Feb 2024)</div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">How Canadian Manufacturing Funding Is Structured</h2>
                <p className="text-lg text-gray-700 mb-6">
                  Canadian manufacturers operate inside a multi-instrument capital stack rather than a single grant pot. Non-repayable cash goes primarily toward collaborative pre-commercial R&amp;D (NGen consortia, NRC-IRAP), targeted provincial modernization streams (such as Ontario&apos;s O-AMP for automotive OEM suppliers), and post-filing R&amp;D/CleanTech tax credits (CRA SR&amp;ED and Clean Technology ITCs). Single-plant equipment acquisitions rely predominantly on 0% repayable RDA financing and CSBFP bank loan guarantees—and note that the former federal CDAP Boost Your Business Technology $15,000 grant closed to new applications on February 19, 2024.
                </p>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h4 className="font-bold text-lg mb-3 text-gray-800">Manufacturing Policy Priorities</h4>
                    <ul className="text-gray-700 space-y-2">
                      <li>• Advanced manufacturing technology adoption and automation</li>
                      <li>• Industry 4.0 transformation and digitalization</li>
                      <li>• Productivity improvements and operational excellence</li>
                      <li>• Supply chain resilience and competitiveness</li>
                    </ul>
                  </div>

                  <div className="bg-green-50 p-6 rounded-lg">
                    <h4 className="font-bold text-lg mb-3 text-green-800">Strategic Manufacturing Integration</h4>
                    <ul className="text-gray-700 space-y-2">
                      <li>• Federal-provincial manufacturing program coordination</li>
                      <li>• Industry-academia collaboration and skills development</li>
                      <li>• Manufacturing supercluster ecosystem development</li>
                      <li>• International competitiveness and export growth</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Major Manufacturing Programs */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">What are the Major Manufacturing & Industry Programs?</h2>

              <div className="space-y-8">
                {/* NGen - Next Generation Manufacturing Canada */}
                <Card className="border-blue-200">
                  <CardHeader>
                    <div className="flex items-center mb-2">
                      <Shield className="w-6 h-6 text-blue-600 mr-3" />
                      <CardTitle className="text-blue-700">NGen - Next Generation Manufacturing Canada</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span><strong>~40% Cost-Share</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-blue-600 mr-2" />
                        <span><strong>Innovation Cluster</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-purple-600 mr-2" />
                        <span><strong>Collaborative</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-5 h-5 text-orange-600 mr-2" />
                        <span><strong>Min 2 Partners</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Canada&apos;s Global Innovation Cluster for Advanced Manufacturing (<a href="https://www.ngen.ca/" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">ngen.ca</a>) co-invests in collaborative industry-led projects rather than single-company capital purchases. Non-dilutive cost sharing typically reaches ~40% during active challenge calls when partners commercialize AI, robotics, and Industry 4.0 capabilities in Canada.
                    </p>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h5 className="font-semibold mb-2">Cluster Guidelines:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• Advanced Manufacturing Technology Calls</li>
                          <li>• Typical ~40% non-dilutive cost share</li>
                          <li>• Milestone reimbursement structure</li>
                          <li>• Active calls listed directly on NGen.ca</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2">Eligible Technologies:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• Automation and robotics systems</li>
                          <li>• AI for manufacturing &amp; quality inspection</li>
                          <li>• Digital manufacturing and Industry 4.0</li>
                          <li>• Advanced materials and additive processes</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2">Mandatory Consortium Rule:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• Minimum 2 unrelated Canadian industry partners</li>
                          <li>• At least one SME (&lt;500 employees) required</li>
                          <li>• Research institutions encouraged</li>
                          <li>• Canadian IP commercialization benefits</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Ontario Automotive Modernization Program (O-AMP) */}
                <Card className="border-green-200">
                  <CardHeader>
                    <div className="flex items-center mb-2">
                      <Factory className="w-6 h-6 text-green-600 mr-3" />
                      <CardTitle className="text-green-700">Ontario Automotive Modernization Program (O-AMP) &amp; Provincial Funds</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span><strong>Up to $150,000</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-blue-600 mr-2" />
                        <span><strong>Cost-Shared Grant</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-purple-600 mr-2" />
                        <span><strong>50% Match</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-5 h-5 text-orange-600 mr-2" />
                        <span><strong>Auto OEM SMEs</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Administered by the Government of Ontario (<a href="https://www.ontario.ca/" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">ontario.ca</a>), O-AMP supports small and medium-sized Ontario automotive parts manufacturers (&lt;500 Ontario staff) generating at least 50% of revenue from the OEM automotive supply chain—covering up to 50% of project costs to $150,000 across periodic application rounds.
                    </p>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="font-semibold mb-2 text-green-700">O-AMP Requirements:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>Ontario Plant:</strong> For-profit OEM parts supplier in Ontario</li>
                          <li>• <strong>Revenue Test:</strong> &gt;=50% sales from automotive OEM supply chain (aftermarket excluded)</li>
                          <li>• <strong>Financial Proof:</strong> Minimum 2 years accountant/auditor-reviewed statements</li>
                          <li>• <strong>Other Provinces:</strong> Compare Investissement Québec ESSOR &amp; BC Manufacturing streams</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2 text-blue-700">Eligible Investments:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• Process hardware, ERP &amp; shop-floor tracking software</li>
                          <li>• CAD/CAM, FEA &amp; New Product Introduction tools</li>
                          <li>• Lean manufacturing consulting &amp; integration</li>
                          <li>• Staff training tied to modernization deployment</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Manufacturing Productivity Enhancement Program */}
                <Card className="border-purple-200">
                  <CardHeader>
                    <div className="flex items-center mb-2">
                      <Settings className="w-6 h-6 text-purple-600 mr-3" />
                      <CardTitle className="text-purple-700">Manufacturing Productivity Enhancement Programs</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span><strong>Multi-Program</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-blue-600 mr-2" />
                        <span><strong>Productivity</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-purple-600 mr-2" />
                        <span><strong>Efficiency</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-5 h-5 text-orange-600 mr-2" />
                        <span><strong>All Sizes</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Comprehensive suite of federal and provincial programs targeting manufacturing productivity improvements, operational efficiency, and competitive advantage enhancement across Canada.
                    </p>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h5 className="font-semibold mb-2">Federal Programs (Active vs. Closed):</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>NRC-IRAP:</strong> Non-repayable R&amp;D payroll &amp; contractor support (&lt;500 staff)</li>
                          <li>• <strong>CRA SR&amp;ED:</strong> 35% CCPC refundable credit up to $6M (tax years Dec 16, 2024+)</li>
                          <li>• <strong>CSBFP Loans:</strong> Guaranteed bank credit up to $1.15M ($500K equipment sub-cap)</li>
                          <li>• <strong>CDAP Boost (Closed):</strong> Stopped accepting applications Feb 19, 2024</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2">Provincial Programs:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>Quebec ESSOR:</strong> Productivity investments up to $15M</li>
                          <li>• <strong>Alberta SEMI:</strong> Energy management up to $1M</li>
                          <li>• <strong>BC CleanBC:</strong> Clean technology adoption</li>
                          <li>• <strong>Atlantic ACOA:</strong> Regional development support</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2">Focus Areas:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• Lean manufacturing and process optimization</li>
                          <li>• Digital transformation and Industry 4.0</li>
                          <li>• Energy efficiency and sustainability</li>
                          <li>• Skills development and workforce training</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Industry 4.0 and Digital Manufacturing */}
                <Card className="border-orange-200">
                  <CardHeader>
                    <div className="flex items-center mb-2">
                      <Cog className="w-6 h-6 text-orange-600 mr-3" />
                      <CardTitle className="text-orange-700">Industry 4.0 & Digital Manufacturing Programs</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span><strong>Up to $5M</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-blue-600 mr-2" />
                        <span><strong>Digital Focus</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-purple-600 mr-2" />
                        <span><strong>Smart Factory</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-5 h-5 text-orange-600 mr-2" />
                        <span><strong>Transformation</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Specialized funding streams supporting digital transformation, smart manufacturing, IoT implementation, and Industry 4.0 adoption for Canadian manufacturers seeking competitive advantage through technology.
                    </p>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="font-semibold mb-2 text-orange-700">Key Technologies:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>Smart Manufacturing:</strong> IoT sensors, connected systems</li>
                          <li>• <strong>Artificial Intelligence:</strong> Predictive maintenance, optimization</li>
                          <li>• <strong>Advanced Analytics:</strong> Data-driven decision making</li>
                          <li>• <strong>Cyber-Physical Systems:</strong> Integrated digital-physical processes</li>
                          <li>• <strong>Digital Twins:</strong> Virtual manufacturing simulation</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2 text-blue-700">Active Financing &amp; R&amp;D Paths:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>NGen Collaborative Calls:</strong> Consortia adopting robotics &amp; AI</li>
                          <li>• <strong>Ontario O-AMP:</strong> Up to $150K OEM parts modernization</li>
                          <li>• <strong>CSBFP Equipment Loans:</strong> Max $500K inside $1M term limit via banks</li>
                          <li>• <strong>Note on CDAP:</strong> Federal Boost grant closed Feb 19, 2024</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Regional Manufacturing Support */}
                <Card className="border-teal-200">
                  <CardHeader>
                    <div className="flex items-center mb-2">
                      <Building className="w-6 h-6 text-teal-600 mr-3" />
                      <CardTitle className="text-teal-700">Regional Manufacturing Support Programs</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span><strong>Regional Focus</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-blue-600 mr-2" />
                        <span><strong>Federal-Provincial</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-purple-600 mr-2" />
                        <span><strong>Economic Dev</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-5 h-5 text-orange-600 mr-2" />
                        <span><strong>Local Priorities</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Regional Development Agencies deliver targeted business scale-up financing across every Canadian region. For commercial for-profit manufacturers, most capital equipment and facility modernization contributions are structured as <strong>0% interest-free repayable contributions</strong> rather than forgivable grants.
                    </p>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="font-semibold mb-2 text-teal-700">Regional Development Agencies:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>ACOA (Atlantic):</strong> Regional manufacturing competitiveness</li>
                          <li>• <strong>CED-Quebec:</strong> Manufacturing innovation and export</li>
                          <li>• <strong>FedDev Ontario:</strong> Southern Ontario manufacturing leadership</li>
                          <li>• <strong>FedNor:</strong> Northern Ontario resource-based manufacturing</li>
                          <li>• <strong>PrairiesCan:</strong> Prairie manufacturing diversification</li>
                          <li>• <strong>PacifiCan:</strong> BC advanced manufacturing and export</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2 text-green-700">Provincial Specializations:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>Ontario:</strong> Automotive, aerospace, advanced materials</li>
                          <li>• <strong>Quebec:</strong> Aerospace, biotechnology, clean technology</li>
                          <li>• <strong>British Columbia:</strong> Forest products, clean tech, marine</li>
                          <li>• <strong>Alberta:</strong> Energy sector manufacturing, petrochemicals</li>
                          <li>• <strong>Atlantic:</strong> Ocean technology, food processing, energy</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Environmental and Sustainability Manufacturing */}
                <Card className="border-green-200">
                  <CardHeader>
                    <div className="flex items-center mb-2">
                      <Award className="w-6 h-6 text-green-600 mr-3" />
                      <CardTitle className="text-green-700">Environmental & Sustainability Manufacturing Programs</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span><strong>Up to 30% ITC</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-blue-600 mr-2" />
                        <span><strong>Clean Tech</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-purple-600 mr-2" />
                        <span><strong>Sustainability</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-5 h-5 text-orange-600 mr-2" />
                        <span><strong>Green Manufacturing</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Manufacturers decarbonizing plant boilers, fleets, or industrial heat pair federal refundable CRA Clean Technology Investment Tax Credits (up to 30% of capital cost when labour requirements are met) with provincial industrial emissions programs—note that standalone SDTC grants transitioned under NRC-IRAP.
                    </p>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="font-semibold mb-2 text-green-700">Verified Environmental Programs:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>CRA Clean Tech ITC:</strong> Refundable 30% corporate tax credit</li>
                          <li>• <strong>Emissions Reduction Alberta (ERA):</strong> Up to 50% industrial calls</li>
                          <li>• <strong>CleanBC Clean Industry Fund:</strong> OBPS facility decarbonization</li>
                          <li>• <strong>Quebec ÉcoPerformance:</strong> Industrial thermal &amp; energy retrofits</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2 text-blue-700">Sustainability Focus Areas:</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• Energy efficiency and renewable energy integration</li>
                          <li>• Waste reduction and circular economy implementation</li>
                          <li>• Clean production processes and technologies</li>
                          <li>• Environmental management system implementation</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Manufacturing Application Strategy Framework */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">What is the Manufacturing Funding Strategy Framework?</h2>

              <div className="space-y-6">
                <Card className="border-blue-200">
                  <CardHeader>
                    <CardTitle className="text-blue-700">Manufacturing Excellence Strategy</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="font-semibold mb-2">Multi-Program Manufacturing Approach:</h5>
                        <ul className="text-sm space-y-1">
                          <li>• Combine federal and provincial manufacturing programs</li>
                          <li>• Stack productivity and innovation funding</li>
                          <li>• Leverage regional development agency support</li>
                          <li>• Access sector-specific manufacturing initiatives</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold mb-2">Technology Investment Priority:</h5>
                        <ul className="text-sm space-y-1">
                          <li>• Advanced manufacturing equipment and automation</li>
                          <li>• Digital transformation and Industry 4.0 systems</li>
                          <li>• Environmental and energy efficiency improvements</li>
                          <li>• Skills development and workforce training</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-green-200">
                  <CardHeader>
                    <CardTitle className="text-green-700">Manufacturing Competitiveness Best Practices</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                        <div>
                          <strong>Productivity Impact Demonstration:</strong> Quantify expected improvements in efficiency, output, quality, and cost reduction
                        </div>
                      </div>
                      <div className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                        <div>
                          <strong>Advanced Technology Integration:</strong> Show clear adoption of Industry 4.0, automation, and digital manufacturing capabilities
                        </div>
                      </div>
                      <div className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                        <div>
                          <strong>Collaboration and Knowledge Transfer:</strong> Partner with research institutions, technology providers, and supply chain partners
                        </div>
                      </div>
                      <div className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                        <div>
                          <strong>Market Expansion Strategy:</strong> Demonstrate how investments enable growth, export development, and competitive positioning
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-gray-900">Frequently Asked Questions</h2>
              <div className="grid gap-6">
                {faqData.map((faq, index) => (
                  <Card key={index} className="border-gray-100">
                    <CardHeader>
                      <CardTitle className="flex items-start text-lg text-gray-800">
                        <HelpCircle className="w-6 h-6 text-gray-600 mr-3 shrink-0" />
                        {faq.question}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 ml-9">{faq.answer}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Related Guides Section */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-gray-900">Related Government Grant Guides</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <Link href="/blog/ontario-small-business-grants-guide" className="block group">
                  <div className="flex items-center p-4 bg-white rounded-lg shadow-sm group-hover:shadow-md transition-shadow border border-gray-100">
                    <MapPin className="w-8 h-8 text-red-600 mr-4" />
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">Ontario Business Grants</h3>
                      <p className="text-sm text-gray-500">Growth funding for Ontario SMEs</p>
                    </div>
                  </div>
                </Link>
                <Link href="/blog/bc-business-grants-2026" className="block group">
                  <div className="flex items-center p-4 bg-white rounded-lg shadow-sm group-hover:shadow-md transition-shadow border border-gray-100">
                    <MapPin className="w-8 h-8 text-blue-600 mr-4" />
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">BC Business Grants</h3>
                      <p className="text-sm text-gray-500">Funding for British Columbia businesses</p>
                    </div>
                  </div>
                </Link>
                <Link href="/blog/alberta-business-grants-2026" className="block group">
                  <div className="flex items-center p-4 bg-white rounded-lg shadow-sm group-hover:shadow-md transition-shadow border border-gray-100">
                    <MapPin className="w-8 h-8 text-green-600 mr-4" />
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">Alberta Business Grants</h3>
                      <p className="text-sm text-gray-500">Support for Alberta entrepreneurs</p>
                    </div>
                  </div>
                </Link>
                <Link href="/blog/canada-startup-funding-grants-guide" className="block group">
                  <div className="flex items-center p-4 bg-white rounded-lg shadow-sm group-hover:shadow-md transition-shadow border border-gray-100">
                    <Briefcase className="w-8 h-8 text-purple-600 mr-4" />
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">Startup Grants Canada</h3>
                      <p className="text-sm text-gray-500">New business funding opportunities</p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Official Verification Sources & Dual CTA Section */}
        <section className="py-12 bg-white border-t border-gray-200">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h3 className="text-xl font-bold text-gray-900 mb-3">Official Source Verification (Verified 2026-12-07)</h3>
              <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                <li><a href="https://www.ngen.ca/" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">NGen (Next Generation Manufacturing Canada)</a> — Confirmed consortium partnership rule (&gt;=2 unrelated firms incl. &gt;=1 SME &lt;500 staff) and ~40% cost-share framework.</li>
                <li><a href="https://www.ontario.ca/" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">Government of Ontario (O-AMP)</a> — Confirmed 50% up to $150,000 auto-parts modernization parameters.</li>
                <li><a href="https://nrc.canada.ca/en/support-technology-innovation" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">NRC-IRAP Official Portal</a> &amp; <a href="https://ised-isde.canada.ca/" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">ISED CSBFP Guidelines</a> — Confirmed IRAP R&amp;D contributions, closed CDAP status (Feb 19, 2024), and CSBFP $1.15M statutory loan guarantee limits.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="py-16 bg-gradient-to-r from-gray-700 to-gray-900">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center text-white">
              <h2 className="text-3xl font-bold mb-6">
                Structure Your Canadian Manufacturing Grant &amp; Credit Stack
              </h2>
              <p className="text-xl text-gray-100 mb-8">
                Separate collaborative NGen/IRAP R&amp;D grants from 0% repayable RDA financing, provincial modernization awards, and CRA SR&amp;ED recoveries before submitting vendor deposits.
              </p>

              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <div className="bg-white/10 rounded-lg p-6 flex-1 max-w-md">
                  <h4 className="font-semibold text-white mb-2">DIY Manufacturing Playbook</h4>
                  <p className="text-gray-100 text-sm mb-4">
                    Review program rules, stacking checklists, and application readiness documentation in our manufacturing guide.
                  </p>
                  <Button size="lg" className="w-full bg-white text-gray-700 hover:bg-gray-100" asChild>
                    <Link href="/guides/canada-manufacturing-funding-guide">
                      <Download className="w-4 h-4 mr-2" />
                      Get Manufacturing Guide
                    </Link>
                  </Button>
                </div>

                <div className="bg-yellow-500/20 border-2 border-yellow-400 rounded-lg p-6 flex-1 max-w-md">
                  <h4 className="font-semibold text-white mb-2">Manufacturing Funding Assessment</h4>
                  <p className="text-yellow-100 text-sm mb-4">
                    Request a structured review matching your province, equipment quotes, and R&amp;D headcount to open federal and provincial channels.
                  </p>
                  <Button size="lg" className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold" asChild>
                    <Link href="/contact?service=manufacturing-expert-help">
                      Request Program Review
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      {/* Bottom Ad */}
      <div className="container mx-auto px-4 py-4">
        <AdSlot adSlot={process.env.NEXT_PUBLIC_ADSENSE_IN_CONTENT_RECTANGLE!} adFormat="rectangle" style={{ minHeight: '250px' }} />
      </div>
      <Footer />
    </>
  )
}
