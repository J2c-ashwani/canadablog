
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ExpertTipBox } from '@/components/blog/ExpertTipBox';
import { CTRTrap } from '@/components/blog/CTRTrap';
import { getStateDetailBySlug, getAllStateDetails, getRelatedGuides, StateDetailedGrant } from '@/lib/data/stateDetails';
import { injectWikipediaLinks } from '@/lib/seo/keywordMap';
import {
    ArrowLeft, ArrowRight, DollarSign, Users, Briefcase, Target, Building, Zap, TrendingUp,
    Rocket, Mountain, Globe, Leaf, Cpu, Shield, Clock, Award, CheckCircle,
    AlertTriangle, FileText, ExternalLink, ChevronRight, List, HelpCircle,
    BookOpen, Lightbulb, MapPin, Locate
} from 'lucide-react';
import { GrantComparisonTable } from '@/components/blog/GrantComparisonTable';
import EEATBadge from '@/components/blog/EEATBadge';
import ShortAnswerBox from '@/components/blog/ShortAnswerBox';
import { composePseoBlocks, BlockIntent } from '@/lib/pseo-engine/composer';
import AnchorBlock from '@/components/pseo/blocks/AnchorBlock';
import FundingRealityCheck from '@/components/pseo/blocks/FundingRealityCheck';
import BestEntryStrategy from '@/components/pseo/blocks/BestEntryStrategy';
import DisqualifiersList from '@/components/pseo/blocks/DisqualifiersList';
import WhoWinsMatrix from '@/components/pseo/blocks/WhoWinsMatrix';
import FundingDensitySnapshot from '@/components/pseo/blocks/FundingDensitySnapshot';
import LocalBrokerStrategy from '@/components/pseo/blocks/LocalBrokerStrategy';
import NearbyAlternatives from '@/components/pseo/blocks/NearbyAlternatives';
import FundingDecisionTree from '@/components/pseo/blocks/FundingDecisionTree';
import LocalAdvantageHack from '@/components/pseo/blocks/LocalAdvantageHack';
import WhoShouldLeave from '@/components/pseo/blocks/WhoShouldLeave';
import KeyLocalInstitutions from '@/components/pseo/blocks/KeyLocalInstitutions';
import InsiderInsightQuotes from '@/components/pseo/blocks/InsiderInsightQuotes';
import MicroFAQ from '@/components/pseo/blocks/MicroFAQ';
import { INDUSTRIES } from '@/lib/pseo-data';

// Helper to create slugs from names
function toSlug(text: string): string {
    return text.toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export async function generateStaticParams() {
    const states = getAllStateDetails();
    const params: { state: string; city: string }[] = [];

    states.forEach(state => {
        if (state.cityGuides) {
            state.cityGuides.forEach(city => {
                params.push({
                    state: state.slug,
                    city: toSlug(city.city)
                });
            });
        }
    });

    return params;
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ state: string; city: string }> }): Promise<Metadata> {
    const { state: stateParam, city: cityParam } = await params;
    const state = getStateDetailBySlug(stateParam);
    if (!state || !state.cityGuides) notFound();

    const cityData = state.cityGuides.find(c => toSlug(c.city) === cityParam);
    if (!cityData) notFound();

    const progs = state.topPrograms || [];
    const count = progs.length || parseInt(state.heroStats?.programCount || '6');
    const funding = state.heroStats?.totalFunding || '$1M+';
    const topProg = progs[0]?.name || `${state.name} State Incentives`;

    const title = `${cityData.city}, ${state.abbreviation || state.name} Business Grants — ${count} Programs Open (2026)`;
    const description = `Apply for ${cityData.city} business grants, ${topProg}, and ${state.name} funding. Compare ${count} programs and deadlines. Check your funding eligibility.`;

    return {
        title,
        description,
        keywords: [
            `${cityData.city} business grants 2026`,
            `small business grants ${cityData.city} ${state.name}`,
            `how to apply for grants in ${cityData.city}`,
            `best grants near ${cityData.city}`,
            `${cityData.city} government funding`,
            `local business funding ${cityData.city}`,
            `${state.name} state grants for ${cityData.city} businesses`,
            `startup grants ${cityData.city}`,
            `SBA grants ${cityData.city} ${state.name}`,
            `women business grants ${cityData.city}`,
            `${cityData.city} small business funding programs 2026`,
            `federal grants ${cityData.city} ${state.name}`,
        ].join(', '),
        alternates: {
            canonical: `https://www.fsidigital.ca/usa/${state.slug}/${cityParam}`,
        },
        robots: { index: true, follow: true },
        openGraph: {
            title,
            description: `Apply directly with official links for ${cityData.city} business grants. No middlemen. Updated deadlines and verified zero-equity funding programs for 2026.`,
            type: 'article',
        },
    };
}

