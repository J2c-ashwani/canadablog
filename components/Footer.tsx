'use client';

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState, FormEvent } from 'react';
import { usePathname } from 'next/navigation';
import { RelatedTopics } from "@/components/RelatedTopics";
import { OrganicProductLadder } from '@/components/products/OrganicProductLadder';
import { SocialIconsRow } from '@/components/SocialLinks';

export function Footer() {
  const pathname = usePathname() || '/';
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isExistingLadderRoute = pathname === '/'
    || /^\/blog\/[^/]+\/?$/.test(pathname)
    || /^\/grants\/[^/]+\/[^/]+\/[^/]+\/?$/.test(pathname);
  const isTransactionalRoute = /^\/(?:admin|affiliates|api|apply|audit|booking|calculator|download|funding-calculator|mca|membership|priority-processing|products|thank-you)(?:\/|$)/.test(pathname) || /^\/advertise\/order(?:\/|$)/.test(pathname);
  const showOrganicProductLadder = !isExistingLadderRoute && !isTransactionalRoute;
  const footerOfferHref = (offer: 'match-report' | 'toolkit' | 'action-plan' | 'bundle' | 'membership') => {
    const params = new URLSearchParams({ surface: 'footer', context: pathname, offer });
    return `/api/growth-os/onsite-click?${params.toString()}`;
  };

  const handleFooterSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!email) {
      alert('Please enter your email address');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          name: '',
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Success! Check your email for the free grant guide.');
        setEmail('');
      } else {
        alert(data.error || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      alert('Failed to subscribe. Please try again.');
      console.error('Subscription error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {showOrganicProductLadder && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <OrganicProductLadder surface="footer" context={pathname} />
        </div>
      )}
      <RelatedTopics />
      <footer className="bg-gray-900 text-white pb-24 md:pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Image
                src="/logo.png"
                alt="FSI Digital"
                width={120}
                height={32}
                className="h-8 w-auto object-contain bg-white rounded px-1"
              />
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Your trusted source for government grants and funding opportunities for startups and small businesses in
              USA and Canada.
            </p>

            {/* Official Social Channels */}
            <div className="pt-1">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-gray-300 mb-2">Connect With Us</h4>
              <SocialIconsRow variant="branded" className="flex items-center space-x-2" iconClassName="w-4 h-4" />
            </div>

            {/* Resources Links */}
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-gray-300">Resources</h4>
              <div className="flex flex-col space-y-1">
                <Link href="/sample-report" className="text-indigo-400 hover:text-indigo-300 font-semibold text-sm">
                  Sample Report
                </Link>
                <Link href="/testimonials" className="text-gray-400 hover:text-white text-sm">
                  Success Stories
                </Link>
                <Link href="/customer-success" className="text-gray-400 hover:text-white text-sm">
                  Customer Case Studies
                </Link>
                <Link href="/about-founder" className="text-gray-400 hover:text-white text-sm">
                  About the Founder
                </Link>
                <Link href="/program-updates" className="text-gray-400 hover:text-white text-sm">
                  Program Updates Log
                </Link>
                <Link href="/blog" className="text-gray-400 hover:text-white text-sm">
                  Expert Insights
                </Link>
                <Link href="/download" className="text-emerald-400 hover:text-emerald-300 font-semibold text-sm">
                  Free Download Center
                </Link>
                <Link href="/contact" data-google-vignette="false" className="text-gray-400 hover:text-white text-sm">
                  Contact
                </Link>
                <Link href="/guides" className="text-gray-400 hover:text-white text-sm">
                  Grant Guides
                </Link>
                <Link href="/resources" className="text-gray-400 hover:text-white text-sm">
                  Business Tools
                </Link>
                <Link href="/partners" data-google-vignette="false" className="text-gray-400 hover:text-white text-sm">
                  Funding Partners
                </Link>
                <Link href="/advertise" data-google-vignette="false" className="text-gray-400 hover:text-white text-sm">
                  Advertise &amp; Publish
                </Link>
                <Link href="/affiliates" data-google-vignette="false" className="text-gray-400 hover:text-white text-sm">
                  Affiliate Program
                </Link>
                <Link href="/methodology" className="text-gray-400 hover:text-white text-sm">
                  Research Methodology
                </Link>
              </div>
            </div>

            {/* Popular Guides (SEO Internal Links) */}
            <div className="space-y-2 mt-4">
              <h4 className="font-semibold text-sm text-gray-300">High-Intent Guides</h4>
              <div className="flex flex-col space-y-1">
                <Link href="/blog/quebec-small-business-grants-guide" className="text-gray-400 hover:text-white text-sm">
                  Quebec Small Business Grants
                </Link>
                <Link href="/blog/nih-sbir-biotech-grants" className="text-gray-400 hover:text-white text-sm">
                  NIH SBIR Biotech Grants
                </Link>
                <Link href="/blog/nasa-sbir-space-tech-grants" className="text-gray-400 hover:text-white text-sm">
                  NASA SBIR Space Tech
                </Link>
                <Link href="/blog/dod-sbir-defense-tech-grants" className="text-gray-400 hover:text-white text-sm">
                  DoD SBIR Defense Tech
                </Link>
                <Link href="/blog/sba-microloans-complete-guide" className="text-gray-400 hover:text-white text-sm">
                  SBA Microloans Guide
                </Link>
              </div>
            </div>

            {/* Founder Tool Highlight - TwinGenie */}
            <div className="mt-4 pt-4 border-t border-gray-800 rounded-lg bg-gray-800/40 p-3">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Founder Tool</span>
                <span className="text-[9px] bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-800/80">AI Twin</span>
              </div>
              <p className="text-xs text-gray-200 font-semibold mt-1">Meet Your AI Twin</p>
              <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                A personal AI companion that learns your communication style, priorities, and preferences.
              </p>
              <div className="flex flex-col space-y-1.5 mt-2.5">
                <Link
                  href="/founder-ai"
                  className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  Explore Founder AI Hub →
                </Link>
                <a 
                  href="https://play.google.com/store/apps/details?id=com.asmind.app&referrer=utm_source%3Dfsidigital%26utm_medium%3Dreferral%26utm_campaign%3Dfounder_ai_twin%26utm_content%3Dfooter_ecosystem" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Get TwinGenie on Google Play →
                </a>
              </div>
            </div>
          </div>

          {/* USA Grants */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">USA Grants</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/usa/federal-grants" className="text-gray-400 hover:text-white text-sm">
                  Federal Grants
                </Link>
              </li>
              <li>
                <Link href="/usa/small-business-grants" className="text-gray-400 hover:text-white text-sm">
                  Small Business Grants
                </Link>
              </li>
              <li>
                <Link href="/usa/women-entrepreneurs-grants" className="text-gray-400 hover:text-white text-sm">
                  Women Entrepreneurs
                </Link>
              </li>
              <li>
                <Link href="/usa/california" className="text-gray-400 hover:text-white text-sm">
                  California Grants
                </Link>
              </li>
              <li>
                <Link href="/usa/technology-startup-grants" className="text-gray-400 hover:text-white text-sm">
                  Technology Startups
                </Link>
              </li>
              <li>
                <Link href="/usa/new-york" className="text-gray-400 hover:text-white text-sm">
                  New York Grants
                </Link>
              </li>
              <li>
                <Link href="/usa/ohio" className="text-gray-400 hover:text-white text-sm">
                  Ohio Grants & Incentives
                </Link>
              </li>
            </ul>
          </div>

          {/* Canada Grants */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Canada Grants</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/canada/government-grants" className="text-gray-400 hover:text-white text-sm">
                  Government Grants
                </Link>
              </li>
              <li>
                <Link href="/canada/small-business-grants" className="text-gray-400 hover:text-white text-sm">
                  Small Business Grants
                </Link>
              </li>
              <li>
                <Link href="/canada/women-business-grants" className="text-gray-400 hover:text-white text-sm">
                  Women-Owned Business
                </Link>
              </li>
              <li>
                <Link href="/canada/indigenous-entrepreneur-grants" className="text-gray-400 hover:text-white text-sm">
                  Indigenous Entrepreneurs
                </Link>
              </li>
              <li>
                <Link href="/canada/innovation-grants" className="text-gray-400 hover:text-white text-sm">
                  Innovation Grants
                </Link>
              </li>
              <li>
                <Link href="/canada/green-energy-grants" className="text-gray-400 hover:text-white text-sm">
                  Green Energy
                </Link>
              </li>
              <li>
                <Link href="/blog/canada-startup-funding-grants-guide" className="text-gray-400 hover:text-white text-sm">
                  Canada Startup Funding
                </Link>
              </li>
              <li>
                <Link href="/blog/canada-irap-grants-2026" className="text-gray-400 hover:text-white text-sm">
                  Canada IRAP Grants
                </Link>
              </li>
            </ul>
          </div>

          {/* Business Funding Resources (New Column) */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Funding Resources</h3>
            <ul className="space-y-2">
              <li className="text-gray-300 font-bold text-[10px] uppercase tracking-wider mt-3 mb-1">Top Programs</li>
              <li>
                <Link href="/programs/irap-grant" className="text-gray-400 hover:text-white text-sm">
                  IRAP Grant Guide
                </Link>
              </li>
              <li>
                <Link href="/programs/sred-tax-credit" className="text-gray-400 hover:text-white text-sm">
                  SR&ED Tax Credit
                </Link>
              </li>
              <li>
                <Link href="/programs/canexport" className="text-gray-400 hover:text-white text-sm">
                  CanExport SMEs
                </Link>
              </li>
              
              <li className="text-gray-300 font-bold text-[10px] uppercase tracking-wider mt-3 mb-1">Paid Products</li>
              <li>
                <a href={footerOfferHref('match-report')} rel="nofollow" className="text-gray-400 hover:text-white text-sm">
                  Funding Match Report ($19)
                </a>
              </li>
              <li>
                <a href={footerOfferHref('action-plan')} rel="nofollow" className="text-gray-400 hover:text-white text-sm">
                  Funding Action Plan ($49)
                </a>
              </li>
              <li>
                <a href={footerOfferHref('toolkit')} rel="nofollow" className="text-gray-400 hover:text-white text-sm">
                  Application Toolkit ($29)
                </a>
              </li>
              <li>
                <a href={footerOfferHref('bundle')} rel="nofollow" className="text-gray-400 hover:text-white text-sm">
                  Complete Funding Blueprint ($79)
                </a>
              </li>
              <li>
                <a href={footerOfferHref('membership')} rel="nofollow" className="text-emerald-400 hover:text-emerald-300 font-bold text-sm">
                  Funding Watch ($29/month)
                </a>
              </li>
              
              <li className="text-gray-300 font-bold text-[10px] uppercase tracking-wider mt-3 mb-1">Industries</li>
              <li>
                <Link href="/grants/industry/saas-companies" className="text-gray-400 hover:text-white text-sm">
                  SaaS Companies
                </Link>
              </li>
              <li>
                <Link href="/grants/industry/manufacturers" className="text-gray-400 hover:text-white text-sm">
                  Manufacturers
                </Link>
              </li>
              <li>
                <Link href="/grants/industry/agriculture" className="text-gray-400 hover:text-white text-sm">
                  Agri-Food Sector
                </Link>
              </li>

              <li className="text-gray-300 font-bold text-[10px] uppercase tracking-wider mt-3 mb-1">Locations</li>
              <li>
                <Link href="/grants/location/ontario" className="text-gray-400 hover:text-white text-sm">
                  Ontario Grants
                </Link>
              </li>
              <li>
                <Link href="/grants/location/british-columbia" className="text-gray-400 hover:text-white text-sm">
                  British Columbia
                </Link>
              </li>
              <li>
                <Link href="/grants/location/california" className="text-gray-400 hover:text-white text-sm">
                  California
                </Link>
              </li>

              <li className="text-gray-300 font-bold text-[10px] uppercase tracking-wider mt-3 mb-1">Case Studies</li>
              <li>
                <Link href="/case-studies" className="text-gray-400 hover:text-white text-sm">
                  Funding Scenarios
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Pages */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Legal & Editorial</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/privacy" className="text-gray-400 hover:text-white text-sm">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-gray-400 hover:text-white text-sm">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy" className="text-gray-400 hover:text-white text-sm">
                  Editorial Policy
                </Link>
              </li>
              <li>
                <Link href="/about/author" className="text-gray-400 hover:text-white text-sm">
                  Editor Profile
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-gray-400 hover:text-white text-sm">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="text-gray-400 hover:text-white text-sm">
                  Sitemap
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter - Working Form */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Grant Alerts</h3>
            <p className="text-gray-400 text-sm">Stay informed about new funding opportunities and application deadlines.</p>
            <form onSubmit={handleFooterSubmit} className="space-y-2">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                disabled={isLoading}
              >
                {isLoading ? 'Sending...' : 'Get Free Grant Guide'}
              </Button>
            </form>
            <p className="text-gray-500 text-xs">No spam. Unsubscribe anytime.</p>
          </div>
        </div>

        {/* Sprint 9: High-Authority Internal Crawl Bridge for Discovered Hubs & Comparisons */}
        <div className="border-t border-gray-800 mt-10 pt-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div>
            <h4 className="font-bold text-gray-200 text-sm mb-3">Compare Grants &amp; Financing</h4>
            <ul className="space-y-1.5 text-gray-400">
              <li><Link href="/compare" className="hover:text-emerald-400 font-semibold">All 30+ Side-by-Side Comparisons →</Link></li>
              <li><Link href="/compare/csbfp-vs-bdc" className="hover:text-white">CSBFP vs BDC Small Business Financing</Link></li>
              <li><Link href="/compare/irap-vs-sif" className="hover:text-white">NRC-IRAP vs Strategic Innovation Fund (SIF)</Link></li>
              <li><Link href="/compare/nsf-vs-nih-sbir" className="hover:text-white">NSF vs NIH SBIR Biotech Grants</Link></li>
              <li><Link href="/compare/usda-reap-vs-doe-clean-energy" className="hover:text-white">USDA REAP vs DOE Clean Energy Grants</Link></li>
              <li><Link href="/compare/calcompetes-vs-etp" className="hover:text-white">California Competes Tax Credit vs ETP</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-200 text-sm mb-3">Flagship Provincial &amp; State Grids</h4>
            <ul className="space-y-1.5 text-gray-400">
              <li><Link href="/grants" className="hover:text-emerald-400 font-semibold">Explore Verified Grants Database →</Link></li>
              <li><Link href="/canada/ontario" className="hover:text-white">Ontario Small Business Grants &amp; Subsidies</Link></li>
              <li><Link href="/canada/british-columbia" className="hover:text-white">British Columbia Tech &amp; Innovation Grants</Link></li>
              <li><Link href="/canada/alberta" className="hover:text-white">Alberta Business &amp; Agri-Food Funding</Link></li>
              <li><Link href="/canada/quebec" className="hover:text-white">Quebec Innovation &amp; Export Subsidies</Link></li>
              <li><Link href="/usa/florida" className="hover:text-white">Florida Business Grants &amp; Loans</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-200 text-sm mb-3">Priority Sector Guides (2026)</h4>
            <ul className="space-y-1.5 text-gray-400">
              <li><Link href="/blog/biotech-life-sciences-grants" className="hover:text-white">Biotech &amp; Life Sciences Funding Guide</Link></li>
              <li><Link href="/blog/california-tech-programs" className="hover:text-white">California Tech &amp; Accelerator Incentives</Link></li>
              <li><Link href="/blog/british-columbia-innovation-grants" className="hover:text-white">BC Innovation &amp; Clean Energy Grants</Link></li>
              <li><Link href="/blog/atlantic-canada-innovation-grants" className="hover:text-white">Atlantic Canada (ACOA) Innovation Funding</Link></li>
              <li><Link href="/blog/agriculture-grants-2026" className="hover:text-white">Agriculture &amp; Agri-Food Canada Grants</Link></li>
              <li><Link href="/calculator" className="hover:text-emerald-400 font-semibold">Interactive Grant Eligibility Calculator →</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="text-gray-500 text-xs mb-6 max-w-4xl leading-relaxed space-y-2">
            <p>
              Disclaimer: FSI Digital is an independent private consultancy. We are not affiliated with, endorsed by, or associated with the Government of Canada, the Government of the United States, or any official federal, provincial, or state funding agency.
            </p>
            <p className="text-gray-400">
              Funding information is periodically reviewed. Program availability, eligibility and application deadlines are subject to change. Always confirm details with the official funding provider.
            </p>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <p suppressHydrationWarning className="text-gray-400 text-sm">© {new Date().getFullYear()} FSI Digital. All rights reserved.</p>
              <p className="text-gray-500 text-xs mt-1">
                🔒 Secure payments via PayPal | SSL encrypted website | Privacy-first data handling
              </p>
            </div>
            <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-4 mt-2 md:mt-0 w-full md:w-auto">
              <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2 max-w-full">
                <Link href="/privacy" className="text-gray-400 hover:text-white text-xs">
                  Privacy
                </Link>
                <Link href="/terms" className="text-gray-400 hover:text-white text-xs">
                  Terms
                </Link>
                <Link href="/contact" data-google-vignette="false" className="text-gray-400 hover:text-white text-xs">
                  Contact
                </Link>
                <Link href="/partners" data-google-vignette="false" className="text-gray-400 hover:text-white text-xs">
                  Partners
                </Link>
                <Link href="/affiliates" data-google-vignette="false" className="text-gray-400 hover:text-white text-xs">
                  Affiliates
                </Link>
                <div className="flex items-center pl-2 sm:border-l border-gray-700">
                  <SocialIconsRow variant="subtle" iconClassName="w-4 h-4" className="flex items-center space-x-2.5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
    </>
  )
}
