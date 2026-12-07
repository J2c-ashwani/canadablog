import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { NewsletterSignup } from "@/components/newsletter-signup"
import { GrantComparisonTable } from "@/components/grant-comparison-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, DollarSign, Users, TrendingUp, CheckCircle2, AlertTriangle, Layers } from "lucide-react"
import type { Metadata } from "next"
import type { Grant } from "@/lib/grants-data"
import ShortAnswerBox from "@/components/blog/ShortAnswerBox"
import EEATBadge from "@/components/blog/EEATBadge"
import EligibleCheck from "@/components/blog/EligibleCheck"
import { VideoBriefingEmbed } from "@/components/videos/VideoBriefingEmbed"
import Link from "next/link"

export const metadata: Metadata = {
    title: "Agriculture Grants & Startup Funding Canada 2026: Sustainable CAP & AAFC Guide",
    description:
        "Authoritative 2026 Canadian guide to $3.5B Sustainable CAP grants, AAFC AgriInnovate (up to $5M interest-free repayable), Agricultural Clean Technology (ACT), FCC Young Farmer Loans (up to $2M), and provincial EFP cost-shares.",
    keywords:
        "Agriculture grants Canada 2026, agritech funding Canada, Sustainable CAP, AgriInnovate $5M, FCC Young Farmer Loan $2M, food processing grants",
    alternates: {
        canonical: "https://www.fsidigital.ca/canada/agriculture-startup-funding",
    },
}

const agriGrants: Grant[] = [
    {
        id: "ag-agriinnovate",
        name: "AAFC AgriInnovate Program",
        fundingMin: 100000,
        fundingMax: 5000000,
        eligibility: ["For-profit agribusinesses", "AgTech & food processors in Canada"],
        deadline: "Rolling",
        applicationLink: "https://agriculture.canada.ca/en/programs/agriinnovate",
        description: "Interest-free repayable contributions (up to $5M) to commercialize, adopt, or scale innovative clean-tech and agricultural technologies.",
        country: "Canada",
        region: "Federal",
        category: "Innovation",
        agency: "AAFC",
        status: "Active",
        tags: ["Interest-Free Loan", "Commercialization"],
        requirements: ["Detailed business case", "40%–50% cost-share capacity", "Repayment capacity"],
        lastUpdated: "2026-07-01"
    },
    {
        id: "ag-act",
        name: "Agricultural Clean Technology (ACT) Program",
        fundingMin: 25000,
        fundingMax: 2000000,
        eligibility: ["Primary producers", "Value-added agri-processors"],
        deadline: "Intake Windows",
        applicationLink: "https://agriculture.canada.ca/en/programs/agricultural-clean-technology-adoption-stream",
        description: "Non-repayable contributions supporting adoption of grain dryers, precision fertilizer tech, green heating, and clean energy equipment.",
        country: "Canada",
        region: "Federal",
        category: "Clean Energy & Climate",
        agency: "AAFC",
        status: "Active",
        tags: ["Clean Tech", "Equipment Grant"],
        requirements: ["Verified emissions/energy reduction", "Vendor quotes before install"],
        lastUpdated: "2026-07-01"
    },
    {
        id: "ag-agriscience-marketing",
        name: "AAFC AgriScience & AgriMarketing Streams",
        fundingMin: 50000,
        fundingMax: 5000000,
        eligibility: ["AgTech R&D", "Industry associations & agri-exporters"],
        deadline: "Rolling / Intakes",
        applicationLink: "https://agriculture.canada.ca/en/programs/agriscience",
        description: "Applied R&D science clusters/projects and international market export promotion cost-shares under Sustainable CAP.",
        country: "Canada",
        region: "Federal",
        category: "R&D & Export",
        agency: "AAFC",
        status: "Active",
        tags: ["Applied R&D", "Export"],
        requirements: ["Research institution partner or SME export readiness"],
        lastUpdated: "2026-07-01"
    },
    {
        id: "ag-fcc-young-farmer",
        name: "FCC Young Farmer & Young Entrepreneur Loan",
        fundingMin: 100000,
        fundingMax: 2000000,
        eligibility: ["Qualified agricultural producers under age 40"],
        deadline: "Ongoing",
        applicationLink: "https://www.fcc-fac.ca/en/financing/young-farmer-loan",
        description: "Preferential-rate loans up to $2,000,000 with zero loan processing fees to purchase farmland, quota, herd, equipment, or shareholdings.",
        country: "Canada",
        region: "Federal",
        category: "Loans",
        agency: "Farm Credit Canada (FCC)",
        status: "Active",
        tags: ["Under 40", "Land & Equipment"],
        requirements: ["Producer under 40 with qualifying farm cash-flow plan"],
        lastUpdated: "2026-07-01"
    },
    {
        id: "ag-sustainable-cap-prov",
        name: "Sustainable CAP Provincial Cost-Share Intakes",
        fundingMin: 5000,
        fundingMax: 250000,
        eligibility: ["Primary farms", "Food & beverage processors (By Province)"],
        deadline: "Seasonal Windows",
        applicationLink: "https://agriculture.canada.ca/en/department/initiatives/sustainable-canadian-agricultural-partnership",
        description: "Province-administered 35%–75% cost-share grants (e.g., RALP, SCAP Processing, Farm Safety, Irrigation) requiring an Environmental Farm Plan.",
        country: "Canada",
        region: "Provincial Cost-Shared",
        category: "Agriculture",
        agency: "Federal-Provincial (60/40)",
        status: "Active",
        tags: ["EFP Required", "Cost-Share Grant"],
        requirements: ["Completed Environmental Farm Plan (EFP)", "Premises ID"],
        lastUpdated: "2026-07-01"
    },
]

