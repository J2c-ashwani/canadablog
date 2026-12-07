import { ExpectedRevenueCalculation, ProductOfferTier } from '../models/expected-revenue'
import { cleanRegionName, escapeHtml, getFirstName, isUSMarket, stripPlaceholderText } from '@/lib/emails/mailer'

export interface GeneratedSalesMessage {
  subject: string
  htmlBody: string
  plainTextBody: string
  offerTier: ProductOfferTier
  priceUSD: number
  ctaUrl: string
}

export interface SalesSequenceContext {
  loginToken?: string
  unsubscribeToken?: string
  rawRegion?: string
  rawIndustry?: string
}

function buildPersonalizedCheckoutUrl(
  baseUrl: string,
  prospect: ExpectedRevenueCalculation,
  context?: SalesSequenceContext
): string {
  const url = new URL(baseUrl)
  if (context?.loginToken) {
    url.searchParams.set('token', context.loginToken)
  } else if (prospect.leadEmail) {
    url.searchParams.set('email', prospect.leadEmail)
  }
  const regionCode = stripPlaceholderText(context?.rawRegion) || prospect.province
  if (regionCode) url.searchParams.set('region', regionCode)
  const industryCode = stripPlaceholderText(context?.rawIndustry) || prospect.industry
  if (industryCode) url.searchParams.set('industry', industryCode)
  const firstName = getFirstName(prospect.leadName)
  if (firstName && firstName !== 'Founder') url.searchParams.set('name', firstName)
  const company = stripPlaceholderText(prospect.companyName)
  if (company && !/^(founder|canadian sme|not provided's enterprise)$/i.test(company)) {
    url.searchParams.set('company', company)
  }
  url.searchParams.set('goal', 'expansion')
  url.searchParams.set('utm_source', 'revenue_hunter')
  url.searchParams.set('utm_medium', 'email')
  url.searchParams.set('utm_campaign', prospect.recommendedOffer.tier.toLowerCase())
  return url.toString()
}

function resolveProgramHook(province: string, industry: string, rawRegion?: string): {
  programPair: string
  costFocus: string
} {
  const ind = industry.toLowerCase()
  const prov = province.toLowerCase()
  const isUS = isUSMarket(rawRegion || province)

  if (isUS) {
    if (ind.includes('tech') || ind.includes('software') || ind.includes('research') || ind.includes('bio') || ind.includes('clean')) {
      return {
        programPair: 'SBIR/STTR non-dilutive R&D awards (up to $275K–$1.8M) and Federal IRC Section 41 R&D payroll tax offsets',
        costFocus: 'engineering, prototype validation, and technical payroll',
      }
    }
    if (ind.includes('agri')) {
      return {
        programPair: 'USDA REAP Guaranteed Loans & federal clean-energy tax credits alongside SBA 7(a)/504 capital (note: REAP grant windows paused pending NOFO)',
        costFocus: 'facility equipment, energy upgrades, and working capital',
      }
    }
    return {
      programPair: 'SBA 7(a) / Express working capital (up to $500K–$5M) and State Trade Expansion Program (STEP) reimbursements',
      costFocus: 'equipment, storefront expansion, and operating capital',
    }
  }

  if (ind.includes('agri')) {
    return {
      programPair: 'Sustainable Canadian Agricultural Partnership (AAFC, $10K–$250K+ cost-shared) and CSBFP equipment/property financing',
      costFocus: 'equipment, processing upgrades, and working capital',
    }
  }
  if (ind.includes('tech') || ind.includes('software') || ind.includes('innovation') || ind.includes('clean') || ind.includes('mfg') || ind.includes('manufacturing')) {
    const provProgram = prov.includes('alberta')
      ? 'Alberta Innovates vouchers (up to $100K)'
      : prov.includes('quebec')
        ? 'Quebec CCPC R&D tax credits (up to 30%)'
        : 'Ontario Skills Development Fund & regional innovation streams'
    return {
      programPair: `CRA SR&ED (up to 64% R&D salary refund), NRC IRAP ($50K–$500K+ wage share), and ${provProgram}`,
      costFocus: 'technical payroll, product buildout, and non-dilutive stacking',
    }
  }
  if (prov.includes('ontario')) {
    return {
      programPair: 'Canada Small Business Financing Program (CSBFP, up to $150K working capital & $500K equipment), BDC fast-track capital, and Ontario Skills Development Fund',
      costFocus: 'equipment, leasehold buildouts, training, and working capital',
    }
  }
  return {
    programPair: `Canada Small Business Financing Program (CSBFP, up to $1.15M) and BDC ${province} small business financing (up to $100K online within 48h)`,
    costFocus: 'equipment, hiring/training, and expansion capital',
  }
}

export class SalesSequenceEngine {
  public static generateMessageForProspect(
    prospect: ExpectedRevenueCalculation,
    variant: 'standard' | 'curiosity' | 'direct' = 'standard',
    context?: SalesSequenceContext
  ): GeneratedSalesMessage {
    const offer = prospect.recommendedOffer
    const firstName = getFirstName(prospect.leadName)
    const rawCompany = stripPlaceholderText(prospect.companyName)
    const company =
      rawCompany && !/^(founder|canadian sme|not provided's enterprise)$/i.test(rawCompany)
        ? rawCompany
        : ''
    const companyHtml = company ? escapeHtml(company) : 'your business'
    const rawIndustryClean = stripPlaceholderText(context?.rawIndustry) || stripPlaceholderText(prospect.industry)
    const industry = rawIndustryClean && !/^innovation \/ general$/i.test(rawIndustryClean) ? rawIndustryClean : 'small business'
    const industryHtml = escapeHtml(industry)
    const province = cleanRegionName(context?.rawRegion || prospect.province)
    const provinceHtml = escapeHtml(province)
    const isUS = isUSMarket(context?.rawRegion || prospect.province)
    const programHook = resolveProgramHook(province, industry, context?.rawRegion)
    const checkoutUrl = buildPersonalizedCheckoutUrl(offer.checkoutUrl, prospect, context)
    const unsubscribeUrl = context?.unsubscribeToken
      ? `https://www.fsidigital.ca/subscribe/unsubscribe?token=${encodeURIComponent(context.unsubscribeToken)}`
      : 'https://www.fsidigital.ca/subscribe/unsubscribe'

    let subject = ''
    let bodyIntro = ''
    let bodyIntroPlain = ''
    let offerSection = ''
    let ctaButtonText = ''

    if (variant === 'curiosity') {
      subject = company
        ? `${company}: ${province} programs matching your profile`
        : `Re: your ${province} funding eligibility check`
      bodyIntro = `I pulled ${company ? `${companyHtml}'s` : 'your'} ${provinceHtml} funding check together — the strongest active fit centers on <strong>${escapeHtml(programHook.programPair)}</strong> covering ${escapeHtml(programHook.costFocus)}.`
      bodyIntroPlain = `I pulled ${company ? `${company}'s` : 'your'} ${province} funding check together — the strongest active fit centers on ${programHook.programPair} covering ${programHook.costFocus}.`
    } else if (variant === 'direct') {
      subject = company
        ? `${company} — active ${province} filing window & action checklist`
        : `${province} funding checklist & filing order (next intake)`
      bodyIntro = `Several programs in ${provinceHtml} — including <strong>${escapeHtml(programHook.programPair)}</strong> — work on rolling or capped fiscal allocations, so application order and expense timing directly decide approval.`
      bodyIntroPlain = `Several programs in ${province} — including ${programHook.programPair} — work on rolling or capped fiscal allocations, so application order and expense timing directly decide approval.`
    }

    switch (offer.tier) {
      case 'TIER_BUNDLE_79':
        if (!subject) {
          subject = company
            ? `${company}: ${province} capital stacking & submission toolkit`
            : `${firstName !== 'Founder' ? `${firstName} — ` : ''}${province} funding stacking & application toolkit`
        }
        if (!bodyIntro) {
          bodyIntro = `For ${company ? companyHtml : `an active ${industryHtml} business`} in ${provinceHtml}, your highest return comes from sequencing <strong>${escapeHtml(programHook.programPair)}</strong> together without violating co-funding limits.`
          bodyIntroPlain = `For ${company ? company : `an active ${industry} business`} in ${province}, your highest return comes from sequencing ${programHook.programPair} together without violating co-funding limits.`
        }
        offerSection = `
          <div style="background-color: #f8fafc; border-left: 4px solid #059669; padding: 16px; margin: 18px 0; border-radius: 4px;">
            <p style="margin: 0 0 8px; font-weight: 700; color: #0f172a;">Complete Capital Stacking Toolkit ($79 USD — Instant Access)</p>
            <p style="margin: 0 0 8px; font-size: 14px; color: #334155;">
              Your ${provinceHtml} profile is already pre-loaded on checkout with everything needed to file clean:
            </p>
            <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #334155; line-height: 1.55;">
              <li>Exact co-funding &amp; stacking caps so one application does not disqualify another</li>
              <li>Editable budget &amp; cash-flow worksheets + project narrative templates for ${industryHtml}</li>
              <li>Reviewer scoring checklist showing what stalls ${isUS ? 'federal/state' : 'federal/provincial'} submissions</li>
            </ul>
          </div>
        `
        ctaButtonText = 'Unlock Capital Stacking Toolkit ($79)'
        break

      case 'TIER_REPORT_19':
        if (!subject) {
          subject = company
            ? `${company}: ${province} programs & eligibility breakdown`
            : `${firstName !== 'Founder' ? `${firstName} — ` : ''}your ${province} funding match breakdown`
        }
        if (!bodyIntro) {
          bodyIntro = `Based on ${company ? `${companyHtml}'s` : 'your'} ${provinceHtml} search, key active tracks include <strong>${escapeHtml(programHook.programPair)}</strong> — covering ${escapeHtml(programHook.costFocus)}.`
          bodyIntroPlain = `Based on ${company ? `${company}'s` : 'your'} ${province} search, key active tracks include ${programHook.programPair} — covering ${programHook.costFocus}.`
        }
        offerSection = `
          <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 16px; margin: 18px 0; border-radius: 4px;">
            <p style="margin: 0 0 8px; font-weight: 700; color: #0f172a;">Personalized Funding Match Report ($19 USD — Pre-Loaded)</p>
            <p style="margin: 0 0 8px; font-size: 14px; color: #334155;">
              Skip weeks of reading government portals. Unlock your exact ${provinceHtml} shortlist in one place:
            </p>
            <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #334155; line-height: 1.55;">
              <li>Verified active grants, wage rebates &amp; credit lines matching your revenue stage</li>
              <li>Real dollar caps, match percentages, and open intake timing</li>
              <li>100% credited toward any higher-tier action plan or toolkit — you never pay twice</li>
            </ul>
          </div>
        `
        ctaButtonText = 'Unlock My Funding Match Report ($19)'
        break

      case 'TIER_MEMBERSHIP_29':
        if (!subject) {
          subject = company
            ? `${company}: ${province} funding deadline radar`
            : `${firstName !== 'Founder' ? `${firstName} — ` : ''}${province} active funding windows`
        }
        if (!bodyIntro) {
          bodyIntro = `Programs in ${provinceHtml} like <strong>${escapeHtml(programHook.programPair)}</strong> open and exhaust budgets quickly throughout the year.`
          bodyIntroPlain = `Programs in ${province} like ${programHook.programPair} open and exhaust budgets quickly throughout the year.`
        }
        offerSection = `
          <div style="background-color: #f8fafc; border-left: 4px solid #7c3aed; padding: 16px; margin: 18px 0; border-radius: 4px;">
            <p style="margin: 0 0 8px; font-weight: 700; color: #0f172a;">Funding Watch Membership ($29 USD/month — Cancel Anytime)</p>
            <p style="margin: 0 0 8px; font-size: 14px; color: #334155;">
              Keep ${company ? `${companyHtml}'s` : 'your'} ${provinceHtml} match pipeline active automatically:
            </p>
            <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #334155; line-height: 1.55;">
              <li>Weekly alerts when ${provinceHtml} or federal intake budgets open or adjust caps</li>
              <li>Ongoing shortlist access &amp; filing templates tailored to your declared profile</li>
            </ul>
          </div>
        `
        ctaButtonText = 'Start Funding Watch ($29/month)'
        break

      case 'TIER_ACTION_PLAN_49':
      default:
        if (!subject) {
          subject = company
            ? `${company}: ${province} funding sequence & checklist`
            : `${firstName !== 'Founder' ? `${firstName} — ` : ''}your ${province} funding action checklist`
        }
        if (!bodyIntro) {
          bodyIntro = `Looking at ${company ? `${companyHtml}'s` : 'your'} ${provinceHtml} profile, your strongest active opportunities center on <strong>${escapeHtml(programHook.programPair)}</strong> — specifically for ${escapeHtml(programHook.costFocus)}.`
          bodyIntroPlain = `Looking at ${company ? `${company}'s` : 'your'} ${province} profile, your strongest active opportunities center on ${programHook.programPair} — specifically for ${programHook.costFocus}.`
        }
        offerSection = `
          <div style="background-color: #f8fafc; border-left: 4px solid #d97706; padding: 16px; margin: 18px 0; border-radius: 4px;">
            <p style="margin: 0 0 8px; font-weight: 700; color: #0f172a;">Step-by-Step Funding Action Plan ($49 USD — Pre-Loaded)</p>
            <p style="margin: 0 0 8px; font-size: 14px; color: #334155;">
              Knowing a program exists is only half the battle — expense timing and filing order decide approval. Your Action Plan unlocks:
            </p>
            <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #334155; line-height: 1.55;">
              <li>Prioritized Month 1–4 submission order so early filings don't block co-funding</li>
              <li>Exact eligible expense rules &amp; required incorporation/tax documentation list</li>
              <li>100% upgrade credit toward the full toolkit (and backed by a 30-day guarantee)</li>
            </ul>
          </div>
        `
        ctaButtonText = 'Unlock My Funding Action Plan ($49)'
        break
    }

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.65; font-size: 15px;">
        <p style="margin: 0 0 14px 0;">Hi ${firstName},</p>
        <p style="margin: 0 0 14px 0;">${bodyIntro}</p>
        ${offerSection}
        <p style="margin: 0 0 16px 0;">
          Your details are already pre-loaded on one checkout page so you can download immediately (no popups or extra forms):
        </p>
        <div style="margin: 22px 0;">
          <a href="${checkoutUrl}" style="background-color: #0f172a; color: #ffffff; padding: 13px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block; font-size: 15px;">
            ${ctaButtonText} &rarr;
          </a>
        </div>
        <p style="margin: 0 0 18px 0; font-size: 13px; color: #475569;">
          Direct link: <a href="${checkoutUrl}" style="color: #0369a1; word-break: break-all;">${checkoutUrl}</a><br/>
          If the checkout button gives you any trouble, reply directly to this email and I'll send a direct PayPal link right away.
        </p>
        <p style="margin: 0 0 4px 0;">Regards,</p>
        <p style="margin: 0 0 24px 0;"><strong>Ashwani K</strong><br/><span style="font-size: 13px; color: #64748b;">Founder, FSI Digital</span></p>
        <p style="font-size: 12px; color: #64748b; margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 12px;">
          FSI Digital · <a href="https://www.fsidigital.ca" style="color: #64748b;">fsidigital.ca</a> · <a href="${unsubscribeUrl}" style="color: #64748b;">Unsubscribe</a>
        </p>
      </div>
    `

    const plainTextBody = [
      `Hi ${getFirstName(prospect.leadName).replace(/&#039;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"')},`,
      '',
      bodyIntroPlain,
      '',
      `${offer.name} (${offer.priceUSD > 0 ? `$${offer.priceUSD} USD` : 'Custom'}) — pre-loaded with your ${province} profile & 100% upgrade credit:`,
      checkoutUrl,
      '',
      'If checkout gives you any trouble on your end, reply directly to this email and I will send a direct PayPal link right away.',
      '',
      'Regards,',
      'Ashwani K',
      'Founder, FSI Digital',
      '',
      `Unsubscribe: ${unsubscribeUrl}`,
    ].join('\n')

    return {
      subject,
      htmlBody,
      plainTextBody,
      offerTier: offer.tier,
      priceUSD: offer.priceUSD,
      ctaUrl: checkoutUrl,
    }
  }
}
