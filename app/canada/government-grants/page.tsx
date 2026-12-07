import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Clock, DollarSign, Target, ExternalLink, MapPin, Building, Users, Zap, Award, Factory, Wheat, Mountain, Leaf } from "lucide-react"
import Link from "next/link"
import type { Metadata } from "next"
import ShortAnswerBox from "@/components/blog/ShortAnswerBox"
import EEATBadge from "@/components/blog/EEATBadge"
import EligibleCheck from "@/components/blog/EligibleCheck"
import FundingStrategyBox from "@/components/blog/FundingStrategyBox"
import { VideoBriefingEmbed } from "@/components/videos/VideoBriefingEmbed"

export const metadata: Metadata = {
  title: "$5K–$5M Canadian Government Grants for Business — Open Intakes (2026)",
  description: "Comprehensive directory of Canadian business grants: SIF ($5M+), NRC-IRAP, regional agency funding, and tax credits. Check your funding eligibility.",
  keywords: "Canadian government grants, Canada business funding, federal grants Canada, provincial grants, startup funding Canada, Strategic Innovation Fund, IRAP",
  openGraph: {
    title: "$5K–$5M Canadian Government Grants for Business — Open Intakes (2026)",
    description: "Comprehensive directory of Canadian business grants: SIF ($5M+), NRC-IRAP, regional agency funding, and tax credits. Check your funding eligibility.",
    url: "https://www.fsidigital.ca/canada/government-grants",
    images: ["/og-image.png"],
  },
}

export default function CanadaGovernmentGrantsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How much funding can a small business get in Canada?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Canadian small businesses can access various funding amounts depending on the program. For example, IRAP offers up to $500K for R&D, while CSBFP provides loan guarantees up to $1M. In total, federal and provincial programs offer over $8B annually for eligible SMEs."
            }
          },
          {
            "@type": "Question",
            "name": "Are Canadian government grants taxable?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, in most cases, Canadian government grants are considered taxable income. They must be reported on your corporate tax return. However, they are often offset by the deductible expenses the grant was used to pay for."
            }
          },
          {
            "@type": "Question",
            "name": "Can I stack federal and provincial grants?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, you can stack federal and provincial grants in Canada, but there are strict 'stacking limits' (usually capping total government funding at 75% to 100% of eligible project costs). You cannot claim the exact same expense twice across different programs."
            }
          },
          {
            "@type": "Question",
            "name": "What is the difference between IRAP and SR&ED?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "IRAP is a proactive grant program that provides funding upfront for technical R&D projects and requires pre-approval. SR&ED is a retroactive tax credit that allows you to claim up to 35% (federal) of eligible R&D expenses incurred in your previous fiscal year."
            }
          }
        ]
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://www.fsidigital.ca/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Canada",
            "item": "https://www.fsidigital.ca/canada"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "Government Grants",
            "item": "https://www.fsidigital.ca/canada/government-grants"
          }
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <div className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-red-700 via-red-800 to-red-900 text-white py-24 overflow-hidden">
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="mb-6 bg-white/20 text-white border-white/30 text-lg px-4 py-2">
                🇨🇦 Canadian Government Grants
              </Badge>
              <h1 className="text-5xl md:text-7xl font-bold mb-8 text-balance leading-tight">
                $12+ Billion Available in Government Business Funding
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-red-100 leading-relaxed max-w-3xl mx-auto">
                Access comprehensive government funding from federal, provincial, and territorial programs.
                From Strategic Innovation Fund to local business support - find the perfect government grant for your business.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold text-lg px-8 py-4" asChild>
                  <Link href="/calculator">
                    Find Government Grants Now
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-red-700/30 border-white/30 text-white hover:bg-white/10 text-lg px-8 py-4" asChild>
                  <Link href="#categories">
                    Browse by Program Type
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      {/* EEAT Components */}
      <section className="py-6 bg-emerald-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto space-y-4">
            <ShortAnswerBox content="Canadian government grants span federal and provincial programs worth $12B+ annually. Top programs: Strategic Innovation Fund, IRAP ($500K for R&D), SR&ED tax credits (35% federal refundable), CanExport ($75K), and 7 Regional Development Agencies covering every province." />
            <EEATBadge authorName="Ashwani K." authorImage="/author-ashwani.jpg" date="2026-03-01" />
            <EligibleCheck 
              title="See which government grants and interest-free loans fit your business stage." 
              description="Answering these questions will verify your compatibility with active federal and provincial capital programs." 
            />
            <FundingStrategyBox 
              audience="Established Canadian SMEs & Manufacturers"
              steps={[
                "Find: Use official Innovation directories to filter active federal/provincial streams",
                "Combine: Combine regional scale-up loans (PrairiesCan/FedDev) with local utility credits",
                "File: Onboard specialized writers to structure applications and prevent double-dipping"
              ]}
              expectedStack="$150,000–$2,000,000"
              focusArea="Recommended SME Capital Stacking Sequence"
            />
            <VideoBriefingEmbed
              videoSrc="/videos/reels/quarterly-grant-deadlines.mp4"
              poster="/videos/posters/quarterly-grant-deadlines.jpg"
              title="Upcoming Canadian Grant Deadlines (2026): Act Before Pools Close"
              duration="0:58"
              topic="Grant Deadlines & Budget Timing"
              keyTakeaways={[
                "Government fiscal allocations operate on strict quarterly cutoffs and fiscal year-end (March 31)",
                "First-come, first-reviewed funding streams exhaust annual budgets within 30 to 45 days of opening",
                "Early submission gives your company priority assessor review and higher acceptance rates"
              ]}
              ctaText="Check Open Grant Deadlines for Your Business →"
              ctaHref="/calculator"
              guideAnchorText="Explore Canadian Government Grants Directory"
              guideAnchorHref="/canada/government-grants"
            />
          </div>
        </div>
      </section>


        {/* Key Statistics */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="grid md:grid-cols-4 gap-8 text-center">
                <div className="p-6">
                  <div className="text-4xl font-bold text-red-600 mb-2">$12.5B+</div>
                  <div className="text-gray-600 font-medium">Government Funding Available</div>
                  <div className="text-sm text-gray-500 mt-1">Federal + Provincial + Territorial</div>
                </div>
                <div className="p-6">
                  <div className="text-4xl font-bold text-green-600 mb-2">$100M</div>
                  <div className="text-gray-600 font-medium">Maximum Grant Amount</div>
                  <div className="text-sm text-gray-500 mt-1">Strategic Innovation Fund</div>
                </div>
                <div className="p-6">
                  <div className="text-4xl font-bold text-purple-600 mb-2">200+</div>
                  <div className="text-gray-600 font-medium">Active Government Programs</div>
                  <div className="text-sm text-gray-500 mt-1">All Levels of Government</div>
                </div>
                <div className="p-6">
                  <div className="text-4xl font-bold text-orange-600 mb-2">87%</div>
                  <div className="text-gray-600 font-medium">Expert Success Rate</div>
                  <div className="text-sm text-gray-500 mt-1">Professional Applications</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Federal Government Programs - UPDATED WITH ALL 6 CARDS */}
        <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-red-100 text-red-800 border-red-200">
                  Federal Programs
                </Badge>
                <h2 className="text-4xl font-bold text-gray-900 mb-6">
                  Major Federal Government Grant Programs
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Access flagship federal programs designed to support Canadian businesses
                  across all sectors, sizes, and stages of development.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mb-12">
                {/* Strategic Innovation Fund */}
                <Card className="border-2 border-red-200 hover:border-red-300 transition-colors">
                  <CardHeader>
                    <div className="flex items-center mb-3">
                      <div className="bg-red-500 text-white w-12 h-12 rounded-lg flex items-center justify-center font-bold mr-3">
                        SIF
                      </div>
                      <div>
                        <CardTitle className="text-red-700 text-xl">Strategic Innovation Fund</CardTitle>
                        <p className="text-red-600 text-sm">Innovation, Science & Economic Development Canada</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span className="text-sm"><strong>Up to $100M</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-blue-600 mr-2" />
                        <span className="text-sm"><strong>Large Projects</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-purple-600 mr-2" />
                        <span className="text-sm"><strong>Rolling Intake</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Large-scale funding for transformative business projects that drive innovation,
                      economic growth, and job creation across Canada.
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Major technology and innovation projects</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Significant economic impact requirements</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Industrial research and development</span>
                      </div>
                    </div>
                    <Button className="w-full bg-red-600 hover:bg-red-700" asChild>
                      <Link href="/blog/strategic-innovation-fund-canada-guide">
                        Learn About SIF
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* IRAP Program */}
                <Card className="border-2 border-green-200 hover:border-green-300 transition-colors">
                  <CardHeader>
                    <div className="flex items-center mb-3">
                      <div className="bg-green-500 text-white w-12 h-12 rounded-lg flex items-center justify-center font-bold mr-3">
                        IRAP
                      </div>
                      <div>
                        <CardTitle className="text-green-700 text-xl">Industrial Research Assistance Program</CardTitle>
                        <p className="text-green-600 text-sm">National Research Council Canada</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span className="text-sm"><strong>Up to $1M</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-blue-600 mr-2" />
                        <span className="text-sm"><strong>Innovation</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-purple-600 mr-2" />
                        <span className="text-sm"><strong>67% Funding</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Non-repayable contributions for businesses developing and
                      commercializing innovative technologies and solutions.
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>R&D project funding up to 67%</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Technical advisory services included</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Youth employment support programs</span>
                      </div>
                    </div>
                    <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                      <Link href="/blog/irap-industrial-research-assistance-program">
                        Learn About IRAP
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* CSBFP */}
                <Card className="border-2 border-blue-200 hover:border-blue-300 transition-colors">
                  <CardHeader>
                    <div className="flex items-center mb-3">
                      <div className="bg-blue-500 text-white w-12 h-12 rounded-lg flex items-center justify-center font-bold mr-3">
                        CSBF
                      </div>
                      <div>
                        <CardTitle className="text-blue-700 text-xl">Canada Small Business Financing Program</CardTitle>
                        <p className="text-blue-600 text-sm">Innovation, Science & Economic Development Canada</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span className="text-sm"><strong>Up to $1M</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-blue-600 mr-2" />
                        <span className="text-sm"><strong>SMEs</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-purple-600 mr-2" />
                        <span className="text-sm"><strong>85% Guarantee</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Government-guaranteed loans for small businesses to purchase equipment,
                      improve leasehold, and buy real property.
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Up to $350K for equipment financing</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Up to $500K for real property</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Competitive interest rates</span>
                      </div>
                    </div>
                    <Button className="w-full bg-blue-600 hover:bg-blue-700" asChild>
                      <Link href="/blog/csbfp-canada-small-business-financing-program">
                        Learn About CSBF
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Regional Development Agencies */}
                <Card className="border-2 border-purple-200 hover:border-purple-300 transition-colors">
                  <CardHeader>
                    <div className="flex items-center mb-3">
                      <div className="bg-purple-500 text-white w-12 h-12 rounded-lg flex items-center justify-center font-bold mr-3">
                        RDA
                      </div>
                      <div>
                        <CardTitle className="text-purple-700 text-xl">Regional Development Agencies</CardTitle>
                        <p className="text-purple-600 text-sm">6 Federal Regional Development Agencies</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span className="text-sm"><strong>$125K - $10M</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-blue-600 mr-2" />
                        <span className="text-sm"><strong>Regional Focus</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-purple-600 mr-2" />
                        <span className="text-sm"><strong>Ongoing</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Region-specific federal funding delivered through six development
                      agencies supporting local economic priorities.
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Atlantic Canada Opportunities Agency (ACOA)</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Western Economic Diversification (WED)</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>FedDev Ontario & other regional agencies</span>
                      </div>
                    </div>
                    <Button className="w-full bg-purple-600 hover:bg-purple-700" asChild>
                      <Link href="/blog/canada-regional-economic-development-grants-guide">
                        Learn About RDA Programs
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Agriculture & Agri-Food Canada */}
                <Card className="border-2 border-emerald-200 hover:border-emerald-300 transition-colors">
                  <CardHeader>
                    <div className="flex items-center mb-3">
                      <div className="bg-emerald-500 text-white w-12 h-12 rounded-lg flex items-center justify-center font-bold mr-3">
                        <Wheat className="w-6 h-6" />
                      </div>
                      <div>
                        <CardTitle className="text-emerald-700 text-xl">Agriculture & Agri-Food Programs</CardTitle>
                        <p className="text-emerald-600 text-sm">Agriculture and Agri-Food Canada</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span className="text-sm"><strong>Up to $5M</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-blue-600 mr-2" />
                        <span className="text-sm"><strong>Agri-Food</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-purple-600 mr-2" />
                        <span className="text-sm"><strong>Multiple Streams</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Comprehensive federal support for agriculture, agri-food, and
                      agri-based businesses and research initiatives.
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>AgriInnovate Program funding</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>AgriScience research support</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Agricultural Clean Technology programs</span>
                      </div>
                    </div>
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700" asChild>
                      <Link href="/blog/agriculture-grants-2026">
                        Learn About AgriFood Programs
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Women Entrepreneurship Strategy */}
                <Card className="border-2 border-pink-200 hover:border-pink-300 transition-colors">
                  <CardHeader>
                    <div className="flex items-center mb-3">
                      <div className="bg-pink-500 text-white w-12 h-12 rounded-lg flex items-center justify-center font-bold mr-3">
                        WES
                      </div>
                      <div>
                        <CardTitle className="text-pink-700 text-xl">Women Entrepreneurship Strategy</CardTitle>
                        <p className="text-pink-600 text-sm">Innovation, Science & Economic Development Canada</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                        <span className="text-sm"><strong>$6B Available</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-5 h-5 text-blue-600 mr-2" />
                        <span className="text-sm"><strong>Women-Led</strong></span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-5 h-5 text-purple-600 mr-2" />
                        <span className="text-sm"><strong>All Stages</strong></span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      Comprehensive support ecosystem for women entrepreneurs including
                      financing, mentorship, and market access programs.
                    </p>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Women Entrepreneurship Loan Fund</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Ecosystem funding programs</span>
                      </div>
                      <div className="flex items-center text-sm text-green-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span>Business development support</span>
                      </div>
                    </div>
                    <Button className="w-full bg-pink-600 hover:bg-pink-700" asChild>
                      <Link href="/blog/women-entrepreneurship-strategy-canada">
                        Learn About WES
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Provincial Government Programs - UPDATED WITH SINGLE BUTTONS */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-blue-100 text-blue-800 border-blue-200">
                  Provincial Programs
                </Badge>
                <h2 className="text-4xl font-bold text-gray-900 mb-6">
                  Provincial Government Business Support
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Provincial governments offer specialized programs tailored to local
                  economic priorities and regional business development needs.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {/* Ontario Government Programs */}
                <Card className="hover:shadow-lg transition-shadow border-t-4 border-t-red-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-red-700">Ontario Government</CardTitle>
                      <MapPin className="w-5 h-5 text-red-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 mb-2">$3.2B</div>
                    <div className="text-sm text-gray-600 mb-4">Provincial Business Funding</div>
                    <ul className="space-y-2 text-sm mb-4">
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Jobs and Prosperity Fund</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Ontario Innovation Tax Credit</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Advanced Manufacturing Fund</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Regional Economic Development</span>
                      </li>
                    </ul>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/blog/ontario-government-business-grants">
                        Learn More
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Quebec Government Programs */}
                <Card className="hover:shadow-lg transition-shadow border-t-4 border-t-blue-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-blue-700">Quebec Government</CardTitle>
                      <MapPin className="w-5 h-5 text-blue-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 mb-2">$2.5B</div>
                    <div className="text-sm text-gray-600 mb-4">Provincial Support Programs</div>
                    <ul className="space-y-2 text-sm mb-4">
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Investissement Québec Programs</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>R&D Tax Credits (30%)</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>ESSOR & PSCE Programs</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Francophone Business Support</span>
                      </li>
                    </ul>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/blog/quebec-government-business-grants">
                        Learn More
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* British Columbia Government Programs */}
                <Card className="hover:shadow-lg transition-shadow border-t-4 border-t-green-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-green-700">British Columbia</CardTitle>
                      <Mountain className="w-5 h-5 text-green-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 mb-2">$1.8B</div>
                    <div className="text-sm text-gray-600 mb-4">Provincial Innovation Funding</div>
                    <ul className="space-y-2 text-sm mb-4">
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Innovate BC Programs</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>CleanBC Initiatives</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Asia-Pacific Gateway</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Creative BC Support</span>
                      </li>
                    </ul>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/blog/bc-business-grants-2026">
                        Learn More
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                {/* Alberta Government Programs */}
                <Card className="hover:shadow-lg transition-shadow border-t-4 border-t-orange-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-orange-700">Alberta Government</CardTitle>
                      <Leaf className="w-5 h-5 text-orange-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 mb-2">$2.8B</div>
                    <div className="text-sm text-gray-600 mb-4">Energy Innovation Funding</div>
                    <ul className="space-y-2 text-sm mb-4">
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Alberta Innovates Programs</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Emissions Reduction Alberta</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Economic Diversification</span>
                      </li>
                      <li className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Clean Technology Focus</span>
                      </li>
                    </ul>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/blog/alberta-business-grants-2026">
                        Learn More
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="text-center">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700" asChild>
                  <Link href="/contact?service=provincial-government-grants-expert-help">
                    Get Expert Help with Provincial Government Programs
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Government Grant Categories - CORRECTED URLS */}
        <section id="categories" className="py-20 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <Badge className="mb-4 bg-purple-100 text-purple-800 border-purple-200">
                  Grant Categories
                </Badge>
                <h2 className="text-4xl font-bold text-gray-900 mb-6">
                  Government Grants by Program Type
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Explore government funding opportunities organized by program focus,
                  department, and specific business support objectives.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    icon: <Zap className="w-8 h-8 text-red-600" />,
                    title: "Innovation & R&D",
                    description: "Research, development, and innovation commercialization programs",
                    amount: "$4.2B+",
                    programs: "45+ Programs",
                    color: "red",
                    slug: "canada-innovation-research-development-grants-guide"
                  },
                  {
                    icon: <Factory className="w-8 h-8 text-blue-600" />,
                    title: "Manufacturing & Industry",
                    description: "Advanced manufacturing, productivity, and industrial development",
                    amount: "$3.1B+",
                    programs: "38+ Programs",
                    color: "blue",
                    slug: "canada-manufacturing-industry-grants-guide"
                  },
                  {
                    icon: <Wheat className="w-8 h-8 text-green-600" />,
                    title: "Agriculture & Food",
                    description: "Agricultural innovation, food processing, and agri-business support",
                    amount: "$2.3B+",
                    programs: "32+ Programs",
                    color: "green",
                    slug: "canada-agriculture-agrifood-grants-guide"
                  },
                  {
                    icon: <Users className="w-8 h-8 text-purple-600" />,
                    title: "Employment & Training",
                    description: "Workforce development, job creation, and skills training programs",
                    amount: "$1.9B+",
                    programs: "28+ Programs",
                    color: "purple",
                    slug: "canada-employment-workforce-training-grants-guide"
                  },
                  {
                    icon: <Building className="w-8 h-8 text-orange-600" />,
                    title: "Regional Development",
                    description: "Community economic development and regional growth initiatives",
                    amount: "$2.8B+",
                    programs: "35+ Programs",
                    color: "orange",
                    slug: "canada-regional-economic-development-grants-guide"
                  },
                  {
                    icon: <Award className="w-8 h-8 text-teal-600" />,
                    title: "Clean Technology",
                    description: "Environmental technology, clean energy, and sustainability programs",
                    amount: "$1.2B+",
                    programs: "22+ Programs",
                    color: "teal",
                    slug: "canada-clean-technology-environment-grants-guide"
                  }
                ].map((category, index) => {
                  const colorClasses = {
                    red: "border-red-200 hover:border-red-300",
                    blue: "border-blue-200 hover:border-blue-300",
                    green: "border-green-200 hover:border-green-300",
                    purple: "border-purple-200 hover:border-purple-300",
                    orange: "border-orange-200 hover:border-orange-300",
                    teal: "border-teal-200 hover:border-teal-300"
                  }

                  return (
                    <Card key={index} className={`hover:shadow-lg transition-all ${colorClasses[category.color as keyof typeof colorClasses]}`}>
                      <CardHeader>
                        <div className="flex items-center justify-between mb-2">
                          {category.icon}
                          <Badge variant="outline" className="text-xs">
                            {category.programs}
                          </Badge>
                        </div>
                        <CardTitle className="text-lg">{category.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 text-sm mb-4">{category.description}</p>
                        <div className="text-2xl font-bold text-gray-900 mb-2">{category.amount}</div>
                        <div className="text-sm text-gray-500 mb-4">Available Funding</div>
                        <Button variant="outline" className="w-full" size="sm" asChild>
                          <Link href={`/blog/${category.slug}`}>
                            Explore Programs
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ─── Sprint 6 additions: Decision Support, Timelines & Exclusions ─── */}
        <section className="py-20 bg-white border-t border-b border-gray-150">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto space-y-16">
              
              {/* Exclusion Section (Who should NOT apply) */}
              <div className="bg-red-50/50 rounded-2xl p-8 border border-red-100/50">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  ❌ Who should NOT apply for government funding?
                </h3>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <h4 className="font-bold text-gray-900 mb-2">Unincorporated Sole Proprietorships</h4>
                    <p className="text-sm text-gray-600">
                      Standard business grants and guaranteed expansion loans require you to be a registered corporate entity. Unregistered sole proprietors are excluded from accessing these public funds.
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <h4 className="font-bold text-gray-950 mb-2">Retroactive Operational Expense</h4>
                    <p className="text-sm text-gray-600">
                      Except for tax credits, you cannot claim or get reimbursement for capital, labor, or vendor invoices paid prior to receiving formal application confirmation.
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <h4 className="font-bold text-gray-900 mb-2">Funding Existing Debt</h4>
                    <p className="text-sm text-gray-600">
                      Government programs exist to incentivize active projects, hiring, and market expansion. They are legally barred from funding existing commercial loans or shareholder payouts.
                    </p>
                  </div>
                </div>
              </div>

              {/* Timelines Section */}
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Typical Government Program Timelines</h3>
                <div className="w-full min-w-0 overflow-x-auto border border-gray-200 rounded-xl">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Program Type</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Typical Approval Time</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Payout / Disbursement Schedule</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-150 text-sm text-gray-700">
                      <tr>
                        <td className="px-6 py-4 font-semibold">Federal Wage Subsidies (e.g. CSJ)</td>
                        <td className="px-6 py-4">4 - 6 Weeks (during active intake calls)</td>
                        <td className="px-6 py-4">Reimbursement after project milestones are met</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 font-semibold">Government-Guaranteed Loans (e.g. CSBFP)</td>
                        <td className="px-6 py-4">2 - 4 Weeks (via approved commercial banks)</td>
                        <td className="px-6 py-4">Direct wire/capital account deposit</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-4 font-semibold">Regional Development Scale-Up Funds</td>
                        <td className="px-6 py-4">3 - 6 Months</td>
                        <td className="px-6 py-4">Interest-free loan milestone reimbursements</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Topic Cluster Links */}
              <div className="border-t border-gray-100 pt-10 text-center">
                <h4 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wider">Explore Related Government Guides</h4>
                <div className="flex flex-wrap justify-center gap-4 text-sm">
                  <Link href="/canada/small-business-grants" className="text-red-700 hover:text-red-900 font-medium hover:underline">
                    Canada SME Funding Guide
                  </Link>
                  <span className="text-gray-300">•</span>
                  <Link href="/blog/canada-federal-grants" className="text-red-700 hover:text-red-900 font-medium hover:underline">
                    Federal Grant Directory
                  </Link>
                  <span className="text-gray-300">•</span>
                  <Link href="/blog/canada-startup-funding-grants-guide" className="text-red-700 hover:text-red-900 font-medium hover:underline">
                    Startup Funding Guide
                  </Link>
                  <span className="text-gray-300">•</span>
                  <Link href="/blog/alberta-small-business-grants-guide" className="text-red-700 hover:text-red-900 font-medium hover:underline">
                    Alberta SME Grants
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-white border-t border-gray-100">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Frequently Asked Questions</h2>
              <div className="space-y-6">
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">How much funding can a small business get in Canada?</h3>
                  <p className="text-gray-600">Canadian small businesses can access various funding amounts depending on the program. For example, IRAP offers up to $500K for R&D, while CSBFP provides loan guarantees up to $1M. In total, federal and provincial programs offer over $8B annually for eligible SMEs.</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Are Canadian government grants taxable?</h3>
                  <p className="text-gray-600">Yes, in most cases, Canadian government grants are considered taxable income. They must be reported on your corporate tax return. However, they are often offset by the deductible expenses the grant was used to pay for.</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Can I stack federal and provincial grants?</h3>
                  <p className="text-gray-600">Yes, you can stack federal and provincial grants in Canada, but there are strict 'stacking limits' (usually capping total government funding at 75% to 100% of eligible project costs). You cannot claim the exact same expense twice across different programs.</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">What is the difference between IRAP and SR&ED?</h3>
                  <p className="text-gray-600">IRAP is a proactive grant program that provides funding upfront for technical R&D projects and requires pre-approval. SR&ED is a retroactive tax credit that allows you to claim up to 35% (federal) of eligible R&D expenses incurred in your previous fiscal year.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Get Expert Help CTA Section */}
        <section className="py-20 bg-gradient-to-r from-red-600 to-red-800">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center text-white">
              <h2 className="text-4xl font-bold mb-6">
                Navigate Canada's $12B+ Government Funding Ecosystem with Expert Guidance
              </h2>
              <p className="text-xl text-red-100 mb-8">
                Government grants span multiple departments, agencies, and levels of government. Our specialists understand
                the complex application processes and have secured over $85M in government funding for Canadian businesses.
              </p>
              <div className="bg-white/10 rounded-lg p-6 mb-8">
                <h4 className="font-semibold text-white mb-4">Why Choose Our Government Grant Experts:</h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-red-100">
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>87% success rate with government programs</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Multi-department application expertise</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Federal, provincial, territorial specialists</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Strategic portfolio approach</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Compliance and reporting support</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Government relations and advocacy</span>
                  </div>
                </div>
              </div>
              <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold text-lg px-8 py-4" asChild>
                <Link href="/contact?service=government-grants-expert-help">
                  Get Expert Help with Government Grants
                </Link>
              </Button>
              <p className="text-red-200 text-sm mt-4">
                Free initial consultation • Multi-program specialists • Government relations expertise
              </p>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}