export default function AgricultureGrantsPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Header />

            <main className="container mx-auto px-4 py-12">
                <div className="max-w-6xl mx-auto">
                    {/* Hero Section */}
                    <div className="text-center mb-12">
                        <div className="flex items-center justify-center gap-2 mb-4">
                            <Users className="h-6 w-6 text-primary" />
                            <Badge variant="secondary" className="bg-primary/10 text-primary">
                                Agriculture &amp; Agri-Food Funding Canada
                            </Badge>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                            Agriculture Grants &amp; Startup Funding Canada 2026
                        </h1>
                        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                            How primary producers, agritech innovators, and food processors stack $3.5B Sustainable CAP cost-share grants, AAFC AgriInnovate ($5M interest-free), Agricultural Clean Technology, FCC Young Farmer Loans ($2M), and SR&amp;ED R&amp;D credits.
                        </p>
                    </div>

                    {/* EEAT Components */}
                    <div className="mb-8 space-y-3 max-w-3xl mx-auto">
                      <ShortAnswerBox 
                        content="Canadian farms, agritech startups, and value-added food processors draw from three coordinated buckets under the 2023–2028 $3.5 billion Sustainable Canadian Agricultural Partnership (Sustainable CAP): provincial cost-share grants (covering 35%–75% of on-farm, processing, and biosecurity upgrades), federal AAFC AgriInnovate interest-free repayable contributions up to $5M per project (commercialization & adoption—typically paired with 40%–50% recipient share), Agricultural Clean Technology grants, and FCC Young Farmer Loans up to $2M for operators under 40."
                        ctaText="Check whether your farm, processor, or AgTech startup qualifies"
                        ctaHref="/calculator?industry=agriculture"
                        ctaContext="agri-pilot"
                      />
                      <EEATBadge authorName="Ashwani K." authorImage="/author-ashwani.jpg" date="2026-07-01" />
                      <EligibleCheck />
                      <VideoBriefingEmbed
                        videoSrc="/videos/reels/agri-food-canada-grants.mp4"
                        poster="/videos/posters/agri-food-canada-grants.jpg"
                        title="Agri-Food, Agriculture & Processing Funding: Sustainable CAP & AAFC ($3.5B)"
                        duration="0:58"
                        topic="Agri-Food Canada Grants"
                        keyTakeaways={[
                          "AgriInnovate delivers up to $5M in interest-free repayable capital for commercial agritech adoption",
                          "Sustainable CAP allocates $2.5B to provincial cost-share programs requiring an Environmental Farm Plan",
                          "FCC Young Farmer Loans offer producers under 40 up to $2M with zero loan processing fees"
                        ]}
                        ctaText="Check Agri-Food Funding Eligibility in 60s →"
                        ctaHref="/calculator?industry=agriculture"
                        guideAnchorText="Jump to Sustainable CAP Stacking Strategy"
                        guideAnchorHref="#sustainable-cap-architecture"
                      />
                    </div>

                    {/* Stats Grid */}
                    <div className="grid md:grid-cols-4 gap-5 mb-12">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Sustainable CAP Pool</CardTitle>
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-primary">$3.5B</div>
                                <p className="text-xs text-muted-foreground">2023–2028 Federal-Provincial Framework</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">AAFC AgriInnovate</CardTitle>
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-primary">Up to $5M</div>
                                <p className="text-xs text-muted-foreground">Interest-free repayable contribution</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">FCC Young Farmer</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-primary">Up to $2M</div>
                                <p className="text-xs text-muted-foreground">Under-40 producers • $0 processing fee</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Prerequisite Gate</CardTitle>
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-primary">EFP + PID</div>
                                <p className="text-xs text-muted-foreground">Environmental Farm Plan &amp; Premises ID</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Grant Comparison Table */}
                    <div className="mb-12">
                        <GrantComparisonTable
                            grants={agriGrants}
                            title="2026 Canadian Agriculture Grants &amp; Financing Matrix"
                        />
                    </div>

                    {/* Deep Practitioner Content Sections */}
                    <div className="grid lg:grid-cols-3 gap-8 mb-12">
                        <div className="lg:col-span-2 space-y-8">
                            <Card id="sustainable-cap-architecture">
                                <CardHeader>
                                    <CardTitle className="text-2xl">1. How the $3.5B Sustainable CAP Framework Actually Splits Capital</CardTitle>
                                </CardHeader>
                                <CardContent className="prose max-w-none text-slate-700">
                                    <p>
                                        The <strong>Sustainable Canadian Agricultural Partnership (Sustainable CAP)</strong> replaced the legacy 2018–2023 Canadian Agricultural Partnership with a five-year <strong>$3.5 billion mandate running from April 1, 2023 through March 31, 2028</strong>. Before drafting an application, founders and farm operators must understand the jurisdictional split—because knocking on a federal AAFC door for a provincial cost-share tractor attachment or barn retrofit wastes critical intake windows:
                                    </p>
                                    <ul>
                                        <li><strong>$1.0 Billion Federal-Only Programs (Delivered directly by AAFC):</strong> Dedicated to national-scale commercialization, science, trade advocacy, and traceability across five flagship tracks: <strong>AgriInnovate</strong>, <strong>AgriScience</strong>, <strong>AgriMarketing</strong>, <strong>AgriAssurance</strong>, and <strong>AgriCompetitiveness</strong> (plus AgriDiversity for underrepresented groups). Minimum budgets generally start at $100K+ and favour proven incorporated agribusinesses, AgTech scale-ups, or national industry associations.</li>
                                        <li><strong>$2.5 Billion Federal-Provincial-Territorial Cost-Shared Programs (60% Federal / 40% Provincial):</strong> This is where the vast majority of active farm-gate grants ($5,000 to $250,000 per farm or plant) sit. Provinces administer their own application portals and seasonal intake windows—for instance, Ontario Soil and Crop Improvement Association (OSCIA) / OMAFA intakes in Ontario, <strong>Resilient Agricultural Landscape Program (RALP)</strong> and Results Driven Agriculture Research (RDAR) in Alberta, Saskatchewan's Ministry of Agriculture programs, MAPAQ Prime-Vert in Quebec, and BC Ministry of Agriculture cost-share tracks.</li>
                                    </ul>
                                    <p>
                                        <strong>Why many farm startups miss out:</strong> AAFC national websites link primarily to the $1B federal tracks (where minimum project sizes exceed small startup budgets), while 90% of accessible non-repayable cash grants for farm infrastructure, pasture management, cold storage, wash/pack lines, and processing efficiency live inside provincial Sustainable CAP portals operating on rolling spring, summer, or fall cohorts.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-2xl">2. Decoding AAFC Flagship Tracks: AgriInnovate vs. ACT vs. AgriScience</CardTitle>
                                </CardHeader>
                                <CardContent className="prose max-w-none text-slate-700">
                                    <h3>AAFC AgriInnovate ($100K – $5M Interest-Free Repayable Contribution)</h3>
                                    <p>
                                        Contrary to recycled blog posts calling AgriInnovate a &quot;$10M free grant,&quot; <strong>AgriInnovate is a conditionally or unconditionally repayable, interest-free contribution capped at up to $5 million per project</strong> (typically funding up to 50% of eligible commercialization or commercial-scale technology adoption costs, meaning your firm funds the matching balance via cash, equity, or commercial loans). Repayment generally runs interest-free over 5–10 years after project completion. Ideal fits include deploying automated optical sorters in a fruit packinghouse, scaling controlled-environment vertical farming systems first-in-market in Canada, or installing novel anaerobic digestion and precision robotics in agri-processing.
                                    </p>

                                    <h3>Agricultural Clean Technology (ACT) Program</h3>
                                    <p>
                                        Separately from AgriInnovate, AAFC's <strong>Agricultural Clean Technology Program</strong> provides non-repayable grant contributions across two distinct lanes: the <strong>Research &amp; Innovation Stream</strong> (for pre-commercial clean agriculture R&amp;D such as green ammonia fertilizers, electric farm implement prototypes, or methane reduction inputs) and the <strong>Adoption Stream</strong> (helping farms and agribusinesses buy and install commercial clean-tech assets such as high-efficiency variable-rate grain dryers, biogas systems, solar/heat recovery, and precision nutrient controllers).
                                    </p>

                                    <h3>AgriMarketing &amp; AgriAssurance (SME Food Processing &amp; Export Readiness)</h3>
                                    <p>
                                        Growing CPG food brands, specialty pulse exporters, and certified beverage processors often overlook <strong>AgriAssurance SME Component</strong> and <strong>AgriMarketing</strong>. When transitioning from farmers-market cartons to federally CFIA-inspected regional retail or foreign supermarket chains, grants co-fund third-party GFSI / HACCP / SQF / organic food-safety audits, traceability barcode software, and international trade missions (pair alongside <strong>CanExport SMEs</strong> for non-agriculture-duplicate foreign marketing spend).
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-2xl">3. The Mandatory Gatekeepers: Environmental Farm Plan (EFP) &amp; Premises ID</CardTitle>
                                </CardHeader>
                                <CardContent className="prose max-w-none text-slate-700">
                                    <p>
                                        Across nearly every Canadian province, waiting until an exciting provincial Sustainable CAP window opens to gather paperwork guarantees you miss the allocation—because portals routinely allocate annual pools within days or weeks. Two foundational credentials lock in readiness year-round:
                                    </p>
                                    <ul>
                                        <li><strong>Verified Environmental Farm Plan (EFP):</strong> Delivered free through provincial farm stewardship associations (such as OSCIA in Ontario, Alberta EFP, BC EFP, or provincial agronomy extension offices), your completed EFP workbook identifies soil, water runoff, manure/nutrient, biodiversity, and energy action items on your parcel. Almost every provincial climate, nutrient management, irrigation, and beneficial management practices (BMP) grant demands an active EFP certificate number dated within the past 5 years before your portal form will submit.</li>
                                        <li><strong>Provincial Premises Identification Number (PID) &amp; Farm Business Registration (FBR):</strong> Livestock operations, greenhouses, orchards, and on-farm processors need an active PID tying the physical legal land description to disease traceability, plus a CRA Business Number / provincial FBR (where gross farm income rules apply, e.g., $7,000+ FBR threshold in Ontario) before unlocking standard cost-share streams.</li>
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-2xl">4. Financing &amp; AgTech R&amp;D Stacking: FCC Young Farmer ($2M), CSBFP &amp; SR&amp;ED</CardTitle>
                                </CardHeader>
                                <CardContent className="prose max-w-none text-slate-700">
                                    <div className="not-prose rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 mb-5">
                                        <div className="flex items-center gap-2 font-bold text-slate-900 mb-3">
                                            <Layers className="w-5 h-5 text-emerald-700" />
                                            <span>Three Real Canadian Agri-Funding Stacks That Work Together</span>
                                        </div>
                                        <div className="space-y-3 text-sm text-slate-700">
                                            <div>
                                                <strong className="text-slate-900">A. Beginning Farmer (&lt;40 Years Old) Farm Purchase or Expansion:</strong> Pair <strong>FCC Young Farmer Loan</strong> (up to $2,000,000 at special terms with $0 processing fee) with <strong>Provincial EFP Cost-Share Grants</strong> (35%–75% grant on fencing, solar watering, cover-crop seeding, or energy retrofits) plus provincial farm-tax rebates.
                                            </div>
                                            <div>
                                                <strong className="text-slate-900">B. Value-Added Food Processor Scaling CFIA Facility:</strong> Layer <strong>Provincial Sustainable CAP Processing Grants</strong> (equipment automation / HACCP compliance) + <strong>CSBFP Loans</strong> (up to $1,000,000 real property/equipment &amp; $150,000 software/intangibles) + <strong>Provincial Job Training Grants (COJG / WorkBC ETG / CAJG)</strong> for line-operator training.
                                            </div>
                                            <div>
                                                <strong className="text-slate-900">C. AgTech Hardware / Bio-Input Startup:</strong> Combine <Link href="/blog/irap-industrial-research-assistance-program" className="text-emerald-800 underline font-semibold">NRC-IRAP</Link> technical R&amp;D contributions + <Link href="/blog/sred-tax-credits-2026" className="text-emerald-800 underline font-semibold">Federal SR&amp;ED 35% Refundable Credits</Link> (including trial farm inputs/formulations) + <strong>AAFC AgriScience</strong> or <strong>AgriInnovate</strong> once commercial field trials begin.
                                            </div>
                                        </div>
                                    </div>
                                    <p>
                                        <strong>Note for AgTech &amp; Controlled-Environment Startups:</strong> If your innovation develops novel crop sensors, drone computer vision, autonomous weeding kinematics, or shelf-life bio-coatings, remember that <strong>agricultural experimental development qualifies under standard CRA SR&amp;ED rules</strong> alongside lab science—allowing incorporated Canadian CCPCs to recover 35% refundable federal credits (up to the expanded $6M annual expenditure cap) plus provincial R&amp;D top-ups, provided failed and successful field trial variables are logged contemporaneously.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card className="border-red-200 bg-red-50/40">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-red-950 text-xl">
                                        <AlertTriangle className="w-5 h-5 text-red-700" />
                                        <span>Five Disqualification Traps That Void Agriculture Grant Claims</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2.5 text-sm text-slate-800">
                                    <p className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" /><span><strong>Paying Deposits Before Approval Confirmation:</strong> Almost every federal AAFC and provincial Sustainable CAP cost-share excludes deposits, signed purchase orders, or concrete poured prior to written project start confirmation.</span></p>
                                    <p className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" /><span><strong>Exceeding Government Stacking Caps:</strong> Most AAFC and provincial agricultural cost-shares cap combined total government assistance (federal + provincial + municipal) at 50% to 75% (or 85% for select climate initiatives)—disclose all layered grants upfront to avoid clawbacks.</span></p>
                                    <p className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" /><span><strong>Applying Under Hobby-Farm Income Thresholds:</strong> Many provincial farmer programs mandate proof of commercial agricultural activity (Schedule F / Statement of Farming Activities T2042 reporting minimum $7,000–$10,000+ gross farm sales).</span></p>
                                    <p className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" /><span><strong>Missing Two or Three Arm&apos;s-Length Vendor Quotes:</strong> Equipment and contractor line items above $5,000–$10,000 regularly require competitive arm&apos;s-length quotes from unrelated suppliers.</span></p>
                                    <p className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" /><span><strong>Treating AgriInnovate as Non-Repayable Cash in Cash-Flow Projections:</strong> Price scheduled interest-free principal repayments into Year 2–7 debt-service schedules alongside FCC or bank debt.</span></p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-2xl">5. Practitioner Agriculture Funding FAQs (2026)</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 text-sm text-slate-700 leading-6">
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-base mb-1">Can a brand-new farm startup get a non-repayable cash grant to buy farmland?</h3>
                                        <p>No. Neither federal AAFC programs nor provincial Sustainable CAP streams hand out non-repayable grants to purchase raw farmland, cattle herds, or standard working tractors. Land and herd acquisition are financed primarily via the <strong>FCC Young Farmer Loan (up to $2M under age 40)</strong>, provincial agricultural lending boards (such as Alberta AFSC), or CSBFP real-property bank debt—after which grants cost-share targeted sustainability, fencing, grain drying, biosecurity, and processing upgrades.</p>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-base mb-1">Does AAFC AgriInnovate pay non-repayable grants or interest-free loans?</h3>
                                        <p>AgriInnovate pays <strong>repayable, typically interest-free contributions of up to $5 million per project</strong> for for-profit companies commercializing or adopting innovative agri-food technologies—repaid on an agreed milestone/completion schedule rather than forgiven automatically.</p>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-base mb-1">How much of total funding under Sustainable CAP goes to provincial farm programs?</h3>
                                        <p>Under the 2023–2028 $3.5B Sustainable CAP framework, <strong>$2.5 billion</strong> is delivered through cost-shared federal-provincial-territorial programs administered locally by each province (requiring regional portals and typically an Environmental Farm Plan), while <strong>$1 billion</strong> supports national federal AAFC tracks.</p>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-base mb-1">Do urban indoor vertical farms and aquaponics startups qualify for agricultural funding?</h3>
                                        <p>Controlled-environment agriculture (CEA) and commercial greenhouse/food-processing operators qualify for AAFC AgriInnovate, federal SR&amp;ED/NRC-IRAP, and many provincial Sustainable CAP processing/innovation tracks provided zoning, food-safety licensing, and commercial crop production milestones are active—check specific provincial BMP eligibility exclusions for soil-free or urban lots prior to budgeting.</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <NewsletterSignup variant="sidebar" />

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Related Canadian Resources</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2.5 text-sm">
                                        <Link href="/guides/apply-agriculture-agri-food-canada" className="block text-primary hover:underline font-medium">
                                            AAFC Step-by-Step Guide
                                        </Link>
                                        <Link href="/guides/canada-agri-food-funding-guide" className="block text-primary hover:underline font-medium">
                                            Canada Agri-Food Processing Guide
                                        </Link>
                                        <Link href="/canada/saskatchewan" className="block text-primary hover:underline">
                                            Saskatchewan Ag &amp; Business Grants
                                        </Link>
                                        <Link href="/canada/manitoba" className="block text-primary hover:underline">
                                            Manitoba Ag &amp; Business Grants
                                        </Link>
                                        <Link href="/blog/sred-tax-credits-2026" className="block text-primary hover:underline">
                                            AgTech SR&amp;ED R&amp;D Tax Credits
                                        </Link>
                                        <Link href="/canada/government-grants" className="block text-primary hover:underline">
                                            Federal Canadian Grants Hub
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Newsletter CTA */}
                    <div className="mb-8">
                        <NewsletterSignup
                            title="Get Sustainable CAP &amp; AAFC Window Alerts"
                            description="Stay notified when provincial cost-share portals, ACT intakes, and value-added food processing grants open across Canada."
                        />
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
