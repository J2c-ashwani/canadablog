import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.dirname(fileURLToPath(import.meta.url))

const archiveBlogRedirects = [
  { source: '/blog/agricultural-innovation-2026-archive', destination: '/blog/agricultural-innovation-2026', permanent: true },
  { source: '/blog/canexport-grants-2026-archive', destination: '/blog/canexport-grants-2026', permanent: true },
  { source: '/blog/clean-technology-2026-archive', destination: '/blog/clean-technology-2026', permanent: true },
  { source: '/blog/digital-transformation-2026-archive', destination: '/blog/digital-transformation-2026', permanent: true },
  { source: '/blog/minority-business-grants-2026-archive', destination: '/blog/minority-business-grants-2026', permanent: true },
  { source: '/blog/rural-business-development-2026-archive', destination: '/blog/rural-business-development-2026', permanent: true },
  { source: '/blog/women-business-grants-2026-archive', destination: '/blog/women-business-grants-2026', permanent: true },
  { source: '/blog/healthcare-grants-2026-archive', destination: '/blog/healthcare-grants-2026', permanent: true },
  { source: '/blog/manufacturing-grants-2026-archive', destination: '/blog/manufacturing-grants-2026', permanent: true },
  { source: '/blog/technology-startup-grants-2026-archive', destination: '/blog/technology-startup-grants-2026', permanent: true },
  { source: '/blog/new-york-business-grants-2026-archive', destination: '/blog/new-york-business-grants-2026', permanent: true },
  { source: '/blog/doe-clean-tech-2026-archive', destination: '/blog/doe-clean-tech-2026', permanent: true },
  { source: '/blog/epa-environmental-justice-2026-archive', destination: '/blog/epa-environmental-justice-2026', permanent: true },
  { source: '/blog/nsf-stem-research-2026-archive', destination: '/blog/nsf-stem-research-2026', permanent: true },
  { source: '/blog/usda-rural-grants-2026-archive', destination: '/blog/usda-rural-grants-2026', permanent: true },
  { source: '/blog/veterans-business-grants-2026-archive', destination: '/blog/veterans-business-grants-2026', permanent: true },
  { source: '/blog/canada-irap-grants-2025', destination: '/blog/canada-irap-grants-2026', permanent: true },
  { source: '/blog/indigenous-business-development-2025', destination: '/blog/indigenous-business-development-2026', permanent: true },
  { source: '/blog/small-business-financing-2025', destination: '/blog/small-business-financing-2026', permanent: true },
  { source: '/blog/sred-tax-credits-2025', destination: '/blog/sred-tax-credits-2026', permanent: true },
  { source: '/blog/canada-regional-development-2025', destination: '/blog/canada-regional-development-2026', permanent: true },
  { source: '/blog/agricultural-innovation-2025', destination: '/blog/canada-agriculture-agrifood-grants-guide', permanent: true },
  { source: '/blog/canexport-grants-2025', destination: '/blog/canexport-grants-2026', permanent: true },
  { source: '/blog/clean-technology-2025', destination: '/blog/clean-technology-2026', permanent: true },
  { source: '/blog/digital-transformation-2025', destination: '/blog/digital-transformation-2026', permanent: true },
  { source: '/blog/innovation-superclusters-2025', destination: '/blog/innovation-superclusters-2026', permanent: true },
  { source: '/blog/minority-business-grants-2025', destination: '/blog/minority-business-grants-2026', permanent: true },
  { source: '/blog/rural-business-development-2025', destination: '/blog/rural-business-development-2026', permanent: true },
  { source: '/blog/women-business-grants-2025', destination: '/blog/women-business-grants-2026', permanent: true },
  { source: '/blog/october-2025-last-chance', destination: '/blog/october-2026-last-chance', permanent: true },
  { source: '/blog/q4-2025-deadlines', destination: '/blog/q4-2026-deadlines', permanent: true },
  { source: '/blog/apply-usa-grants-2025', destination: '/blog/apply-usa-grants-2026', permanent: true },
  { source: '/blog/manufacturing-grants-2025', destination: '/blog/manufacturing-grants-2026', permanent: true },
  { source: '/blog/veteran-business-funding-canada-2025', destination: '/blog/veteran-business-funding-canada-2026', permanent: true },
  { source: '/blog/women-entrepreneurship-grants-2025', destination: '/blog/women-entrepreneurship-grants-2026', permanent: true },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  outputFileTracingRoot: projectRoot,
  outputFileTracingIncludes: {
    '/blog/[slug]': ['./lib/data/blog-content/**/*'],
    '/api/products/download-asset': ['./private-assets/templates/**/*'],
  },
  experimental: {
    cpus: 4,
    memoryBasedWorkersCount: true,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // SEO: Consolidate www and non-www (Phase 10A)
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'fsidigital.ca',
          },
        ],
        destination: 'https://www.fsidigital.ca/:path*',
        permanent: true,
      },
      {
        source: '/ai-grant-finder',
        destination: '/grant-finder',
        permanent: true,
      },
      {
        source: '/products',
        destination: '/products/funding-match-report',
        permanent: true,
      },
      {
        source: '/free-grant-consultation',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/veteran-business-consultation',
        destination: '/contact?service=veteran-business-consultation',
        permanent: true,
      },
      {
        source: '/usa/missouri/st.-louis',
        destination: '/usa/missouri/st-louis',
        permanent: true,
      },
      {
        source: '/usa/north-carolina/ashville',
        destination: '/usa/north-carolina/asheville',
        permanent: true,
      },
      ...archiveBlogRedirects,
      // Zombie Page Redirects — Fixed Feb 2026 (pointing to correct 2026 slugs)
      { source: '/blog/manitoba-government-business-grants', destination: '/blog/manitoba-business-grants-2026', permanent: true },
      // Alberta Grant Consolidations
      { source: '/blog/alberta-government-business-grants', destination: '/blog/alberta-small-business-grants-guide', permanent: true },
      { source: '/blog/alberta-business-grants-2026', destination: '/blog/alberta-small-business-grants-guide', permanent: true },
      { source: '/blog/alberta-business-grants-2025', destination: '/blog/alberta-small-business-grants-guide', permanent: true },
      // Provincial Consolidations → correct 2026 slugs
      { source: '/blog/quebec-government-business-grants', destination: '/blog/quebec-business-grants-2026', permanent: true },
      { source: '/blog/quebec-business-grants-2025', destination: '/blog/quebec-business-grants-2026', permanent: true },
      { source: '/blog/saskatchewan-government-business-grants', destination: '/blog/saskatchewan-business-grants-2026', permanent: true },
      { source: '/blog/saskatchewan-business-grants-2025', destination: '/blog/saskatchewan-business-grants-2026', permanent: true },
      { source: '/blog/atlantic-canada-business-grants', destination: '/blog/atlantic-business-grants-2026', permanent: true },
      { source: '/blog/atlantic-business-grants-2025', destination: '/blog/atlantic-business-grants-2026', permanent: true },
      // Demographic Consolidations → correct 2026 slugs
      { source: '/blog/black-entrepreneur-grants-canada', destination: '/blog/black-entrepreneurship-loan-fund-2026', permanent: true },
      { source: '/blog/black-entrepreneurship-loan-fund-2025', destination: '/blog/black-entrepreneurship-loan-fund-2026', permanent: true },
      { source: '/blog/minority-business-grants-canada', destination: '/blog/minority-business-grants-2026', permanent: true },
      // US 2025 slugs from enrichment queue → 2026 equivalents
      { source: '/blog/veterans-business-grants-2025', destination: '/blog/veterans-business-grants-2026', permanent: true },
      { source: '/blog/new-york-business-grants-2025', destination: '/blog/new-york-business-grants-2026', permanent: true },
      { source: '/blog/usda-rural-grants-2025', destination: '/blog/usda-rural-grants-2026', permanent: true },
      { source: '/blog/technology-startup-grants-2025', destination: '/blog/technology-startup-grants-2026', permanent: true },
      { source: '/blog/healthcare-grants-2025', destination: '/blog/healthcare-grants-2026', permanent: true },
      { source: '/blog/california-business-grants-2025', destination: '/blog/california-business-grants-2026', permanent: true },
      { source: '/blog/florida-business-grants-2025', destination: '/blog/florida-business-grants-2026', permanent: true },
      { source: '/blog/illinois-business-development-2025', destination: '/blog/illinois-business-development-2026', permanent: true },
      { source: '/blog/michigan-manufacturing-renaissance-2025', destination: '/blog/michigan-manufacturing-renaissance-2026', permanent: true },
      { source: '/blog/pennsylvania-innovation-2025', destination: '/blog/pennsylvania-innovation-2026', permanent: true },
      { source: '/blog/texas-business-grants-2025', destination: '/blog/texas-business-grants-2026', permanent: true },
      { source: '/blog/doe-clean-tech-2025', destination: '/blog/doe-clean-tech-2026', permanent: true },
      { source: '/blog/epa-environmental-justice-2025', destination: '/blog/epa-environmental-justice-2026', permanent: true },
      { source: '/blog/hud-community-2025', destination: '/blog/hud-community-2026', permanent: true },
      { source: '/blog/nsf-stem-research-2025', destination: '/blog/nsf-stem-research-2026', permanent: true },
      // Industry pages without dedicated posts → Canada hub
      { source: '/blog/construction-business-grants-canada', destination: '/canada', permanent: true },
      { source: '/blog/disability-business-grants-canada', destination: '/canada', permanent: true },
      { source: '/blog/hospitality-business-grants-canada', destination: '/canada', permanent: true },
      { source: '/blog/retail-business-grants-canada', destination: '/canada', permanent: true },
      // Expert Insights 2026 Updates
      { source: '/blog/grant-writing-secrets-2025', destination: '/blog/grant-writing-secrets-2026', permanent: true },
      { source: '/blog/sba-sbir-grants-2025', destination: '/blog/sba-sbir-grants-2026', permanent: true },
      // Crawled-not-indexed fixes


      // Google "Excluded by noindex" fixes — Mar 2026
      // Old 2025 slugs → current 2026 equivalents
      { source: '/blog/biden-2-5b-grants-2025', destination: '/blog/biden-2-5b-grants-2026', permanent: true },
      { source: '/blog/manufacturing-grants', destination: '/blog/manufacturing-grants-2026', permanent: true },
      { source: '/blog/health-tech-grants', destination: '/blog/healthcare-grants-2026', permanent: true },
      { source: '/blog/rural-funding-guide', destination: '/blog/rural-business-development-2026', permanent: true },
      { source: '/blog/canexport-guide', destination: '/blog/canexport-grants-2026', permanent: true },
      { source: '/blog/sred-guide', destination: '/blog/sred-tax-credits-2026', permanent: true },
      { source: '/blog/sred-tax-credits-guide', destination: '/blog/sred-scientific-research-experimental-development', permanent: true },
      { source: '/blog/cdap-guide', destination: '/blog/canada-technology-adoption-grants-guide', permanent: true },
      { source: '/blog/ocean-tech-grants', destination: '/blog/canada-clean-technology-innovation-grants', permanent: true },
      { source: '/blog/futurpreneur-loans-mentorship', destination: '/blog/canada-startup-funding-grants-guide', permanent: true },
      { source: '/blog/texas-business-incentives', destination: '/blog/texas-business-grants-2026', permanent: true },
      { source: '/blog/texas-tech-programs', destination: '/usa/texas', permanent: true },
      { source: '/blog/energy-efficiency-grants-canada', destination: '/blog/canada-clean-technology-environment-grants-guide', permanent: true },

      // Old simplified slugs → full current slugs
      { source: '/blog/agricultural-grants-canada', destination: '/blog/agriculture-grants-2026', permanent: true },
      { source: '/blog/agriculture-agri-food-canada-government-grants', destination: '/blog/agriculture-grants-2026', permanent: true },
      { source: '/blog/small-business-grants-ontario', destination: '/blog/ontario-government-business-grants', permanent: true },
      { source: '/blog/quebec-business-grants-loans-guide', destination: '/blog/quebec-business-grants-2026', permanent: true },
      { source: '/blog/women-business-grants-canada', destination: '/blog/women-business-grants-2026', permanent: true },
      { source: '/blog/canadian-small-business-funding-guide', destination: '/blog/small-business-grants-complete-guide', permanent: true },
      { source: '/blog/women-minority-business-grants-guide', destination: '/blog/women-tech-stem-grants-guide', permanent: true },
      { source: '/blog/startup-business-grants-canada-guide', destination: '/blog/canada-startup-funding-grants-guide', permanent: true },

      // Double-dash URL fixes (broken URLs Google crawled)
      { source: '/blog/canada-aerospace--defence-innovation-grants', destination: '/blog/canada-aerospace-defence-innovation-grants', permanent: true },
      { source: '/blog/canada-digital--ai-innovation-grants', destination: '/blog/canada-digital-ai-innovation-grants', permanent: true },

      // Guide old slugs → correct current guide slugs
      { source: '/guides/apply-women-entrepreneurship-strateg', destination: '/guides/apply-women-entrepreneurship-strategy', permanent: true },
      { source: '/guides/canada-innovation-rd-funding-guide', destination: '/guides/canada-digital-ai-funding-guide', permanent: true },
      { source: '/guides/sbir-sttr-complete-guide', destination: '/guides/sbir-research-grants-guide', permanent: true },

      // 404 page fixes — Mar 2026
      { source: '/canada/life-sciences-funding-guide', destination: '/guides/canada-life-sciences-funding-guide', permanent: true },
      { source: '/cdbg-community-consultation', destination: '/grant-finder', permanent: true },
      { source: '/grants/technology-grants', destination: '/blog/canada-clean-technology-innovation-grants', permanent: true },
      { source: '/rural-grant-consultation', destination: '/blog/rural-business-development-2026', permanent: true },

      // GSC 404 fixes — Mar 19, 2026
      { source: '/illinois-business-grants-consultation', destination: '/blog/illinois-business-development-2026', permanent: true },
      { source: '/environmental-justice-consultation', destination: '/blog/epa-environmental-justice-2026', permanent: true },
      { source: '/michigan-manufacturing-consultation', destination: '/blog/michigan-manufacturing-renaissance-2026', permanent: true },
      { source: '/new-york-business-grants-consultation', destination: '/blog/new-york-business-grants-2026', permanent: true },
      { source: '/grant-application-review', destination: '/contact', permanent: true },
      { source: '/faq', destination: '/faq-usa', permanent: true },
      { source: '/usa/north-carolina/raleigh-/-durham', destination: '/usa/north-carolina/raleigh-durham', permanent: true },
      // GSC "Excluded by noindex" fix — Apr 1, 2026
      { source: '/blog/regional-development-agencies-funding', destination: '/blog/regional-development-agencies-government-grants', permanent: true },

      // GSC "Excluded by noindex" fixes — Mar 23, 2026
      { source: '/usa/agriculture-farming-grants', destination: '/blog/usda-sbir-agtech-grants', permanent: true },
      { source: '/usa/california/sacramento', destination: '/usa/california', permanent: true },
      { source: '/usa/alberta', destination: '/canada/alberta', permanent: true },
      { source: '/usa/ontario', destination: '/canada/ontario', permanent: true },
      { source: '/usa/minority-owned-business-grants', destination: '/blog/federal-grants-women-minorities', permanent: true },
      { source: '/refund-cancellation', destination: '/terms', permanent: true },
      // GSC 404 fixes
      { source: '/usa/maine/lewiston/auburn', destination: '/usa/maine', permanent: true },
      { source: '/usa/massachusetts/boston-/-cambridge', destination: '/usa/massachusetts', permanent: true },

      // GSC 404 fixes — May 17, 2026
      { source: '/grants/community-grants', destination: '/grant-finder', permanent: true },
      { source: '/grants/small-business-grants', destination: '/blog/small-business-grants-complete-guide', permanent: true },
      { source: '/usa/arizona/chandler-/-tempe', destination: '/usa/arizona/chandler-tempe', permanent: true },

      // GSC 404 fixes — July 2026 (Slash-separated city slug fixes)
      { source: '/usa/oregon/hillsboro-/-washington-county', destination: '/usa/oregon/hillsboro-washington-county', permanent: true },
      { source: '/usa/arkansas/osceola-/-jonesboro', destination: '/usa/arkansas/osceola-jonesboro', permanent: true },
      { source: '/usa/wisconsin/green-bay-/-appleton', destination: '/usa/wisconsin/green-bay-appleton', permanent: true },
      { source: '/usa/vermont/montpelier/barre', destination: '/usa/vermont/montpelierbarre', permanent: true },
      { source: '/usa/pennsylvania/allentown-/-lehigh-valley', destination: '/usa/pennsylvania/allentown-lehigh-valley', permanent: true },
      { source: '/usa/virginia/arlington-/-alexandria', destination: '/usa/virginia/arlington-alexandria', permanent: true },
      { source: '/usa/virginia/norfolk-/-virginia-beach', destination: '/usa/virginia/norfolk-virginia-beach', permanent: true },
      { source: '/usa/indiana/lafayette-/-west-lafayette', destination: '/usa/indiana/lafayette-west-lafayette', permanent: true },
      { source: '/usa/connecticut/groton-/-new-london', destination: '/usa/connecticut/groton-new-london', permanent: true },
      { source: '/usa/mississippi/biloxi-/-gulfport', destination: '/usa/mississippi/biloxi-gulfport', permanent: true },
      { source: '/usa/mississippi/starkville-/-columbus', destination: '/usa/mississippi/starkville-columbus', permanent: true },
      { source: '/usa/kansas/manhattan-/-junction-city', destination: '/usa/kansas/manhattan-junction-city', permanent: true },
      { source: '/grants/bc/richmond', destination: '/grants/bc/richmond-bc', permanent: true },
      { source: '/grants/dc/washington', destination: '/grants/dc/washington-dc', permanent: true },
      { source: '/grants/dc/washington/:industry', destination: '/grants/dc/washington-dc/:industry', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com https://www.googletagmanager.com https://www.google-analytics.com https://assets.calendly.com https://js.stripe.com https://www.paypal.com https://*.paypal.com https://www.paypalobjects.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.googleadservices.com https://*.adtrafficquality.google https://*.google.com https://www.youtube.com https://s.ytimg.com; connect-src 'self' https://cloudflareinsights.com https://www.google-analytics.com https://stats.g.doubleclick.net https://www.paypal.com https://*.paypal.com https://api-m.paypal.com https://api-m.sandbox.paypal.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google https://*.google.com; img-src 'self' data: https: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://assets.calendly.com; font-src 'self' https://fonts.gstatic.com data:; frame-src 'self' https://js.stripe.com https://calendly.com https://www.paypal.com https://*.paypal.com https://www.sandbox.paypal.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://*.googlesyndication.com https://*.adtrafficquality.google https://*.google.com https://www.youtube-nocookie.com https://www.youtube.com;" },
        ],
      },
      {
        // Cache static assets aggressively
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // Cache video assets and posters aggressively at CDN and edge to prevent Fast Origin Transfer exhaustion
        source: '/videos/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        // Edge CDN Cache Shield for 6,150 pSEO routes (browser always revalidates deploys; edge caches 1h + SWR)
        source: '/grants/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=3600, must-revalidate, stale-while-revalidate=86400' },
        ],
      },
      {
        // Edge CDN Cache Shield for blog guides (browser revalidates deploys; edge caches 1h + SWR)
        source: '/blog/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=3600, must-revalidate, stale-while-revalidate=86400' },
        ],
      },
      {
        // Edge CDN Cache Shield for USA state & city hubs
        source: '/usa/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=3600, must-revalidate, stale-while-revalidate=86400' },
        ],
      },
      {
        // Edge CDN Cache Shield for Canada hubs
        source: '/canada/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=3600, must-revalidate, stale-while-revalidate=86400' },
        ],
      },
      {
        // Prevent indexing of all thank-you/success routes
        source: '/download/:guide/thank-you',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/:path*/thank-you',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/partners/success',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // Prevent indexing of checkout and booking routes
        source: '/partners/checkout',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/booking',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/consultation',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        // Prevent indexing of search query parameter pages
        source: '/search',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, follow' },
        ],
      },
      {
        // Prevent indexing of admin routes
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        child_process: false,
        dns: false,
        http2: false,
        http: false,
        https: false,
        stream: false,
        crypto: false,
        os: false,
        path: false,
        zlib: false,
      };
    }
    return config;
  },
}

export default nextConfig
