// app/usa/[state]/page.tsx - Comprehensive State Grant Page (2500+ words)
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { GrantSuccessTable } from '@/components/blog/GrantSuccessTable';
import { GrantComparisonTable } from '@/components/blog/GrantComparisonTable';
import { ExpertTipBox } from '@/components/blog/ExpertTipBox';
import { getStateDetailBySlug, getAllStateDetails, getQueryBasedSections, getQueryExpanders, getRelatedGuides } from '@/lib/data/stateDetails';
import { getPublishedPseoPages } from '@/lib/pseo-data';
import { CTRTrap } from '@/components/blog/CTRTrap';
import { injectWikipediaLinks } from '@/lib/seo/keywordMap';
import EEATBadge from '@/components/blog/EEATBadge';
import ShortAnswerBox from '@/components/blog/ShortAnswerBox';
import EligibleCheck from '@/components/blog/EligibleCheck';
import InlineCTA from '@/components/blog/InlineCTA';
import { InlineGrantChecker } from '@/components/blog/InlineGrantChecker';
import { getPriorityResearchProfile } from '@/lib/editorial/priorityResearch';
import { PriorityResearchLandingPage } from '@/components/editorial/PriorityResearchLandingPage';
import {

    ArrowLeft, DollarSign, Users, Briefcase, Target, Building, Zap, TrendingUp,
    Rocket, Mountain, Globe, Leaf, Cpu, Shield, Clock, Award, CheckCircle,
    AlertTriangle, FileText, ExternalLink, ChevronRight, List, HelpCircle,
    BookOpen, Lightbulb, MapPin, Grid, Home, Percent, Flag, AlertCircle
} from 'lucide-react';

const iconMap: Record<string, any> = {
    DollarSign, Users, Briefcase, Target, Building, Zap, TrendingUp, Rocket,
    Mountain, Globe, Leaf, Cpu, Shield, Clock, Award, CheckCircle, AlertTriangle,
    FileText, ExternalLink, List, HelpCircle, BookOpen, Lightbulb, MapPin,
    Grid, Home, Percent, Flag, AlertCircle
};

