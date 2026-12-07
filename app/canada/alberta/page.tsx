import { Header } from "@/components/Header"
import EEATBadge from "@/components/blog/EEATBadge"
import { CTRTrap } from "@/components/blog/CTRTrap";
import ShortAnswerBox from "@/components/blog/ShortAnswerBox"
import EligibleCheck from "@/components/blog/EligibleCheck"
import InlineCTA from "@/components/blog/InlineCTA"
import { Footer } from "@/components/Footer"
import { NewsletterSignup } from "@/components/newsletter-signup"
import { GrantComparisonTable } from "@/components/grant-comparison-table"
import { ProvincialProgramsTable } from "@/components/ProvincialProgramsTable"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, DollarSign, Users, TrendingUp } from "lucide-react"
import type { Metadata } from "next"
import type { Grant } from "@/lib/grants-data"
import AutoLink from "@/components/seo/AutoLink"
import ProvincialCityMesh from "@/components/pseo/ProvincialCityMesh"
import { VideoBriefingEmbed } from "@/components/videos/VideoBriefingEmbed"

export const metadata: Metadata = {
    title: "$10K–$150K+ Alberta Innovates & Small Business Grants (2026 Guide)",
    description:
        "Access Alberta business grants: Alberta Innovates Venture Development Grant (up to $150K, replacing closed Vouchers), Export Expansion, and PrairiesCan funding. Check eligibility in 2 min.",
    keywords:
        "Alberta business grants, Alberta government funding, provincial grants Alberta, Alberta Innovates Venture Development Grant, startup funding Edmonton Calgary",
    alternates: {
        canonical: "https://www.fsidigital.ca/canada/alberta",
    },
}

const albertaGrants: Grant[] = [
    {
        id: "ab-venture-development",
        name: "Alberta Innovates Venture Development Grant",
        fundingMin: 25000,
        fundingMax: 150000,
        eligibility: ["Tech SMEs in Alberta", "Commercialization & R&D projects"],
        deadline: "Ongoing intake cycles",
        applicationLink: "https://albertainnovates.ca/programs/",
        description:
            "Consolidated commercialization grant up to $150,000 from Alberta Innovates (officially replaced the closed Micro-Voucher, Voucher, Digital Traction, and Product Demonstration streams effective May 29, 2026).",
        country: "Canada",
        region: "Alberta",
        category: "Technology",
        agency: "Alberta Innovates",
        status: "Active",
        tags: ["Innovation", "Technology", "Commercialization"],
        requirements: ["Technical commercialization plan", "Milestone budget"],
        lastUpdated: "2026-06-01"
    },
    {
        id: "ab-cares",
        name: "CARES Program",
        fundingMin: 10000,
        fundingMax: 50000,
        eligibility: ["Non-profits", "Municipalities", "Regional alliances"],
        deadline: "Closed",
        applicationLink: "https://www.alberta.ca/community-and-regional-economic-support-program.aspx",
        description:
            "Regional development funding up to $50,000 for Alberta communities, municipal alliances, and non-profits fostering local economic growth.",
        country: "Canada",
        region: "Alberta",
        category: "Community",
        agency: "Government of Alberta",
        status: "Closed",
        tags: ["Economic Development", "Community"],
        requirements: ["Impact assessment"],
        lastUpdated: "2026-01-01"
    },
    {
        id: "ab-export",
        name: "Alberta Export Expansion Program",
        fundingMin: 5000,
        fundingMax: 25000,
        eligibility: ["Export-ready companies", "Alberta businesses"],
        deadline: "First-come, first-served",
        applicationLink: "https://www.alberta.ca/alberta-export-expansion-program.aspx",
        description:
            "Export market grant up to $25,000 covering international trade show participation, travel, and international market development for Alberta businesses.",
        country: "Canada",
        region: "Alberta",
        category: "Export",
        agency: "Government of Alberta",
        status: "Active",
        tags: ["Export", "Marketing"],
        requirements: ["Export plan", "Travel budget"],
        lastUpdated: "2026-01-01"
    },
    {
        id: "ab-vouchers-closed",
        name: "Alberta Innovates Vouchers & Digital Traction (Closed)",
        fundingMin: 10000,
        fundingMax: 100000,
        eligibility: ["Closed May 29, 2026 — consolidated into Venture Development Grant"],
        deadline: "Closed",
        applicationLink: "https://albertainnovates.ca/programs/",
        description:
            "Legacy Micro-Voucher, Innovation Voucher, and Digital Traction streams halted new applications on May 29, 2026 and were replaced by the Alberta Innovates Venture Development Grant (up to $150,000).",
        country: "Canada",
        region: "Alberta",
        category: "Technology",
        agency: "Alberta Innovates",
        status: "Closed",
        tags: ["Software", "Startup", "Legacy"],
        requirements: ["Closed to new applicants"],
        lastUpdated: "2026-05-29"
    },
]