export default async function CityPage({ params }: { params: Promise<{ state: string; city: string }> }) {
    const { state: stateParam, city: cityParam } = await params;
    const state = getStateDetailBySlug(stateParam);
    if (!state || !state.cityGuides) return notFound();

    const cityData = state.cityGuides.find(c => toSlug(c.city) === cityParam);
    if (!cityData) return notFound();

    // Authority Funnel: Grab up to 3 Tier A or B cities to flow link equity
    const priorityCities = state.cityGuides
        .filter(c => (c.tier === 'A' || c.tier === 'B' || !c.tier) && toSlug(c.city) !== cityParam)
        .slice(0, 3);

    // Find local resources that match this city
    const localResources = state.localResources?.filter(r =>
        toSlug(r.location).includes(cityParam) || cityParam.includes(toSlug(r.location))
    ) || [];

    // --- PHASE 4 COMPOSER LOGIC ---
    const intents: BlockIntent[] = ['informational', 'transactional', 'comparative'];
    const assignedIntent = intents[(cityParam.length + stateParam.length) % 3];

    const blocksData = composePseoBlocks({
        tier: (cityData.tier as any) || 'C',
        industrySlug: 'business',
        citySlug: cityParam,
        cityName: cityData.city,
        stateSlug: stateParam,
        intent: assignedIntent
    });

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": `${cityData.city} Small Business Grants and Funding 2026`,
        "description": cityData.description,
        "author": { "@type": "Person", "name": "Ashwani K." },
        "publisher": { "@type": "Organization", "name": "FSI Digital" },
        "datePublished": "2026-03-01T00:00:00.000Z",
        "dateModified": "2026-03-01T00:00:00.000Z",
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `https://www.fsidigital.ca/usa/${state.slug}/${cityParam}`
        }
    };



    return (
        <div className="min-h-screen bg-white">
            <Header />
            <main className="py-8">
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

                <article className="min-w-0 container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
                    {/* Breadcrumb */}
                    <nav className="mb-6">
                        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500">
                            <li><Link href="/" className="hover:text-green-600">Home</Link></li>
                            <ChevronRight className="w-4 h-4" />
                            <li><Link href="/usa" className="hover:text-green-600">USA Grants</Link></li>
                            <ChevronRight className="w-4 h-4" />
                            <li><Link href={`/usa/${state.slug}`} className="hover:text-green-600">{state.name}</Link></li>
                            <ChevronRight className="w-4 h-4" />
                            <li className="text-gray-900 font-medium">{cityData.city}</li>
                        </ol>
                    </nav>

                    {/* Hero Section */}
                    <header className="mb-12">
                        <Badge className="mb-4 bg-green-100 text-green-800">{cityData.city} Funding</Badge>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                            Small Business Grants in {cityData.city}, {state.name}
                        </h1>

                        <CTRTrap />

                        <div className="mt-4 mb-6">
                            <EEATBadge authorName="Ashwani K." authorImage="/author-ashwani.jpg" date="2026-03-12" />
                        </div>

                        {/* PHASE 4: Dynamic Composed Blocks Render Output */}
                        <div className="mt-8 mb-8">
                            {blocksData.map((block, idx) => {
                                switch (block.type) {
                                    case 'AnchorBlock': return <AnchorBlock key={idx} {...block.props} />;
                                    case 'FundingRealityCheck': return <FundingRealityCheck key={idx} {...block.props} />;
                                    case 'BestEntryStrategy': return <BestEntryStrategy key={idx} {...block.props} />;
                                    case 'DisqualifiersList': return <DisqualifiersList key={idx} {...block.props} />;
                                    case 'WhoWinsMatrix': return <WhoWinsMatrix key={idx} />;
                                    case 'FundingDensitySnapshot': return <FundingDensitySnapshot key={idx} />;
                                    case 'LocalBrokerStrategy': return <LocalBrokerStrategy key={idx} />;
                                    case 'NearbyAlternatives': return <NearbyAlternatives key={idx} {...block.props} />;
                                    case 'FundingDecisionTree': return <FundingDecisionTree key={idx} />;
                                    case 'LocalAdvantageHack': return <LocalAdvantageHack key={idx} />;
                                    case 'WhoShouldLeave': return <WhoShouldLeave key={idx} />;
                                    case 'KeyLocalInstitutions': return <KeyLocalInstitutions key={idx} />;
                                    case 'InsiderInsightQuotes': return <InsiderInsightQuotes key={idx} />;
                                    case 'MicroFAQ': return <MicroFAQ key={idx} {...block.props} />;
                                    default: return null; 
                                }
                            })}
                        </div>

                        <div className="flex flex-wrap gap-4 mt-6 mb-8">
                            <div className="flex items-center text-gray-600">
                                <MapPin className="w-5 h-5 mr-2 text-green-600" />
                                <span>Serving {cityData.city} Region</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <Building className="w-5 h-5 mr-2 text-blue-600" />
                                <span>{state.name} State Programs Apply</span>
                            </div>
                        </div>

                        {/* Top State Programs Comparison Table - Reusing State Details */}
                        {state.comparisonTable && (
                            <section id="programs" className="mb-10 scroll-mt-28">
                                <GrantComparisonTable
                                    title={`${cityData.city} Eligible: Top ${state.name} Grants`}
                                    description={`These major state programs are fully accessible to businesses located in ${cityData.city}.`}
                                    programs={state.comparisonTable.programs}
                                />
                            </section>
                        )}
                    </header>

                    {/* Key Industries */}
                    <section className="mb-12 bg-gray-50 p-4 sm:p-6 rounded-xl">
                        <h2 className="text-2xl font-bold mb-4 flex items-center">
                            <Briefcase className="w-6 h-6 mr-2 text-purple-600" />
                            Key Industries & Opportunities
                        </h2>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {cityData.keyIndustries.map((industry, i) => (
                                <Badge key={i} variant="secondary" className="max-w-full whitespace-normal text-left text-sm sm:text-base px-3 sm:px-4 py-1.5 sm:py-2 bg-white border border-gray-200 shadow-sm">
                                    {industry}
                                </Badge>
                            ))}
                        </div>
                        <p className="text-gray-600">
                            Businesses in these sectors often have access to specialized local funding and incentives in {cityData.city}.
                        </p>
                    </section>

                    {/* Industry Specific Grant Guides */}
                    <section className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900 flex items-center">
                            <Target className="w-8 h-8 mr-3 text-green-600" />
                            Industry-Specific Grant Guides for {cityData.city}
                        </h2>
                        <p className="text-gray-700 leading-relaxed mb-6">
                            Select your industry below to access localized eligibility guides, stacking opportunities, and verified funding databases for businesses in {cityData.city}:
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {INDUSTRIES.map((industry) => (
                                <Link
                                    key={industry.slug}
                                    href={`/grants/${state.abbreviation.toLowerCase()}/${cityParam}/${industry.slug}`}
                                    className="group rounded-xl border border-gray-200 p-5 bg-white shadow-sm transition hover:border-green-300 hover:bg-green-50/30 flex items-center justify-between"
                                >
                                    <div>
                                        <h3 className="font-semibold text-gray-950 group-hover:text-green-800 transition-colors">
                                            {industry.name}
                                        </h3>
                                        <p className="mt-1 text-xs text-gray-500">
                                            {cityData.city}, {state.abbreviation} funding path
                                        </p>
                                    </div>
                                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-green-700 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* Local Programs */}
                    <section className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            {cityData.city} Specific Programs
                        </h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            {cityData.programs.map((programName, idx) => (
                                <Card key={idx} className="hover:shadow-md transition-shadow">
                                    <CardHeader>
                                        <CardTitle className="text-lg">{programName}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-gray-600 mb-4">
                                            This is a targeted program serving the {cityData.city} area.
                                            Check with local economic development offices for current application windows.
                                        </p>
                                        <Link href={`/usa/${state.slug}#resources`} className="text-green-600 font-medium hover:underline flex items-center">
                                            Find Agency Contacts <ChevronRight className="w-4 h-4 ml-1" />
                                        </Link>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>

                    {/* Local Resources (SBDC etc) */}
                    {localResources.length > 0 && (
                        <section className="mb-12">
                            <h2 className="text-3xl font-bold mb-6 text-gray-900">
                                Local Support & Resources
                            </h2>
                            <div className="grid gap-4">
                                {localResources.map((resource, idx) => (
                                    <Card key={idx} className="border-l-4 border-l-orange-500">
                                        <CardContent className="pt-6">
                                            <h3 className="font-bold text-lg mb-2">{resource.name}</h3>
                                            <p className="text-gray-600 mb-3">{resource.location}</p>
                                            <div className="flex flex-wrap gap-2 mb-3">
                                                {resource.services.map((service, i) => (
                                                    <Badge key={i} variant="outline" className="text-xs">{service}</Badge>
                                                ))}
                                            </div>
                                            <a href={resource.website} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline flex items-center">
                                                Visit Website <ExternalLink className="w-3 h-3 ml-1" />
                                            </a>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* State Programs Reminder */}
                    <section className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Don't Forget {state.name} State Funding
                        </h2>
                        <p className="text-gray-700 leading-relaxed mb-6">
                            While local {cityData.city} grants are valuable, the largest pools of funding often come from the state of {state.name}.
                            These programs are available to businesses in {cityData.city} as well.
                        </p>

                        <div className="space-y-4">
                            {state.topPrograms.slice(0, 3).map((program, idx) => (
                                <div key={idx} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-gray-900">{program.name}</h3>
                                        <Badge variant="outline">{program.fundingType}</Badge>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-2">{program.fundingAmount}</p>
                                    <Link href={`/usa/${state.slug}#programs`} className="text-green-600 text-sm font-medium hover:underline">
                                        View Details →
                                    </Link>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 text-center">
                            <Link href={`/usa/${state.slug}`} className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                                View All {state.name} State Grants
                            </Link>
                        </div>
                    </section>

                    {/* Authority Funnel Internal Links */}
                    {priorityCities.length > 0 && (
                        <section className="mb-12 bg-blue-50 border border-blue-100 p-6 rounded-xl">
                            <h2 className="text-xl font-bold mb-4 text-blue-900 flex items-center">
                                <Locate className="w-5 h-5 mr-2 text-blue-600" />
                                Explore Other Priority {state.name} Funding Hubs
                            </h2>
                            <p className="text-blue-800 mb-4 text-sm">
                                Businesses operating statewide or in multiple regions should also explore funding opportunities in these primary economic centers:
                            </p>
                            <div className="grid md:grid-cols-3 gap-3">
                                {priorityCities.map((c, i) => (
                                    <Link key={i} href={`/usa/${state.slug}/${toSlug(c.city)}`} className="block p-3 bg-white rounded shadow-sm hover:shadow border border-white hover:border-blue-300 transition-all text-center">
                                        <span className="font-semibold text-blue-700">{c.city} Grants</span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* FAQs Section */}
                    {state.faqs && state.faqs.length > 0 && (
                        <section className="mb-12">
                            <h2 className="text-3xl font-bold mb-6 text-gray-900">
                                Frequently Asked Questions
                            </h2>
                            <div className="space-y-4">
                                {state.faqs.map((faq, idx) => (
                                    <Card key={idx}>
                                        <CardHeader>
                                            <CardTitle className="text-lg flex items-start">
                                                <HelpCircle className="w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-1" />
                                                {faq.question.replace(new RegExp(state.name, 'g'), cityData.city)}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-gray-700 ml-7">{faq.answer}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </section>
                    )}

                </article>
            </main>
            <Footer />
        </div>
    );
}