function toCitySlug(text: string): string {
    return text.toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

function formatStateProseHtml(text?: string): string {
    if (!text) return '';
    const withBold = text.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    return injectWikipediaLinks(withBold);
}

export async function generateStaticParams() {
    const states = getAllStateDetails();
    return states.map((state) => ({ state: state.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ state: string }> }): Promise<Metadata> {
    const { state: stateSlug } = await params;
    const state = getStateDetailBySlug(stateSlug);
    if (!state) notFound();
    const researchProfile = getPriorityResearchProfile(`/usa/${state.slug}`);

    const funding = state.heroStats.totalFunding || '$1M+';
    const progs = state.topPrograms || [];
    const count = progs.length || parseInt(state.heroStats.programCount || '6');
    const p1 = progs[0]?.name || 'State Incentives';
    const p2 = progs[1]?.name || 'Workforce Grants';

    const title = researchProfile?.seoTitle ||
        `${funding} ${state.name} Business Grants — ${count} Programs Open (2026)`;

    const description = researchProfile?.seoDescription ||
        `Apply for ${state.name} business grants: ${p1} & ${p2}. Compare ${count} programs, eligibility, and deadlines. Check eligibility in 2 minutes.`;

    return {
        title: researchProfile?.seoTitle || title,
        description: researchProfile?.seoDescription || description,
        keywords: [
            `${state.name} business grants 2026`,
            `how to apply for grants in ${state.name}`,
            `best small business grants ${state.name}`,
            `${state.name} government funding eligibility`,
            `${state.name} startup grants`,
            `federal vs state grants ${state.name}`,
            `SBA grants ${state.name}`,
            `SBIR funding ${state.name}`,
            `${state.name} small business funding programs`,
            `am I eligible for ${state.name} grants`,
            `${state.name} grant application deadline 2026`,
            `non-repayable grants ${state.name}`,
            `${state.name} women business grants`,
            `minority business grants ${state.name}`,
        ].join(', '),
        alternates: {
            canonical: `https://www.fsidigital.ca/usa/${state.slug}`,
        },
        robots: { index: true, follow: true },
        openGraph: {
            title: researchProfile?.seoTitle || `${state.name} Business Grants 2026 — ${funding} in Active Funding`,
            description: researchProfile?.seoDescription || description,
            type: 'article',
        },
    };
}

export default async function StatePage({ params }: { params: Promise<{ state: string }> }) {
    const { state: stateSlug } = await params;
    const state = getStateDetailBySlug(stateSlug);
    if (!state) return notFound();
    const researchProfile = getPriorityResearchProfile(`/usa/${state.slug}`);
    
    const localPseo = getPublishedPseoPages()
        .filter(p => p.provinceSlug === state.abbreviation.toLowerCase())
        .slice(0, 9);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": `${state.name} Small Business Grants 2026 - Complete Guide`,
        "description": state.metaDescription,
        "author": { "@type": "Person", "name": "Ashwani K.", "url": "https://www.fsidigital.ca/about" },
        "publisher": {
            "@type": "Organization",
            "name": "FSI Digital",
            "logo": { "@type": "ImageObject", "url": "https://www.fsidigital.ca/fsi-logo.png" }
        },
        "datePublished": "2026-01-15T00:00:00.000Z",
        "dateModified": `${researchProfile?.lastVerified || '2026-04-12'}T00:00:00.000Z`,
        ...(researchProfile ? {
            "reviewedBy": {
                "@type": "Person",
                "name": researchProfile.reviewedBy,
                "jobTitle": researchProfile.reviewerRole,
                "url": "https://www.fsidigital.ca/about"
            },
            "citation": researchProfile.officialSources.map(source => source.url),
        } : {}),
        "mainEntityOfPage": { "@type": "WebPage", "@id": `https://www.fsidigital.ca/usa/${state.slug}` },
        "image": "https://www.fsidigital.ca/images/blog/usa-grants-theme.png",
    };

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.fsidigital.ca" },
            { "@type": "ListItem", "position": 2, "name": "USA Business Grants", "item": "https://www.fsidigital.ca/usa" },
            { "@type": "ListItem", "position": 3, "name": `${state.name} Grants 2026`, "item": `https://www.fsidigital.ca/usa/${state.slug}` },
        ]
    };

    if (researchProfile) {
        return (
            <PriorityResearchLandingPage
                profile={researchProfile}
                eyebrow={`${state.name} business funding research`}
                title={`${state.name} Business Grants, Incentives & Funding Programs`}
            />
        );
    }

    return (
        <div className="min-h-screen bg-white">
            <Header />
            <main className="py-8">
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                    <div className="lg:grid lg:grid-cols-3 gap-8">
                        <article className="min-w-0 lg:col-span-2 bg-white rounded-2xl shadow-sm p-4 sm:p-8 border border-gray-200 mb-8 lg:mb-0">
                            {/* Breadcrumb */}
                    <nav className="mb-6">
                        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500">
                            <li><Link href="/" className="hover:text-green-600">Home</Link></li>
                            <ChevronRight className="w-4 h-4" />
                            <li><Link href="/usa" className="hover:text-green-600">USA Grants</Link></li>
                            <ChevronRight className="w-4 h-4" />
                            <li className="text-gray-900 font-medium">{state.name}</li>
                        </ol>
                    </nav>

                    {/* Hero Section */}
                    <header className="mb-12">
                        <Badge className="mb-4 bg-blue-100 text-blue-800">{state.region} Region</Badge>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
                            {state.name} Corporate Expansion & Small Business Grants (2026)
                        </h1>
                        
                        <CTRTrap />

                        {state.shortAnswer && (
                            <ShortAnswerBox content={state.shortAnswer} />
                        )}
                        <div className="mt-4 mb-6">
                            <EEATBadge
                                authorName="Ashwani K."
                                authorImage="/author-ashwani.jpg"
                                date="2026-04-12"
                            />
                        </div>
                        <p className="text-xl text-gray-600 mb-6">
                            Complete guide to {state.heroStats.totalFunding} in {state.name} business funding across {state.heroStats.programCount} programs
                        </p>

                        {/* Above-the-Fold Calculator Intake Hook */}
                        <InlineGrantChecker
                            compact
                            defaultProvince={`us-${state.slug}`}
                            defaultProvinceLabel={`United States — ${state.name}`}
                            headline={`Check Your ${state.name} Grant Eligibility in 60 Seconds`}
                            description={`Select your funding goal and enter your email to launch the pre-filled ${state.name} & federal grant eligibility assessment.`}
                        />

                        {/* Hero Stats Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6">
                            <div className="text-center"><div className="text-3xl font-bold text-green-600">{state.heroStats.totalFunding}</div><div className="text-sm text-gray-600">Total Funding</div></div>
                            <div className="text-center"><div className="text-3xl font-bold text-blue-600">{state.heroStats.programCount}</div><div className="text-sm text-gray-600">Programs</div></div>
                            <div className="text-center"><div className="text-3xl font-bold text-purple-600">{state.heroStats.successRate}</div><div className="text-sm text-gray-600">Success Rate</div></div>
                            <div className="text-center"><div className="text-3xl font-bold text-orange-600">{state.heroStats.avgProcessingTime}</div><div className="text-sm text-gray-600">Processing Time</div></div>
                        </div>

                        {/* DWELL TIME: Comparison Table */}
                        {state.comparisonTable && (
                            <div className="mb-10">
                                <GrantComparisonTable
                                    title={state.comparisonTable.title}
                                    description={state.comparisonTable.description}
                                    programs={state.comparisonTable.programs}
                                />
                            </div>
                        )}
                    </header>

                    {/* Table of Contents */}
                    <nav className="mb-12 p-6 bg-gray-50 rounded-xl">
                        <h2 className="text-lg font-bold mb-4">Table of Contents</h2>
                        <ul className="grid md:grid-cols-2 gap-2">
                            <li><a href="#overview" className="text-green-600 hover:underline">1. Overview</a></li>
                            <li><a href="#programs" className="text-green-600 hover:underline">2. Top Grant Programs</a></li>
                            <li><a href="#eligibility" className="text-green-600 hover:underline">3. Eligibility Requirements</a></li>
                            <li><a href="#application" className="text-green-600 hover:underline">4. Application Process</a></li>
                            <li><a href="#industries" className="text-green-600 hover:underline">5. Industry Focus</a></li>
                            <li><a href="#success" className="text-green-600 hover:underline">6. Success Stories</a></li>
                            <li><a href="#tips" className="text-green-600 hover:underline">7. Expert Tips</a></li>
                            <li><a href="#faqs" className="text-green-600 hover:underline">8. FAQs</a></li>
                            <li><a href="#common-questions" className="text-green-600 hover:underline">9. Common Questions</a></li>
                            <li><a href="#resources" className="text-green-600 hover:underline">10. Resources</a></li>
                            <li><a href="#related-programs" className="text-green-600 hover:underline">11. Related Programs</a></li>
                            <li><a href="#related-guides" className="text-green-600 hover:underline">12. Related Guides</a></li>
                        </ul>
                    </nav>

                    {/* Eligible Check */}
                    {state.eligibleCheck && (
                        <div className="mb-12">
                            <EligibleCheck 
                                title={`"${state.name} Eligibility Screener"`}
                                description={`Take 10 seconds to answer these questions and instantly see if you meet baseline criteria for ${state.name} funding.`}
                                jurisdiction="US"
                                questions={[
                                    { id: 'q1', text: `Is your business registered or planning to operate in ${state.name}?` },
                                    { id: 'q2', text: `Are you seeking non-dilutive state grants, tax credits, or federal awards?` },
                                ]}
                                fallbackText={`However, there are numerous federal and state funding programs across the United States. A grant specialist can help identify other programs you qualify for.`}
                            />
                        </div>
                    )}

                    {/* Overview Section */}
                    <section id="overview" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            {state.name} Business Funding Overview
                        </h2>
                        <div className="prose prose-lg max-w-none">
                            <p className="text-gray-700 leading-relaxed mb-4" dangerouslySetInnerHTML={{ __html: formatStateProseHtml(state.overview.introduction) }} />
                            <h3 className="text-xl font-semibold mt-6 mb-3">Economic Landscape</h3>
                            <p className="text-gray-700 leading-relaxed mb-4" dangerouslySetInnerHTML={{ __html: formatStateProseHtml(state.overview.economicLandscape) }} />
                            <h3 className="text-xl font-semibold mt-6 mb-3">Key Opportunities in 2026</h3>
                            <p className="text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatStateProseHtml(state.overview.keyOpportunities || '') }} />

                            {state.overview.whoShouldAvoid && (
                                <div className="mt-8 mb-6 bg-red-50 border-l-4 border-red-500 p-6 rounded-r-lg">
                                    <h3 className="text-xl font-bold mb-4 text-red-900 flex items-center">
                                        <AlertTriangle className="w-5 h-5 mr-2" />
                                        Reality Check: Who Should NOT Apply
                                    </h3>
                                    <ul className="space-y-2">
                                        {state.overview.whoShouldAvoid.map((rule, i) => (
                                            <li key={i} className="flex items-start text-red-800">
                                                <span className="text-red-500 mr-2 font-bold">—</span>
                                                <span>{rule}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {state.overview.comparativePositioning && (
                                <div className="mt-8 mb-6 p-6 bg-slate-50 border border-slate-200 rounded-xl">
                                    <h3 className="text-xl font-bold mb-3 text-slate-800 flex items-center">
                                        <Globe className="w-5 h-5 mr-2 text-slate-600" />
                                        Comparative Positioning
                                    </h3>
                                    <p className="text-slate-700 italic">"{state.overview.comparativePositioning}"</p>
                                </div>
                            )}

                            {state.overview.executionRoadmap && (
                                <div className="mt-8 mb-6">
                                    <h3 className="text-xl font-bold mb-6 text-gray-900 flex items-center border-b pb-3">
                                        <Target className="w-6 h-6 mr-2 text-blue-600" />
                                        Execution Roadmap: How to Actually Win Funding Here
                                    </h3>
                                    <div className="space-y-4">
                                        {state.overview.executionRoadmap.map((step, i) => (
                                            <div key={i} className="flex bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                                                <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold mr-4">
                                                    {step.step}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-gray-900 mb-1">{step.title}</h4>
                                                    <p className="text-sm text-gray-600 leading-relaxed">{step.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Top Programs Section */}
                    <section id="programs" className="mb-12 scroll-mt-28">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Top {state.name} Grant Programs
                        </h2>
                        <div className="space-y-8">
                            {state.topPrograms.map((program, idx) => (
                                <Card key={idx} className="border-l-4 border-l-green-500">
                                    <CardHeader>
                                        <div className="flex flex-wrap justify-between items-start gap-2">
                                            <div className="min-w-0">
                                                <CardTitle className="text-xl text-gray-900">{program.name}</CardTitle>
                                                <CardDescription className="text-gray-600">{program.agency}</CardDescription>
                                            </div>
                                            <Badge className={`max-w-full whitespace-normal text-left ${program.fundingType === 'Grant' ? 'bg-green-100 text-green-800' : program.fundingType === 'Tax Credit' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                                {program.fundingType}
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <span className="text-sm text-gray-500">Funding Amount</span>
                                                <p className="font-bold text-green-600">{program.fundingAmount}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm text-gray-500">Success Rate</span>
                                                <p className="font-bold text-blue-600">{program.successRate}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm text-gray-500">Deadline</span>
                                                <p className="font-medium">{program.deadline}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm text-gray-500">Industries</span>
                                                <p className="font-medium">{program.industries.slice(0, 3).join(', ')}</p>
                                            </div>
                                        </div>
                                        <p className="text-gray-700 mb-4">{program.description}</p>
                                        <div className="mb-4">
                                            <h4 className="font-semibold mb-2">Eligibility Requirements:</h4>
                                            <ul className="list-disc list-inside text-gray-600 space-y-1">
                                                {program.eligibility.map((req, i) => (
                                                    <li key={i}>{req}</li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div className="mb-4">
                                            <h4 className="font-semibold mb-2">Application Process:</h4>
                                            <p className="text-gray-600">{program.applicationProcess}</p>
                                        </div>
                                        <a href={program.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-green-600 hover:underline">
                                            Visit Official Website <ExternalLink className="w-4 h-4 ml-1" />
                                        </a>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>

                    {/* Inline CTA */}
                    {state.inlineCTA && (
                        <div className="mb-12">
                            <InlineCTA
                                title={state.inlineCTA.title}
                                description={state.inlineCTA.description}
                                buttonText={state.inlineCTA.buttonText}
                                buttonLink={state.inlineCTA.buttonLink}
                            />
                        </div>
                    )}

                    {/* Eligibility Section */}
                    <section id="eligibility" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Eligibility Requirements
                        </h2>

                        <div className="grid md:grid-cols-2 gap-6 mb-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center"><CheckCircle className="w-5 h-5 mr-2 text-green-600" />General Requirements</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {state.eligibility.generalRequirements.map((req, i) => (
                                            <li key={i} className="flex items-start">
                                                <CheckCircle className="w-4 h-4 mr-2 text-green-500 mt-1 flex-shrink-0" />
                                                <span className="text-gray-700">{req}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center"><Building className="w-5 h-5 mr-2 text-blue-600" />Eligible Business Types</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {state.eligibility.businessTypes.map((type, i) => (
                                            <li key={i} className="flex items-start">
                                                <CheckCircle className="w-4 h-4 mr-2 text-blue-500 mt-1 flex-shrink-0" />
                                                <span className="text-gray-700">{type}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle className="flex items-center"><AlertTriangle className="w-5 h-5 mr-2 text-red-600" />Restrictions & Exclusions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="grid md:grid-cols-2 gap-2">
                                    {state.eligibility.restrictions.map((restriction, i) => (
                                        <li key={i} className="flex items-start">
                                            <AlertTriangle className="w-4 h-4 mr-2 text-red-500 mt-1 flex-shrink-0" />
                                            <span className="text-gray-700">{restriction}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center"><FileText className="w-5 h-5 mr-2 text-purple-600" />Required Documentation</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="grid md:grid-cols-2 gap-2">
                                    {state.eligibility.documentationNeeded.map((doc, i) => (
                                        <li key={i} className="flex items-start">
                                            <FileText className="w-4 h-4 mr-2 text-purple-500 mt-1 flex-shrink-0" />
                                            <span className="text-gray-700">{doc}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </section>

                    {/* Application Process Section */}
                    <section id="application" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Application Process
                        </h2>

                        <div className="space-y-4 mb-8">
                            {state.applicationProcess.steps.map((step, idx) => (
                                <div key={idx} className="flex items-start p-4 bg-gray-50 rounded-lg">
                                    <div className="flex-shrink-0 w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold mr-4">
                                        {step.step}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold text-gray-900">{step.title}</h3>
                                            <Badge variant="outline">{step.timeframe}</Badge>
                                        </div>
                                        <p className="text-gray-600 mt-1">{step.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Card className="bg-blue-50 border-blue-200">
                            <CardHeader>
                                <CardTitle className="flex items-center"><Lightbulb className="w-5 h-5 mr-2 text-blue-600" />Application Tips</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {state.applicationProcess.tips.map((tip, i) => (
                                        <li key={i} className="flex items-start">
                                            <Lightbulb className="w-4 h-4 mr-2 text-blue-500 mt-1 flex-shrink-0" />
                                            <span className="text-gray-700">{tip}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </section>

                    {/* Industry Focus Section */}
                    <section id="industries" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Industry Focus Areas
                        </h2>

                        <div className="space-y-4 mb-6">
                            {state.industryFocus.primary.map((industry, idx) => (
                                <Card key={idx}>
                                    <CardHeader>
                                        <div className="flex flex-wrap justify-between items-start gap-2">
                                            <CardTitle className="min-w-0">{industry.name}</CardTitle>
                                            <Badge className="max-w-full whitespace-normal text-left bg-green-100 text-green-800">{industry.funding}</Badge>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-gray-700">{industry.description}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <div className="bg-gray-50 p-4 sm:p-6 rounded-xl">
                            <h3 className="font-bold mb-4">Emerging Sectors with Growing Funding</h3>
                            <div className="flex flex-wrap gap-2">
                                {state.industryFocus.emerging.map((sector, i) => (
                                    <Badge key={i} variant="outline" className="max-w-full whitespace-normal text-left text-sm sm:text-base px-3 sm:px-4 py-1.5 sm:py-2">{sector}</Badge>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Success Stories Section */}
                    <section id="success" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Success Stories
                        </h2>

                        <div className="grid md:grid-cols-3 gap-6">
                            {state.successStories.map((story, idx) => (
                                <Card key={idx} className="bg-gradient-to-br from-green-50 to-blue-50">
                                    <CardHeader>
                                        <CardTitle className="text-lg">{story.company}</CardTitle>
                                        <CardDescription>{story.grant}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-green-600 mb-2">{story.amount}</div>
                                        <p className="text-gray-600 text-sm">{story.outcome}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>

                    {/* Expert Tips Section */}
                    <section id="tips" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Expert Tips for {state.name} Funding
                        </h2>

                        <div className="space-y-4">
                            {state.expertTips.map((tip, idx) => (
                                <ExpertTipBox key={idx} type={tip.type} title={tip.title}>
                                    <div dangerouslySetInnerHTML={{ __html: tip.content }} />
                                </ExpertTipBox>
                            ))}
                        </div>
                    </section>

                    {/* FAQs Section */}
                    <section id="faqs" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Frequently Asked Questions
                        </h2>

                        <div className="space-y-4">
                            {state.faqs.map((faq, idx) => (
                                <Card key={idx}>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-start">
                                            <HelpCircle className="w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-1" />
                                            {faq.question}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-gray-700 ml-7">{faq.answer}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>

                    {/* Common Questions Section - Query-Based H2s for SEO */}
                    <section id="common-questions" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Common Questions About {state.name} Business Grants
                        </h2>
                        <p className="text-gray-600 mb-8">
                            Get detailed answers to the most frequently searched questions about business funding in {state.name}.
                        </p>

                        <div className="space-y-8">
                            {getQueryBasedSections(state).map((section, idx) => (
                                <article key={idx} className="border-b border-gray-200 pb-6 last:border-0">
                                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                                        {section.question}
                                    </h3>
                                    <p className="text-gray-700 leading-relaxed">
                                        {section.answer}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </section>

                    {/* Resources Section */}
                    <section id="resources" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">

                            Official Resources
                        </h2>

                        <div className="grid md:grid-cols-2 gap-4">
                            {state.resources.map((resource, idx) => (
                                <Card key={idx} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center">
                                            <ExternalLink className="w-4 h-4 mr-2 text-green-600" />
                                            {resource.name}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-gray-600 mb-3">{resource.description}</p>
                                        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">
                                            Visit Website →
                                        </a>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>

                    {/* Related Programs Section - Query Expanders for Secondary Keywords */}
                    <section id="related-programs" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Related Grant Programs in {state.name}
                        </h2>
                        <p className="text-gray-600 mb-6">
                            Explore additional funding opportunities and related searches for {state.name} businesses.
                        </p>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {getQueryExpanders(state).map((phrase, idx) => (
                                <div key={idx} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-green-50 transition-colors">
                                    <ChevronRight className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                                    <span className="text-gray-700 text-sm">{phrase}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Intent-Clustered Internal Links for SEO Authority */}
                    <section id="related-guides" className="mb-12">
                        <h2 className="text-3xl font-bold mb-6 text-gray-900">
                            Related {state.name} Funding Resources
                        </h2>
                        <p className="text-gray-600 mb-6">
                            Explore verified grant guides and funding strategies directly relevant to {state.name} businesses.
                        </p>

                        <div className="grid md:grid-cols-2 gap-4">
                            {getRelatedGuides(state).map((guideSlug, idx) => (
                                <Link
                                    key={idx}
                                    href={`/guides/${guideSlug}`}
                                    className="flex items-center p-4 border rounded-lg hover:border-green-500 hover:shadow-md transition-all group"
                                >
                                    <BookOpen className="w-5 h-5 text-green-600 mr-3 flex-shrink-0" />
                                    <span className="text-gray-700 group-hover:text-green-600 capitalize">
                                        {guideSlug.replace(/-/g, ' ').replace('apply ', 'How to Apply for ').replace('guide', 'Guide')}
                                    </span>
                                    <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
                                </Link>
                            ))}
                        </div>

                        {/* Intent-Based Hub Links (Topical Cluster Anchors) */}
                        <div className="mt-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl">
                            <h3 className="font-bold text-lg mb-4">🔗 {state.name} Funding Cluster</h3>
                            <div className="flex flex-wrap gap-4 mb-6">
                                <Link href={`/grants/${state.abbreviation.toLowerCase()}`} className="inline-flex items-center text-green-700 hover:underline text-sm font-bold">
                                    <MapPin className="w-4 h-4 mr-1" /> {state.name} City &amp; Sector Directory
                                </Link>
                                <Link href="/usa" className="inline-flex items-center text-green-600 hover:underline text-sm font-semibold">
                                    <MapPin className="w-4 h-4 mr-1" /> All USA State Grants
                                </Link>
                                <Link href="/blog/usa-federal-grants" className="inline-flex items-center text-green-600 hover:underline text-sm font-semibold">
                                    <Building className="w-4 h-4 mr-1" /> Federal Grants Guide
                                </Link>
                                <Link href="/blog/state-province-grants" className="inline-flex items-center text-green-600 hover:underline text-sm font-semibold">
                                    <Globe className="w-4 h-4 mr-1" /> State vs Province Comparison
                                </Link>
                                <Link href="/guides" className="inline-flex items-center text-green-600 hover:underline text-sm font-semibold">
                                    <BookOpen className="w-4 h-4 mr-1" /> All Guides
                                </Link>
                            </div>

                            {localPseo.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-slate-200/60">
                                    <h4 className="font-bold text-sm text-slate-800 mb-3 flex items-center gap-1">
                                        <MapPin className="w-4 h-4 text-green-600" /> Municipal & Local Industry Grant Guides:
                                    </h4>
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                        {localPseo.map((page, pIdx) => (
                                            <Link 
                                                key={pIdx} 
                                                href={`/grants/${page.provinceSlug}/${page.citySlug}/${page.industrySlug}`} 
                                                className="text-xs text-green-700 hover:text-green-800 hover:underline flex items-center gap-1 truncate"
                                            >
                                                • {page.cityName} {page.industryName.replace(' and ', ' & ')}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Global Grant Guide Component Removed Check (Anti-AI Spam) */}


                    {/* CTA Section */}
                    <section className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-8 text-white text-center">
                        <h3 className="text-2xl font-bold mb-4">Get Your {state.name} Funding Match Report</h3>
                        <p className="mb-6 text-green-100">
                            Turn this research into a personalized, self-serve funding shortlist
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button size="lg" className="bg-white text-green-700 hover:bg-gray-100" asChild>
                                <a href={`/api/growth-os/onsite-click?surface=state-page&context=${encodeURIComponent(state.slug)}&offer=match-report`}>Get Match Report ($19)</a>
                            </Button>
                            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" asChild>
                                <Link href="/grant-finder">Use Grant Finder Tool</Link>
                            </Button>
                        </div>
                    </section>

                    {/* Last Updated */}
                    <div className="mt-8 text-center text-gray-500 text-sm">
                        Last updated: October 2026
                    </div>
                        </article>

                        {/* Sidebar Column (Recommended Reading) */}
                        <aside className="lg:col-span-1 space-y-8">
                            {/* Sticky Container */}
                            <div className="sticky top-24">
                                
                                {/* Comparison Guides Widget */}
                                <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden mb-8">
                                    <div className="bg-indigo-600 text-white p-4 font-bold flex items-center">
                                        <TrendingUp className="w-5 h-5 mr-2" /> Top Comparisons
                                    </div>
                                    <div className="p-4 space-y-4">
                                        <Link href="/blog/sba-7a-loans-vs-state-grants-comparison" className="block group">
                                            <p className="text-xs font-semibold text-indigo-600 uppercase mb-1">Strategy Guide</p>
                                            <h4 className="text-gray-900 font-bold group-hover:text-indigo-600 transition-colors line-clamp-2 text-sm leading-tight">
                                                SBA 7(a) Loans vs. State Grants: Which Should You Apply For First?
                                            </h4>
                                        </Link>
                                        <hr className="border-gray-100" />
                                        <Link href="/blog/sbir-sttr-complete-guide" className="block group">
                                            <p className="text-xs font-semibold text-blue-600 uppercase mb-1">Federal R&amp;D</p>
                                            <h4 className="text-gray-900 font-bold group-hover:text-blue-600 transition-colors line-clamp-2 text-sm leading-tight">
                                                SBIR &amp; STTR Grants Complete Guide 2026: Federal Non-Dilutive R&amp;D Funding
                                            </h4>
                                        </Link>
                                        <hr className="border-gray-100" />
                                        <Link href="/blog/usda-reap-grant-vs-utility-rebates" className="block group">
                                            <p className="text-xs font-semibold text-green-600 uppercase mb-1">Clean Energy</p>
                                            <h4 className="text-gray-900 font-bold group-hover:text-green-600 transition-colors line-clamp-2 text-sm leading-tight">
                                                USDA REAP Status (Grants Paused, Loans Open) vs. Local Utility Rebates
                                            </h4>
                                        </Link>
                                    </div>
                                </div>

                                {/* Top 10 Listicles Widget */}
                                <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
                                    <div className="bg-gray-900 text-white p-4 font-bold flex items-center">
                                        <BookOpen className="w-5 h-5 mr-2 text-blue-400" /> Recommended Reading
                                    </div>
                                    <ul className="divide-y divide-gray-100">
                                        <li>
                                            <Link href="/blog/top-10-no-equity-grants-black-female-entrepreneurs" className="block p-4 hover:bg-gray-50 transition-colors group">
                                                <h4 className="text-gray-900 font-semibold group-hover:text-blue-600 text-sm leading-tight mb-2">
                                                    Top 10 No-Equity Grants for Black Female Entrepreneurs in 2026
                                                </h4>
                                                <p className="text-xs text-gray-500 line-clamp-2">Discover 10 massive localized demographic funds targeting underrepresented founders without taking cap table points.</p>
                                            </Link>
                                        </li>
                                        <li>
                                            <Link href="/blog/7-startup-accelerators-california-free-money" className="block p-4 hover:bg-gray-50 transition-colors group">
                                                <h4 className="text-gray-900 font-semibold group-hover:text-blue-600 text-sm leading-tight mb-2">
                                                    7 Startup Accelerators in California That Give Free Money in 2026
                                                </h4>
                                                <p className="text-xs text-gray-500 line-clamp-2">Avoid the 7% standard VC massive cut. These specialized state and corporate hubs give free runway.</p>
                                            </Link>
                                        </li>
                                        <li>
                                            <Link href="/blog/5-best-government-loans-agriculture-tech-startups" className="block p-4 hover:bg-gray-50 transition-colors group">
                                                <h4 className="text-gray-900 font-semibold group-hover:text-blue-600 text-sm leading-tight mb-2">
                                                    The 5 Best Government Loans for Agriculture Tech Startups in 2026
                                                </h4>
                                                <p className="text-xs text-gray-500 line-clamp-2">Compare massive USDA and FSA specialized debt facilities designed for scaling complex AgTech operations.</p>
                                            </Link>
                                        </li>
                                        <li>
                                            <Link href="/blog/sba-7a-loans-complete-guide" className="block p-4 hover:bg-gray-50 transition-colors group">
                                                <h4 className="text-gray-900 font-semibold group-hover:text-blue-600 text-sm leading-tight mb-2">
                                                    SBA 7(a) Loans Complete Guide 2026: Terms, Eligibility &amp; Caps
                                                </h4>
                                                <p className="text-xs text-gray-500 line-clamp-2">Learn eligibility requirements, lender terms, and how to secure up to $5M in SBA-backed capital.</p>
                                            </Link>
                                        </li>
                                    </ul>
                                    <div className="p-4 bg-gray-50 text-center border-t border-gray-100">
                                        <Link href="/blog" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center justify-center">
                                            View All Articles <TrendingUp className="w-4 h-4 ml-1" />
                                        </Link>
                                    </div>
                                </div>
                                
                                {/* Self-serve product widget */}
                                <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-100 text-center">
                                    <h4 className="font-bold text-blue-900 mb-2">Need a Complete Application Plan?</h4>
                                    <p className="text-sm text-blue-700 mb-4">Get the full report, action plan, and toolkit immediately—no call required.</p>
                                    <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white" asChild>
                                        <a href={`/api/growth-os/onsite-click?surface=state-page&context=${encodeURIComponent(state.slug)}&offer=bundle`}>Get Complete Blueprint ($79)</a>
                                    </Button>
                                </div>

                            </div>
                        </aside>
                    </div>
                </div>
            </main>

            {/* Dynamic Cross-Links — contextual per state */}
            <section className="py-12 bg-gray-50 border-t">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Explore More Funding</h2>

                    {/* Row 1: Neighboring States (same region) */}
                    {(() => {
                        const allStates = getAllStateDetails();
                        const neighbors = allStates
                            .filter(s => s.region === state.region && s.slug !== state.slug)
                            .slice(0, 4);
                        return neighbors.length > 0 ? (
                            <div className="mb-8">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">📍 Nearby {state.region} States</h3>
                                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {neighbors.map(s => (
                                        <Link key={s.slug} href={`/usa/${s.slug}`} className="group block p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all">
                                            <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 mb-1 text-sm">🏛️ {s.name} Grants</h4>
                                            <p className="text-xs text-gray-600">{s.heroStats.totalFunding} • {s.heroStats.programCount} programs</p>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ) : null;
                    })()}

                    {/* Row 2: Industry-matched blog posts */}
                    <div className="mb-8">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">📚 Related Funding Guides</h3>
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Link href="/usa" className="group block p-4 bg-white rounded-xl border border-gray-200 hover:border-green-500 hover:shadow-md transition-all">
                                <h4 className="font-semibold text-gray-900 group-hover:text-green-600 mb-1 text-sm">🇺🇸 All USA Grants</h4>
                                <p className="text-xs text-gray-600">50 states, 5,000+ programs</p>
                            </Link>
                            <Link href="/usa/technology-startup-grants" className="group block p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all">
                                <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 mb-1 text-sm">🇺🇸 Federal SBIR/STTR</h4>
                                <p className="text-xs text-gray-600">All federal R&D agencies</p>
                            </Link>
                            {state.industryFocus.primary.slice(0, 2).map((ind, i) => (
                                <Link key={i} href={`/blog/${ind.name.toLowerCase().includes('tech') ? 'ai-machine-learning-grants' : ind.name.toLowerCase().includes('clean') ? 'clean-tech-energy-grants' : ind.name.toLowerCase().includes('bio') || ind.name.toLowerCase().includes('health') ? 'biotech-life-sciences-grants' : ind.name.toLowerCase().includes('agri') ? 'usda-sbir-agtech-grants' : 'small-business-grants-complete-guide'}`} className="group block p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-500 hover:shadow-md transition-all">
                                    <h4 className="font-semibold text-gray-900 group-hover:text-purple-600 mb-1 text-sm">💡 {ind.name} Grants</h4>
                                    <p className="text-xs text-gray-600">{ind.funding} available</p>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Row 3: City pages within this state */}
                    {state.cityGuides && state.cityGuides.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">🏙️ {state.name} City Guides</h3>
                            
                            <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-3">
                                {state.cityGuides.slice(0, 12).map(city => (
                                    <Link key={city.city} href={`/usa/${state.slug}/${toCitySlug(city.city)}`} className="group block p-3 bg-white rounded-lg border border-gray-200 hover:border-green-500 hover:shadow-sm transition-all text-center">
                                        <span className="text-sm font-medium text-gray-900 group-hover:text-green-600">{city.city}</span>
                                    </Link>
                                ))}
                            </div>

                            {state.cityGuides.length > 12 && (
                                <details className="mt-4 group">
                                    <summary className="text-sm font-semibold text-green-600 hover:text-green-700 cursor-pointer list-none flex items-center justify-center gap-1 py-2 bg-gray-50 border border-gray-200 rounded-lg max-w-xs mx-auto transition-all">
                                        <span>Show All {state.cityGuides.length} Cities</span>
                                        <ChevronRight className="w-4 h-4 transform group-open:rotate-90 transition-transform" />
                                    </summary>
                                    <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-3 mt-4">
                                        {state.cityGuides.slice(12).map(city => (
                                            <Link key={city.city} href={`/usa/${state.slug}/${toCitySlug(city.city)}`} className="group block p-3 bg-white rounded-lg border border-gray-200 hover:border-green-500 hover:shadow-sm transition-all text-center">
                                                <span className="text-sm font-medium text-gray-900 group-hover:text-green-600">{city.city}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </details>
                            )}
                        </div>
                    )}
                </div>
            </section>

            <Footer />
        </div>
    );
}