export default function AlbertaGrantsPage() {
    const schema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": "https://www.fsidigital.ca/canada/alberta",
                "url": "https://www.fsidigital.ca/canada/alberta",
                "name": "$10K–$150K+ Alberta Innovates & Small Business Grants (2026 Guide)",
                "description": "Access Alberta business grants: Alberta Innovates Venture Development Grant (up to $150K), Export Expansion, and PrairiesCan funding. Check eligibility in 2 min.",
                "inLanguage": "en-CA"
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "Home",
                        "item": "https://www.fsidigital.ca"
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
                        "name": "Alberta",
                        "item": "https://www.fsidigital.ca/canada/alberta"
                    }
                ]
            },
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": "What is the best Alberta grant for early-stage tech startups in Calgary or Edmonton?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "Following Alberta Innovates' May 29, 2026 consolidation that closed the legacy Micro-Voucher, Voucher, and Digital Traction streams, the primary entry point is the Alberta Innovates Venture Development Grant (up to $150,000)."
                        }
                    },
                    {
                        "@type": "Question",
                        "name": "How does Alberta Innovates compare to federal NRC-IRAP?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "NRC-IRAP is federal and funds internal technical R&D payroll, whereas the Alberta Innovates Venture Development Grant supports provincial commercialization and product validation milestones. Sophisticated Alberta tech companies frequently stack both under applicable federal/provincial stacking limits."
                        }
                    },
                    {
                        "@type": "Question",
                        "name": "Does Alberta have funding for agriculture and agri-food businesses?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "Yes — Alberta is a national leader in agri-food funding. The Sustainable Canadian Agricultural Partnership (Sustainable CAP), Agri-Processing Investment Tax Credit, and Alberta Innovates Agri-Food streams provide millions in capital and innovation funding."
                        }
                    },
                    {
                        "@type": "Question",
                        "name": "What is PrairiesCan and what programs does it offer in Alberta?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "PrairiesCan is the federal regional development agency for Alberta, Saskatchewan, and Manitoba. Its Business Scale-up and Productivity (BSP) program provides interest-free repayable contributions for scaling companies."
                        }
                    }
                ]
            }
        ]
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
            />
            <Header />

            <main className="container mx-auto px-4 py-12">
                <div className="max-w-6xl mx-auto">
                    {/* Hero Section */}
                    <div className="text-center mb-12">
                        <div className="flex items-center justify-center gap-2 mb-4">
                            <MapPin className="h-6 w-6 text-primary" />
                            <Badge variant="secondary" className="bg-primary/10 text-primary">
                                Alberta Provincial Funding
                            </Badge>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">$10K–$100K+ Alberta Business Grants (2026)</h1>
                        <div className="mt-6">
                            <CTRTrap />
                        </div>

            <div className="mt-8 mb-4 text-left">
              <ShortAnswerBox
                question="What government grants are available for Alberta businesses in 2026?"
                content="Alberta businesses can access Alberta Innovates grants ($50K–$5M for tech and energy innovation), the Alberta Enterprise Corporation (venture capital for tech startups), Ag-Info Centre funding for agriculture, the Technology Innovation and Emissions Reduction (TIER) fund for industrial decarbonization, and PrairiesCan federal economic development contributions. Combined with federal IRAP and SR&ED programs, Alberta remains one of the highest-funded provinces for energy-tech and agri-tech businesses."
              />
            </div>
            <div className="flex justify-center mb-4">
              <EEATBadge authorName="Ashwani K." authorImage="/author-ashwani.jpg" date="2026-02-09" />
            </div>
            <div className="mt-8 mb-4 text-left">
              
            </div>
            <div className="flex justify-center mb-4">
              
            </div>
                        
                        <div className="mt-4">
                            
                        </div>
                        <div className="mt-4 mb-8 flex justify-center">
                            
                        </div>
                        <div className="mt-8 mb-8 text-left">
                            <EligibleCheck />
                            <VideoBriefingEmbed
                              videoSrc="/videos/reels/alberta-business-grants.mp4"
                              poster="/videos/posters/alberta-business-grants.jpg"
                              title="Alberta Business Grants & Tech Innovation Funds (2026)"
                              duration="0:58"
                              topic="Alberta Business Grants"
                              keyTakeaways={[
                                "Alberta Innovates Venture Development Grant provides up to $150,000 (consolidated May 29, 2026, replacing closed Vouchers & Digital Traction)",
                                "Active federal CSBFP loans & BDC LIFT replace closed CDAP digital streams for software upgrades",
                                "Calgary and Edmonton startups qualify for PrairiesCan Regional Innovation allocations"
                              ]}
                              ctaText="Check Your Alberta Grant Eligibility →"
                              ctaHref="/calculator?region=alberta"
                              guideAnchorText="Explore Alberta Small Business Grants Guide"
                              guideAnchorHref="/canada/alberta"
                            />
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid md:grid-cols-3 gap-6 mb-12">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Available Funding</CardTitle>
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-primary">$150M+</div>
                                <p className="text-xs text-muted-foreground">Annual provincial programs</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Active Programs</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-primary">20+</div>
                                <p className="text-xs text-muted-foreground">Provincial grant programs</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-primary">30%</div>
                                <p className="text-xs text-muted-foreground">Average approval rate</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Grant Comparison Table */}
                    <div id="programs" className="mb-12 scroll-mt-28">
                        <GrantComparisonTable
                            grants={albertaGrants}
                            title="Alberta Business Grants Comparison"
                        />
                    </div>

                    {/* Content Sections */}

                    <div className="mb-12">
                        <InlineCTA
                            title="Need Strategy for Alberta Grants?"
                            description="Our specialists can help you navigate Alberta's provincial programs."
                            buttonText="Get Funding Assistance"
                            buttonLink="/contact"
                        />
                    </div>
                    <div className="grid lg:grid-cols-3 gap-8 mb-12">
                        <div className="lg:col-span-2 space-y-8">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Alberta Business Grant Opportunities</CardTitle>
                                </CardHeader>
                                <CardContent className="prose max-w-none">
                                    <p>
                                        Alberta's funding landscape is heavily driven by Alberta Innovates, focusing on technology, energy, agriculture, and health. The province is actively diversifying its economy and offers various incentives to support this goal.
                                    </p>

                                    <h3>Key Alberta Grant Programs</h3>
                                    <ul>
                                        <li>
                                            <strong>Alberta Innovates Vouchers</strong> - Funding for technology development and testing
                                        </li>
                                        <li>
                                            <strong>Alberta Export Expansion Program</strong> - Support for international travel and marketing
                                        </li>
                                        <li>
                                            <strong>CAP - Canadian Agricultural Partnership</strong> - Funding for agriculture businesses (Federal-Provincial)
                                        </li>
                                        <li>
                                            <strong>Alberta Jobs Now</strong> - Grants for hiring and training
                                        </li>
                                    </ul>

                                    <h3>Eligibility Requirements</h3>
                                    <p>
                                        Common requirements for Alberta grants include:
                                    </p>
                                    <ul>
                                        <li>Incorporation in Alberta</li>
                                        <li>Physical presence in the province</li>
                                        <li>Focus on innovation or export growth</li>
                                        <li>Financial viability and matching funds</li>
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <NewsletterSignup variant="sidebar" />

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Related Resources</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 text-sm">
                                        <a href="/canada/british-columbia" className="block text-primary hover:underline">
                                            BC Business Grants
                                        </a>
                                        <a href="/canada/saskatchewan" className="block text-primary hover:underline">
                                            Saskatchewan Funding
                                        </a>
                                        <a href="/canada/government-grants" className="block text-primary hover:underline">
                                            Federal Canadian Grants
                                        </a>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Deep Content Section */}
                    <div className="max-w-4xl mx-auto space-y-10 mb-12">

                        <Card>
                            <CardHeader><CardTitle className="text-xl">Alberta Innovates — The Centre of Alberta&apos;s Innovation Funding</CardTitle></CardHeader>
                            <CardContent className="text-gray-700 space-y-4">
                                <p className="leading-relaxed">Alberta Innovates is the province&apos;s primary innovation funding agency, investing over $200M annually into Alberta businesses, researchers, and entrepreneurs. Unlike federal programs (IRAP, SR&ED) which are available nationwide, Alberta Innovates programs are exclusively for Alberta-based businesses and researchers, and are designed to accelerate the province&apos;s economic diversification beyond oil and gas.</p>
                                <ProvincialProgramsTable
                                    headers={["Program", "Amount", "Best For", "Status"]}
                                    rows={[
                                        ["Venture Development Grant", "Up to $150K", "Tech SMEs — consolidated May 29, 2026, replacing closed Micro-Voucher, Voucher, Digital Traction, and Product Demonstration streams", "Active — verify current intake window"],
                                        ["Agri-Innovation Program", "$50K–$500K", "AgTech businesses developing precision agriculture, food safety, or sustainability tech", "Annual intake — check albertainnovates.ca"],
                                        ["Health Innovation Program", "$50K–$1M", "Health technology companies, digital health platforms, medical device startups", "Seasonal / targeted calls"],
                                        ["Energy Innovation Program", "$100K–$5M", "Clean energy, carbon capture, emission reduction, energy storage innovation", "Competitive intake"],
                                        ["AI & Data Innovation Streams", "$50K–$250K", "Alberta businesses applying AI/ML to industry challenges (agriculture, energy, health)", "Verify current portal status"],
                                        ["Legacy Vouchers & Micro-Vouchers", "$10K–$100K", "Formerly supported external service provider R&D quotes; new intake halted May 29, 2026", "Closed (Replaced by Venture Development Grant)"],
                                    ]}
                                />
                                <p className="text-sm text-gray-600 leading-relaxed"><strong>Program Update:</strong> Effective May 29, 2026, Alberta Innovates closed six legacy programs—including Micro-Vouchers, Innovation Vouchers, and Digital Traction—and consolidated commercialization support into the <strong>Venture Development Grant</strong> (up to $150,000). Always confirm active guidelines at <a href="https://albertainnovates.ca/programs/" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">albertainnovates.ca</a>.</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader><CardTitle className="text-xl">Alberta&apos;s Economic Diversification Programs — Beyond Oil &amp; Gas</CardTitle></CardHeader>
                            <CardContent className="text-gray-700 space-y-4">
                                <p className="leading-relaxed">Alberta&apos;s government actively funds economic diversification through a set of programs designed to help the province move beyond its historical dependence on oil and gas revenues. These programs are particularly well-funded during commodity price downturns when the provincial government prioritizes diversification spending.</p>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {[
                                        { name: "Alberta Export Expansion Program (AEEP)", amount: "$5K–$25K", desc: "Non-repayable grants for Alberta businesses pursuing international markets. Covers 50% of eligible costs: trade show participation, international travel, translation, certification for foreign markets, and market research. Particularly well-suited for manufacturers, agri-food companies, and technology firms entering U.S. or Asian markets.", apply: "alberta.ca/aeep" },
                                        { name: "Agri-Food Hub and Trade Centre", amount: "Varies", desc: "Alberta government initiative to position Alberta as North America&apos;s agri-food hub. Supports food processing businesses, value-added agriculture, and agri-food export companies through infrastructure grants, market access support, and business development funding.", apply: "agriculture.alberta.ca" },
                                        { name: "Film and Television Tax Credit", amount: "22–30% of eligible costs", desc: "Alberta Film and Television Tax Credit for productions shot in Alberta. 22% base credit; 5% bonus for productions in designated areas. Supports film studios, production companies, and streaming content producers choosing Alberta locations over other provinces.", apply: "alberta.ca/film" },
                                        { name: "Tourism Levy Rebate Programs", amount: "Varies", desc: "Alberta Tourism supports tourism operators, accommodations, and visitor experience businesses through rebate programs, marketing co-op funding, and destination development grants. Particularly active in supporting rural and First Nations tourism development.", apply: "tpr.alberta.ca" },
                                    ].map(({ name, amount, desc, apply }) => (
                                        <div key={name} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                            <div className="font-semibold text-blue-900 text-sm mb-1">{name}</div>
                                            <div className="text-xs text-green-700 font-medium mb-1">💰 {amount}</div>
                                            <div className="text-xs text-gray-600 mb-1 leading-relaxed">{desc}</div>
                                            <div className="text-xs text-gray-500">{apply}</div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader><CardTitle className="text-xl">Federal Programs Available in Alberta — Stacking with Provincial Grants</CardTitle></CardHeader>
                            <CardContent className="text-gray-700 space-y-3">
                                <p className="leading-relaxed text-sm">Alberta businesses can access federal programs on top of provincial grants — a strategy called &quot;grant stacking.&quot; Most programs permit stacking as long as total government funding does not exceed 75–100% of eligible project costs. These federal programs are particularly active in Alberta given the province&apos;s energy and agriculture sectors:</p>
                                <div className="grid sm:grid-cols-3 gap-3">
                                    {[
                                        { prog: "NRC-IRAP", val: "Up to $50K+", note: "Industrial R&D support for SMEs; IRAP advisors in Calgary and Edmonton" },
                                        { prog: "SR&ED Tax Credit", val: "15–35% refundable", note: "Federal + provincial R&D tax credits can be combined with Alberta Innovates grants" },
                                        { prog: "CSBFP Loans", val: "Up to $1.15M", note: "Government-guaranteed business loans for equipment and leasehold improvements" },
                                        { prog: "BDC Financing", val: "Flexible", note: "BDC offices in Calgary and Edmonton specialize in growth-stage Alberta businesses" },
                                        { prog: "WD (PrairiesCan)", val: "$25K–$5M", note: "Western Economic Diversification fund supports Alberta manufacturers and exporters" },
                                        { prog: "CSBFP & BDC Tech Financing", val: "Up to $150K+ intangibles", note: "Active digital/software alternatives after federal CDAP (Boost & Grow Online) closed to new applicants" },
                                    ].map(({ prog, val, note }) => (
                                        <div key={prog} className="bg-gray-50 rounded p-3 border border-gray-200">
                                            <div className="font-semibold text-gray-900 text-xs mb-1">{prog}</div>
                                            <div className="text-xs text-green-700 font-medium mb-1">{val}</div>
                                            <div className="text-xs text-gray-600">{note}</div>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs text-gray-500 leading-relaxed"><strong>Key insight:</strong> PrairiesCan (formerly Western Diversification) is the regional development agency for Alberta and has offices in Calgary and Edmonton. For projects over $250K, PrairiesCan offers some of the most accessible large-grant funding available to Alberta businesses outside of Alberta Innovates.</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-red-50 border-red-100">
                            <CardHeader><CardTitle className="text-xl text-red-900">5 Mistakes Alberta Businesses Make When Applying for Provincial Grants</CardTitle></CardHeader>
                            <CardContent className="text-red-900 space-y-3">
                                {[
                                    { n: "1", m: "Applying Under Retired Alberta Innovates Voucher Names", d: "On May 29, 2026, Alberta Innovates closed legacy Micro-Voucher, Voucher, and Digital Traction applications and consolidated support into the Venture Development Grant (up to $150K). Check current Venture Development Grant milestone requirements before drafting third-party service budgets." },
                                    { n: "2", m: "Missing the PrairiesCan (WD) Application Window for Capital Projects", d: "PrairiesCan funding for capital projects (equipment, facilities, market expansion) has competitive intakes with announced deadlines. Alberta businesses frequently discover PrairiesCan programs after the intake has closed and wait 12+ months for the next intake. Sign up for PrairiesCan mailing lists and monitor prairiescan.gc.ca quarterly." },
                                    { n: "3", m: "Not Leveraging SR&ED Credits Alongside Alberta Innovates Grants", d: "SR&ED (Scientific Research and Experimental Development) tax credits are available to Alberta businesses doing eligible R&D work alongside Alberta Innovates commercialization support. Many recipients overlook SR&ED coordination (net of provincial assistance rules). Engage a qualified R&D tax specialist when claiming eligible expenses." },
                                    { n: "4", m: "Underestimating the AEEP Application Competitiveness", d: "The Alberta Export Expansion Program is popular and oversubscribed in Q1 and Q4 (around trade show season). Businesses that apply after attending an international trade show cannot claim retroactive costs — AEEP approval must precede the export activity. Apply 60–90 days before your planned international market development activity." },
                                    { n: "5", m: "Overlooking Alberta Jobs Now and Workforce Development Grants", d: "Alberta&apos;s workforce development programs (covering training costs, wage subsidies for new hires, upskilling grants) are substantially underutilized by growing businesses. For businesses hiring in Alberta, the combination of provincial training grants and federal Canada Job Grant can cover 50–100% of employee training costs — a significant operating expense reduction most companies miss." },
                                ].map(({ n, m, d }) => (
                                    <div key={n} className="bg-white rounded-lg p-4 border border-red-200">
                                        <div className="font-semibold text-red-900 mb-1 text-sm">{n}. {m}</div>
                                        <p className="text-xs text-red-800 leading-relaxed">{d}</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">FAQ: Alberta Business Grants 2026</h2>
                            <div className="space-y-4">
                                {[
                                    { q: "What is the most accessible Alberta government grant for SMEs?", a: "The Alberta Export Expansion Program (AEEP) covers 50% of eligible international market development costs up to $25K. For technology commercialization, the consolidated Alberta Innovates Venture Development Grant (up to $150K, replacing closed Micro-Voucher and Voucher streams as of May 29, 2026) is the core entry point." },
                                    { q: "Can a startup less than 1 year old get Alberta business grants?", a: "Many direct Alberta grants favor incorporated businesses with commercial traction. However, early-stage tech founders can explore the Alberta Innovates Venture Development Grant (note legacy Digital Traction & Vouchers closed May 29, 2026) alongside ecosystem support from Startup Edmonton, Platform Calgary, and PrairiesCan partners." },
                                    { q: "Does Alberta have grants for agricultural businesses?", a: "Yes — Alberta has one of Canada's most comprehensive agri-business funding ecosystems. Alberta Innovates runs dedicated Agri-Innovation funding alongside federal Sustainable CAP programs, the Agri-Food Hub and Trade Centre, and Agriculture Financial Services Corporation (AFSC) lending." },
                                    { q: "What is PrairiesCan and how does it help Alberta businesses?", a: "PrairiesCan (Prairies Economic Development Canada) is the federal regional development agency for Alberta, Saskatchewan, and Manitoba — formerly called Western Economic Diversification (WD). It provides grants and repayable contributions for business growth, innovation, and economic development, including Business Scale-Up and Productivity." },
                                    { q: "Are Alberta Innovates Innovation Vouchers and Micro-Vouchers still open?", a: "No. Effective May 29, 2026, Alberta Innovates closed six legacy streams—including Micro-Vouchers ($10K), Innovation Vouchers ($100K), and Digital Traction—consolidating funding into the new Venture Development Grant (up to $150,000). Pre-existing signed agreements continue under their original terms; check current Venture Development timelines on albertainnovates.ca." },
                                    { q: "Can Alberta businesses combine provincial grants with federal grants?", a: "Yes — Alberta businesses can stack provincial and federal grants on the same project, provided total government support stays within applicable stacking limits (typically 50–75% of eligible costs). Common combinations include Alberta Innovates Venture Development Grant + IRAP or SR&ED credits and AEEP + CanExport/EDC support." },
                                    { q: "Are there Alberta grants for hiring employees?", a: "Yes — Alberta Jobs Now provides wage subsidies of 25–50% for new hires (up to $25K per employee) for Alberta businesses in target industries. The federal Canada Job Grant covers up to 67% of eligible employee training costs (with provincial top-up). WorkBC (and Alberta equivalent programs) support apprenticeship training. For businesses in technology or advanced manufacturing, the combination of Jobs Now + Canada Job Grant can substantially reduce labor costs during growth phases." },
                                    { q: "What industries get the most Alberta grant funding?", a: "Alberta Innovates&apos; total funding allocation by sector (2024): Energy and environmental technology (32%), Health and life sciences (24%), Agriculture and food (18%), Digital technology (15%), Other (11%). This reflects Alberta&apos;s strategic priorities and means energy-adjacent startups (clean energy, carbon management, oilfield technology) and health tech companies receive the most per-capita funding. Digital businesses in Calgary or Edmonton that can demonstrate connections to Alberta&apos;s traditional industries (energy, agriculture) often perform better in Alberta Innovates applications than pure SaaS or consumer tech businesses." },
                                ].map((item, i) => (
                                    <Card key={i}><CardContent className="pt-5">
                                        <div className="font-semibold text-gray-900 mb-2 text-sm">{item.q}</div>
                                        <div className="text-gray-600 text-xs leading-relaxed">{item.a}</div>
                                    </CardContent></Card>
                                ))}
                            </div>
                        </div>

                    </div>

                    {/* Internal Linking Mesh: Hub-to-Spoke City Directories */}
                    <ProvincialCityMesh provinceSlug="ab" provinceName="Alberta" />

                    {/* Newsletter CTA */}
                    <div className="mb-8">
                        <NewsletterSignup
                            title="Get Alberta Grant Updates"
                            description="Stay informed about new Alberta business grants and funding opportunities"
                        />
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
