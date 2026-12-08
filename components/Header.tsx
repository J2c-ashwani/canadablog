"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { safeSessionStorage } from "@/lib/storage"
import { Menu, X, Search, ChevronDown, Sparkles } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { SOCIAL_CHANNELS } from "@/components/SocialLinks"

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [usaDropdownOpen, setUsaDropdownOpen] = useState(false)
  const [canadaDropdownOpen, setCanadaDropdownOpen] = useState(false)
  const [resourcesDropdownOpen, setResourcesDropdownOpen] = useState(false)
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname() || "/"

  const productHref = (offer: 'match-report' | 'toolkit' | 'action-plan' | 'bundle' | 'membership') =>
    `/api/growth-os/onsite-click?surface=header&context=${encodeURIComponent(pathname)}&offer=${offer}`

  const trackHeaderEvent = (eventName: string, metadata?: any) => {
    try {
      const email = typeof window !== 'undefined' ? sessionStorage.getItem('fsi_checkout_email') || '' : '';
      fetch("/api/subscriber/track-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          event: eventName,
          journeyId: typeof window !== 'undefined' ? sessionStorage.getItem('fsi_journey_id') || '' : '',
          funnelId: typeof window !== 'undefined' ? sessionStorage.getItem('fsi_funnel_id') || '' : '',
          ...metadata
        })
      }).catch(() => {});
    } catch (e) {}
  };

  // Capture the original entry landing page inside sessionStorage for revenue attribution
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (!safeSessionStorage.getItem("fsi_entry_url")) {
        const cleanPath = window.location.pathname;
        // Filter out utility and funnel pages to ensure we log a true content referrer
        if (
          cleanPath !== "/" &&
          !cleanPath.startsWith("/portfolio") &&
          !cleanPath.startsWith("/booking") &&
          !cleanPath.startsWith("/consultation") &&
          !cleanPath.startsWith("/search") &&
          !cleanPath.startsWith("/subscribe") &&
          !cleanPath.startsWith("/admin")
        ) {
          safeSessionStorage.setItem("fsi_entry_url", cleanPath);
          safeSessionStorage.setItem("fsi_first_touch_at", new Date().toISOString());
        }
      }
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
      setIsSearchOpen(false)
      setSearchQuery("")
    }
  }

  // Close dropdowns when clicking outside
  const closeDropdowns = () => {
    setUsaDropdownOpen(false)
    setCanadaDropdownOpen(false)
    setResourcesDropdownOpen(false)
    setProductsDropdownOpen(false)
  }

  return (
    <>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 backdrop-blur-sm bg-white/95">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-6 2xl:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20 2xl:h-24 gap-2 xl:gap-3 2xl:gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center flex-shrink-0">
              <Image
                src="/logo.png"
                alt="FSI Digital Logo"
                width={200}
                height={80}
                className="h-11 sm:h-14 2xl:h-20 w-auto object-contain"
                sizes="(max-width: 1536px) 150px, 200px"
                priority
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden xl:flex items-center space-x-1.5 2xl:space-x-4 flex-1 min-w-0 justify-center">
              <Link href="/" className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap">
                Home
              </Link>

              {/* USA Grants Dropdown - Desktop */}
              <div
                className="relative"
                onMouseLeave={() => setUsaDropdownOpen(false)}
              >
                <button
                  className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap flex items-center gap-1 py-2"
                  onClick={() => {
                    setUsaDropdownOpen(!usaDropdownOpen)
                    setCanadaDropdownOpen(false)
                  }}
                  onMouseEnter={() => setUsaDropdownOpen(true)}
                >
                  USA Grants
                  <ChevronDown className={`w-4 h-4 transition-transform ${usaDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {usaDropdownOpen && (
                  <div className="absolute top-full left-0 pt-1 w-48 z-50">
                    <div className="bg-white rounded-lg shadow-lg border">
                      <Link
                        href="/usa/federal-grants"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg"
                        onClick={closeDropdowns}
                      >
                        Federal Grants
                      </Link>
                      <Link
                        href="/usa/small-business-grants"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={closeDropdowns}
                      >
                        Small Business
                      </Link>
                      <Link
                        href="/usa/women-entrepreneurs-grants"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={closeDropdowns}
                      >
                        Women Entrepreneurs
                      </Link>
                      <Link
                        href="/usa/technology-startup-grants"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-b-lg"
                        onClick={closeDropdowns}
                      >
                        Tech Startups
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Canada Grants Dropdown - Desktop */}
              <div
                className="relative"
                onMouseLeave={() => setCanadaDropdownOpen(false)}
              >
                <button
                  className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap flex items-center gap-1 py-2"
                  onClick={() => {
                    setCanadaDropdownOpen(!canadaDropdownOpen)
                    setUsaDropdownOpen(false)
                  }}
                  onMouseEnter={() => setCanadaDropdownOpen(true)}
                >
                  Canada Grants
                  <ChevronDown className={`w-4 h-4 transition-transform ${canadaDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {canadaDropdownOpen && (
                  <div className="absolute top-full left-0 pt-1 w-48 z-50">
                    <div className="bg-white rounded-lg shadow-lg border">
                      <Link
                        href="/canada/government-grants"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg"
                        onClick={closeDropdowns}
                      >
                        Government Grants
                      </Link>
                      <Link
                        href="/canada/small-business-grants"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={closeDropdowns}
                      >
                        Small Business
                      </Link>
                      <Link
                        href="/canada/innovation-grants"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={closeDropdowns}
                      >
                        Innovation Grants
                      </Link>
                      <Link
                        href="/canada/women-business-grants"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-b-lg"
                        onClick={closeDropdowns}
                      >
                        Women-Owned Business
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link href="/calculator" data-google-vignette="false" className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap">
                Grant Calculator
              </Link>

              <Link href="/grant-finder" className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap">
                AI Grant Finder
              </Link>

              <Link
                href="/founder-ai"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs 2xl:text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/90 rounded-full transition-all whitespace-nowrap shadow-xs hover:border-indigo-300"
                title="TwinGenie - Personal AI Twin App for Founders"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                <span>TwinGenie App</span>
              </Link>

              {/* Products Dropdown - Desktop */}
              <div
                className="relative"
                onMouseLeave={() => setProductsDropdownOpen(false)}
              >
                <button
                  className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap flex items-center gap-1 py-2"
                  onClick={() => {
                    if (!productsDropdownOpen) {
                      trackHeaderEvent('header_products_opened');
                    }
                    setProductsDropdownOpen(!productsDropdownOpen)
                    setUsaDropdownOpen(false)
                    setCanadaDropdownOpen(false)
                    setResourcesDropdownOpen(false)
                  }}
                  onMouseEnter={() => {
                    if (!productsDropdownOpen) {
                      trackHeaderEvent('header_products_opened');
                    }
                    setProductsDropdownOpen(true)
                  }}
                >
                  Products
                  <ChevronDown className={`w-4 h-4 transition-transform ${productsDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {productsDropdownOpen && (
                  <div className="absolute top-full left-0 pt-1 w-56 z-50">
                    <div className="bg-white rounded-lg shadow-lg border">
                      <a
                        href={productHref('match-report')}
                        rel="nofollow"
                        className="block px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-50 rounded-t-lg font-medium"
                        onClick={closeDropdowns}
                      >
                        <div className="font-bold text-gray-900">Match Report</div>
                        <div className="text-[10px] text-gray-550">Instant matching report ($19)</div>
                      </a>
                      <a
                        href={productHref('toolkit')}
                        rel="nofollow"
                        className="block px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-50 font-medium"
                        onClick={closeDropdowns}
                      >
                        <div className="font-bold text-gray-900">Application Toolkit</div>
                        <div className="text-[10px] text-gray-550">Worksheets & playbooks ($29)</div>
                      </a>
                      <a
                        href={productHref('action-plan')}
                        rel="nofollow"
                        className="block px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-50 font-medium"
                        onClick={closeDropdowns}
                      >
                        <div className="font-bold text-gray-900">Action Plan</div>
                        <div className="text-[10px] text-gray-550">Budget & application checklists ($49)</div>
                      </a>
                      <a
                        href={productHref('bundle')}
                        rel="nofollow"
                        className="block px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-50 font-medium border-t"
                        onClick={closeDropdowns}
                      >
                        <div className="font-bold text-primary">Complete Funding Blueprint</div>
                        <div className="text-[10px] text-gray-550">All self-serve resources ($79)</div>
                      </a>
                      <a
                        href={productHref('membership')}
                        rel="nofollow"
                        className="block px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-50 rounded-b-lg font-medium"
                        onClick={closeDropdowns}
                      >
                        <div className="font-bold text-gray-900">Funding Watch</div>
                        <div className="text-[10px] text-gray-550">Personalized funding radar ($29/month)</div>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Resources Dropdown - Desktop */}
              <div
                className="relative"
                onMouseLeave={() => setResourcesDropdownOpen(false)}
              >
                <button
                  className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap flex items-center gap-1 py-2"
                  onClick={() => {
                    setResourcesDropdownOpen(!resourcesDropdownOpen)
                    setUsaDropdownOpen(false)
                    setCanadaDropdownOpen(false)
                  }}
                  onMouseEnter={() => setResourcesDropdownOpen(true)}
                >
                  Resources
                  <ChevronDown className={`w-4 h-4 transition-transform ${resourcesDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {resourcesDropdownOpen && (
                  <div className="absolute top-full left-0 pt-1 w-48 z-50">
                    <div className="bg-white rounded-lg shadow-lg border">
                      <Link
                        href="/download"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg font-medium"
                        onClick={closeDropdowns}
                      >
                        Download Center
                      </Link>
                      <Link
                        href="/blog"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-medium"
                        onClick={closeDropdowns}
                      >
                        Blog / News
                      </Link>
                      <Link
                        href="/guides"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-medium"
                        onClick={closeDropdowns}
                      >
                        Guides
                      </Link>
                      <Link
                        href="/expert-insights"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-medium"
                        onClick={closeDropdowns}
                      >
                        Expert Insights
                      </Link>
                      <Link
                        href="/advertise"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 font-medium"
                        onClick={closeDropdowns}
                      >
                        Advertise &amp; Publish
                      </Link>
                      <Link
                        href="/founder-ai"
                        className="block px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-b-lg font-semibold flex items-center justify-between"
                        onClick={closeDropdowns}
                      >
                        <span>TwinGenie App</span>
                        <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded">AI Twin</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link href="/about" className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap">
                About
              </Link>

              <Link href="/contact" data-google-vignette="false" className="text-gray-700 hover:text-primary font-medium text-xs 2xl:text-sm whitespace-nowrap">
                Contact
              </Link>
            </nav>

            {/* Search & Primary Lead Capture CTAs */}
            <div className="hidden xl:flex items-center flex-shrink-0 gap-1.5 2xl:gap-2">
              <Button
                className="whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs text-xs 2xl:text-sm px-2.5 2xl:px-3"
                size="sm"
                asChild
              >
                <Link href="/calculator">
                  Free Eligibility Check
                </Link>
              </Button>
              <Button
                variant="outline"
                className="whitespace-nowrap border-blue-200 text-blue-700 hover:bg-blue-50 font-semibold text-xs 2xl:text-sm px-2.5 2xl:px-3"
                size="sm"
                asChild
              >
                <a href={productHref('match-report')} rel="nofollow">Match Report ($19)</a>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="px-2.5 2xl:px-3"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Search Grants"
              >
                <Search className="w-4 h-4" />
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button className="xl:hidden p-2 -mr-2 flex-shrink-0" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle menu">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu - FIXED WITH SUBMENUS */}
          {isMenuOpen && (
            <div className="xl:hidden py-4 border-t border-gray-200 bg-white">
              <nav className="flex flex-col space-y-1">
                <Link
                  href="/"
                  className="text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 px-4 rounded-lg transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Home
                </Link>

                {/* USA Grants Mobile Submenu */}
                <div className="px-4">
                  <button
                    className="w-full text-left text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 rounded-lg transition-colors flex items-center justify-between"
                    onClick={() => setUsaDropdownOpen(!usaDropdownOpen)}
                  >
                    USA Grants
                    <ChevronDown className={`w-4 h-4 transition-transform ${usaDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {usaDropdownOpen && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-3">
                      <Link
                        href="/usa/federal-grants"
                        className="block text-sm text-gray-600 hover:text-primary py-2"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setUsaDropdownOpen(false)
                        }}
                      >
                        Federal Grants
                      </Link>
                      <Link
                        href="/usa/small-business-grants"
                        className="block text-sm text-gray-600 hover:text-primary py-2"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setUsaDropdownOpen(false)
                        }}
                      >
                        Small Business
                      </Link>
                      <Link
                        href="/usa/women-entrepreneurs-grants"
                        className="block text-sm text-gray-600 hover:text-primary py-2"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setUsaDropdownOpen(false)
                        }}
                      >
                        Women Entrepreneurs
                      </Link>
                      <Link
                        href="/usa/technology-startup-grants"
                        className="block text-sm text-gray-600 hover:text-primary py-2"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setUsaDropdownOpen(false)
                        }}
                      >
                        Tech Startups
                      </Link>
                    </div>
                  )}
                </div>

                {/* Canada Grants Mobile Submenu */}
                <div className="px-4">
                  <button
                    className="w-full text-left text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 rounded-lg transition-colors flex items-center justify-between"
                    onClick={() => setCanadaDropdownOpen(!canadaDropdownOpen)}
                  >
                    Canada Grants
                    <ChevronDown className={`w-4 h-4 transition-transform ${canadaDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {canadaDropdownOpen && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-3">
                      <Link
                        href="/canada/government-grants"
                        className="block text-sm text-gray-600 hover:text-primary py-2"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setCanadaDropdownOpen(false)
                        }}
                      >
                        Government Grants
                      </Link>
                      <Link
                        href="/canada/small-business-grants"
                        className="block text-sm text-gray-600 hover:text-primary py-2"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setCanadaDropdownOpen(false)
                        }}
                      >
                        Small Business
                      </Link>
                      <Link
                        href="/canada/innovation-grants"
                        className="block text-sm text-gray-600 hover:text-primary py-2"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setCanadaDropdownOpen(false)
                        }}
                      >
                        Innovation Grants
                      </Link>
                      <Link
                        href="/canada/women-business-grants"
                        className="block text-sm text-gray-600 hover:text-primary py-2"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setCanadaDropdownOpen(false)
                        }}
                      >
                        Women-Owned Business
                      </Link>
                    </div>
                  )}
                </div>

                <Link
                  href="/calculator"
                  data-google-vignette="false"
                  className="text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 px-4 rounded-lg transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Grant Calculator
                </Link>

                <Link
                  href="/grant-finder"
                  className="text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 px-4 rounded-lg transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  AI Grant Finder
                </Link>

                <Link
                  href="/founder-ai"
                  className="text-indigo-700 hover:text-indigo-800 hover:bg-indigo-50 font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-between bg-indigo-50/70 border border-indigo-100"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                    <span>TwinGenie App</span>
                  </div>
                  <span className="text-[11px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full">
                    AI Twin
                  </span>
                </Link>

                {/* <Link
                  href="/resources"
                  className="text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 px-4 rounded-lg transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Business Tools
                </Link> */}

                {/* Products Mobile Submenu */}
                <div className="px-4">
                  <button
                    className="w-full text-left text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 rounded-lg transition-colors flex items-center justify-between"
                    onClick={() => {
                      if (!productsDropdownOpen) {
                        trackHeaderEvent('header_products_opened');
                      }
                      setProductsDropdownOpen(!productsDropdownOpen);
                    }}
                  >
                    Products
                    <ChevronDown className={`w-4 h-4 transition-transform ${productsDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {productsDropdownOpen && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-3">
                      <a
                        href={productHref('match-report')}
                        rel="nofollow"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setProductsDropdownOpen(false);
                        }}
                      >
                        Match Report ($19)
                      </a>
                      <a
                        href={productHref('toolkit')}
                        rel="nofollow"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setProductsDropdownOpen(false);
                        }}
                      >
                        Application Toolkit ($29)
                      </a>
                      <a
                        href={productHref('action-plan')}
                        rel="nofollow"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setProductsDropdownOpen(false);
                        }}
                      >
                        Action Plan ($49)
                      </a>
                      <a
                        href={productHref('bundle')}
                        rel="nofollow"
                        className="block text-sm text-blue-600 hover:text-blue-700 py-2 font-bold border-t mt-1 pt-2"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setProductsDropdownOpen(false);
                        }}
                      >
                        Complete Funding Blueprint ($79)
                      </a>
                      <a
                        href={productHref('membership')}
                        rel="nofollow"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setProductsDropdownOpen(false);
                        }}
                      >
                        Funding Watch ($29/month)
                      </a>
                    </div>
                  )}
                </div>

                {/* Resources Mobile Submenu */}
                <div className="px-4">
                  <button
                    className="w-full text-left text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 rounded-lg transition-colors flex items-center justify-between"
                    onClick={() => setResourcesDropdownOpen(!resourcesDropdownOpen)}
                  >
                    Resources
                    <ChevronDown className={`w-4 h-4 transition-transform ${resourcesDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {resourcesDropdownOpen && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-gray-200 pl-3">
                      <Link
                        href="/download"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setResourcesDropdownOpen(false)
                        }}
                      >
                        Download Center
                      </Link>
                      <Link
                        href="/blog"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setResourcesDropdownOpen(false)
                        }}
                      >
                        Blog / News
                      </Link>
                      <Link
                        href="/guides"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setResourcesDropdownOpen(false)
                        }}
                      >
                        Guides
                      </Link>
                      <Link
                        href="/expert-insights"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setResourcesDropdownOpen(false)
                        }}
                      >
                        Expert Insights
                      </Link>
                      <Link
                        href="/advertise"
                        className="block text-sm text-gray-600 hover:text-primary py-2 font-medium"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setResourcesDropdownOpen(false)
                        }}
                      >
                        Advertise &amp; Publish
                      </Link>
                      <Link
                        href="/founder-ai"
                        className="block text-sm text-indigo-600 hover:text-indigo-700 py-2 font-semibold flex items-center justify-between"
                        onClick={() => {
                          setIsMenuOpen(false)
                          setResourcesDropdownOpen(false)
                        }}
                      >
                        <span>TwinGenie App</span>
                        <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded">AI Twin</span>
                      </Link>
                    </div>
                  )}
                </div>

                <Link
                  href="/about"
                  className="text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 px-4 rounded-lg transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  About
                </Link>

                <Link
                  href="/contact"
                  data-google-vignette="false"
                  className="text-gray-700 hover:text-primary hover:bg-gray-50 font-medium py-3 px-4 rounded-lg transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Contact
                </Link>

                <div className="pt-4 px-4 space-y-3">
                  <Button
                    variant="outline"
                    className="w-full bg-transparent h-12"
                    onClick={() => {
                      setIsSearchOpen(true)
                      setIsMenuOpen(false)
                    }}
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Search Grants
                  </Button>
                  <Button
                    className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 h-12 text-white font-semibold"
                    asChild
                  >
                    <Link href="/download" onClick={() => setIsMenuOpen(false)}>
                      Get Free Guide
                    </Link>
                  </Button>
                  <Button className="w-full bg-gradient-to-r from-primary to-secondary h-12" asChild>
                    <Link href="/grant-finder" data-google-vignette="false" onClick={() => setIsMenuOpen(false)}>
                      Check My Eligibility →
                    </Link>
                  </Button>
                </div>

                {/* Mobile Drawer Official Social Channels */}
                <div className="pt-4 px-4 border-t border-gray-100 mt-2">
                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2.5">
                    Official Social Channels
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {SOCIAL_CHANNELS.map((ch) => {
                      const Icon = ch.icon
                      return (
                        <a
                          key={ch.name}
                          href={ch.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold border border-gray-200 transition-colors"
                          aria-label={`Follow FSI Digital on ${ch.name}`}
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <Icon className="w-4 h-4 text-gray-700 shrink-0" />
                          <span className="truncate">{ch.name}</span>
                        </a>
                      )
                    })}
                  </div>
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Search Dialog */}
      <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Search Government Grants</DialogTitle>
            <DialogDescription>
              Search federal, provincial, and state grants by name, category, or funding amount
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSearch} className="space-y-4 mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="e.g., Small Business Innovation, Women Entrepreneurs, Technology Grants"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-base"
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1 h-12 bg-primary hover:bg-primary/90">
                <Search className="w-4 h-4 mr-2" />
                Search Grants
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-12"
                onClick={() => setIsSearchOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-600 mb-2">Popular Searches:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("Small Business Grants")
                  handleSearch(new Event('submit') as any)
                }}
              >
                Small Business Grants
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("Women Entrepreneurs")
                  handleSearch(new Event('submit') as any)
                }}
              >
                Women Entrepreneurs
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("Technology Startups")
                  handleSearch(new Event('submit') as any)
                }}
              >
                Technology Startups
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
