import React from 'react';
import type { PseoPage } from '@/lib/pseo-data';
import type { ProgramDetails } from '@/lib/data/programs';
import { resolveOfficialProgramUrl } from '@/lib/programs/officialPortalResolver';
import { PSEO_PROJECT_CHECKS } from '@/lib/pseo-engine/program-evidence';

const CA_PROVINCE_AUDIENCE_ROUTES: Record<string, { women: { name: string; url: string }; minority: { name: string; url: string } }> = {
  on: { women: { name: 'PARO Centre & StrikeUP Women Entrepreneurship Ecosystem (ON)', url: 'https://paro.ca/' }, minority: { name: 'Black Entrepreneurship Program (FACE / FedDev ON)', url: 'https://facecoalition.com/' } },
  bc: { women: { name: 'WeBC — Women’s Enterprise Centre BC', url: 'https://we-bc.ca/' }, minority: { name: 'PacifiCan & Black Entrepreneurship Program (BC)', url: 'https://www.canada.ca/en/pacific-economic-development.html' } },
  ab: { women: { name: 'Alberta Women Entrepreneurs (AWE)', url: 'https://www.awebusiness.com/' }, minority: { name: 'PrairiesCan & BEP Ecosystem Partners (AB)', url: 'https://www.canada.ca/en/prairies-economic-development.html' } },
  qc: { women: { name: 'Evol — Diverse Women Entrepreneurship Financing (QC)', url: 'https://evol.ca/en/' }, minority: { name: 'CED Quebec & Black Entrepreneurship Ecosystem (QC)', url: 'https://dec.canada.ca/en/' } },
  mb: { women: { name: 'Women’s Enterprise Centre of Manitoba (WECM)', url: 'https://wecm.ca/' }, minority: { name: 'PrairiesCan & Futures / BEP Partners (MB)', url: 'https://www.canada.ca/en/prairies-economic-development.html' } },
  sk: { women: { name: 'WESK — Women Entrepreneurs of Saskatchewan', url: 'https://wesk.ca/' }, minority: { name: 'PrairiesCan & Clarence Campeau Development Fund (SK)', url: 'https://www.canada.ca/en/prairies-economic-development.html' } },
  ns: { women: { name: 'Centre for Women in Business (Mount Saint Vincent, NS)', url: 'https://www.centreforwomeninbusiness.ca/' }, minority: { name: 'ACOA & Black Business Initiative (BBI Nova Scotia)', url: 'https://www.bbi.ca/' } },
  nb: { women: { name: 'Women in Business New Brunswick (WBNB)', url: 'https://wbnb-fanb.ca/' }, minority: { name: 'ACOA & New Brunswick Multicultural Ecosystem Partners', url: 'https://www.canada.ca/en/atlantic-canada-opportunities.html' } },
  nl: { women: { name: 'NLOWE — Newfoundland & Labrador Organization of Women Entrepreneurs', url: 'https://www.nlowe.org/' }, minority: { name: 'ACOA Newfoundland & Labrador Regional Business Portal', url: 'https://www.canada.ca/en/atlantic-canada-opportunities.html' } },
  pe: { women: { name: 'PEI Business Women’s Association (PEIBWA)', url: 'https://www.peibwa.org/' }, minority: { name: 'ACOA & Innovation PEI Business Support', url: 'https://innovationpei.com/' } },
};

function getAudienceOfficialRoutes(page: PseoPage) {
  const isCa = ['on', 'bc', 'ab', 'qc', 'mb', 'sk', 'ns', 'nb', 'nl', 'pe'].includes(page.provinceSlug);
  const provKey = page.provinceSlug.toLowerCase();
  if (page.industrySlug === 'women-entrepreneurs') {
    if (isCa) {
      const prov = CA_PROVINCE_AUDIENCE_ROUTES[provKey];
      return [
        { name: 'Women Entrepreneurship Strategy (WES) & WELF Microloans', agency: 'ISED / Government of Canada', type: 'Ecosystem & Term Loan', url: 'https://ised-isde.canada.ca/site/women-entrepreneurship-strategy/en', note: 'Verify participating national delivery partners and current Women Entrepreneurship Loan Fund terms.' },
        { name: 'BDC Women Entrepreneurs Financing & Thrive Venture Initiatives', agency: 'Business Development Bank of Canada', type: 'Advisory & Growth Financing', url: 'https://www.bdc.ca/en/i-am/women-entrepreneur', note: 'Commercial growth loans and ecosystem support separate from non-repayable sector grants.' },
        ...(prov ? [{ name: prov.women.name, agency: `${page.provinceName} Regional Delivery Organization`, type: 'Regional Readiness & Lending', url: prov.women.url, note: `Local financing readiness and mentorship serving ${page.cityName} and ${page.provinceName}.` }] : []),
      ];
    }
    return [
      { name: 'SBA Women-Owned Small Business (WOSB) Federal Contracting Program', agency: 'U.S. Small Business Administration', type: 'Federal Procurement Set-Aside', url: 'https://www.sba.gov/federal-contracting/contracting-assistance-programs/women-owned-small-business-federal-contract-program', note: 'Verify 51% women ownership and control rules to bid on federal WOSB set-aside contracts.' },
      { name: 'SBA Women’s Business Centers (WBC) & 7(a)/Microloan Network', agency: 'U.S. Small Business Administration', type: 'Local Advisory & Credit Support', url: 'https://www.sba.gov/local-assistance/find?type=Women%27s%20Business%20Center', note: `Free capital-readiness counseling and lender matching in ${page.provinceName}.` },
    ];
  }
  if (page.industrySlug === 'veterans') {
    if (isCa) {
      return [
        { name: 'Prince’s Trust Canada — Operation Entrepreneur', agency: 'Prince’s Trust Canada', type: 'Training & Venture Support', url: 'https://www.princestrust.ca/how-we-help/supporting-veterans/', note: 'Entrepreneurship boot camps and venture advisory for transitioning CAF veterans and reservists.' },
        { name: 'Futurpreneur & BDC Startup Financing (CSBFP Eligible)', agency: 'Futurpreneur / BDC', type: 'Startup Loan & Mentorship', url: 'https://www.futurpreneur.ca/en/', note: 'Collateral-free startup financing and mentorship; combine with sector-specific grants below.' },
      ];
    }
    return [
      { name: 'SBA Veteran Small Business Certification (VetCert — VOSB / SDVOSB)', agency: 'U.S. Small Business Administration', type: 'Federal Procurement Certification', url: 'https://veterans.certify.sba.gov/', note: 'Certifies 51%+ veteran- or service-disabled-veteran-owned firms for federal set-aside contracts.' },
      { name: 'Veterans Business Outreach Centers (VBOC) & Boots to Business', agency: 'U.S. Small Business Administration', type: 'Regional Training & Lender Prep', url: 'https://www.sba.gov/local-assistance/find?type=Veterans%20Business%20Outreach%20Center', note: `Serving veteran founders in ${page.cityName}, ${page.provinceName} with business plans and SBA loan prep.` },
    ];
  }
  if (isCa) {
    const prov = CA_PROVINCE_AUDIENCE_ROUTES[provKey];
    return [
      { name: 'Black Entrepreneurship Program (BEP) Loan Fund & Ecosystem Fund', agency: 'ISED / FACE Coalition / Regional Agencies', type: 'Loan Fund & Ecosystem Support', url: 'https://ised-isde.canada.ca/site/black-entrepreneurship-program/en', note: 'Up to $250,000 commercial loans via FACE plus ecosystem advisory; verify regional eligibility.' },
      { name: 'NACCA — Aboriginal Entrepreneurship Program & Indigenous Capital', agency: 'National Aboriginal Capital Corporations Association', type: 'Non-Repayable Equity Matching & Loans', url: 'https://nacca.ca/', note: 'Delivered through local Indigenous Financial Institutions across Canadian provinces.' },
      ...(prov ? [{ name: prov.minority.name, agency: `${page.provinceName} Regional Agency`, type: 'Regional Ecosystem Support', url: prov.minority.url, note: `Provincial delivery partners covering ${page.cityName}.` }] : []),
    ];
  }
  return [
    { name: 'Minority Business Development Agency (MBDA) Business Centers', agency: 'U.S. Department of Commerce', type: 'Capital Access & Procurement Support', url: 'https://www.mbda.gov/', note: `Connects minority-owned enterprises in ${page.provinceName} to capital, contracts, and technical assistance.` },
    { name: 'SBA 8(a) Business Development Program', agency: 'U.S. Small Business Administration', type: 'Federal Contracting & Mentorship', url: 'https://www.sba.gov/federal-contracting/contracting-assistance-programs/8a-business-development-program', note: 'Nine-year federal contracting assistance for socially and economically disadvantaged small businesses.' },
  ];
}

export default function ProgramEvidence({ page, records, audienceNeedsSector }: {
  page: PseoPage; records: ProgramDetails[]; audienceNeedsSector: boolean;
}) {
  const checks = PSEO_PROJECT_CHECKS[page.industrySlug];
  const audienceRoutes = audienceNeedsSector ? getAudienceOfficialRoutes(page) : [];
  return <section id="program-evidence" className="max-w-5xl mx-auto px-4 py-10">
    <h2 className="text-2xl font-bold text-slate-900">Build a funding shortlist for {page.industryName.toLowerCase()} in {page.cityName}</h2>
    <p className="mt-3 text-slate-700">Start with a project located in {page.cityName}, {page.provinceName}, then check the applicant and expense rules. A federal or regional listing is not a city-specific award or confirmation that your business qualifies.</p>
    {checks && <div className="grid gap-4 md:grid-cols-3 my-6">
      {[['Define the project', checks.project], ['Prepare the evidence', checks.documents], ['Ask before applying', checks.question]].map(([title, text]) =>
        <div key={title} className="rounded-xl border border-slate-200 p-5"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm text-slate-700">{text}</p></div>)}
    </div>}
    {audienceNeedsSector && <>
      <p className="my-4 rounded-lg bg-amber-50 p-4 text-slate-800">Ownership or founder certification opens specific procurement, loan, and ecosystem tracks, while project grants depend on your industry sector. Pair the demographic channels below with your exact business sector:</p>
      <div className="space-y-3 my-5">
        {audienceRoutes.map((route) => (
          <article key={route.name} className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold text-slate-900">{route.name}</h3>
            <p className="mt-1 text-sm text-slate-700">{route.agency} · {route.type}</p>
            <p className="mt-2 text-sm text-slate-600">{route.note}</p>
            <a href={route.url} className="mt-3 inline-block text-sm underline text-emerald-800" rel="noopener noreferrer" target="_blank">Official program guidance</a>
          </article>
        ))}
      </div>
      <nav aria-label="Research by business sector" className="flex flex-wrap gap-4 mb-5">
        {['retail', 'manufacturing', 'technology', 'restaurants-hospitality', 'construction'].map(sector => <a key={sector} className="underline text-emerald-800" href={`/grants/${page.provinceSlug}/${page.citySlug}/${sector}`}>{sector.replaceAll('-', ' ')}</a>)}
      </nav>
    </>}
    {records.length === 0 && !audienceNeedsSector ? <p className="mt-4 text-slate-700">Review the regional resources and project checklist below to shortlist active federal, {['on','bc','ab','qc','mb','sk','ns','nb','nl','pe'].includes(page.provinceSlug) ? 'provincial' : 'state'}, and municipal programs matching your project.</p> : records.length > 0 ? <>
      <p className="my-4 text-sm text-slate-600">Curated directory shortlist for {page.industryName.toLowerCase()} in {page.cityName}, {page.provinceName} (confirm live intake with the administering agency).</p>
      <div className="space-y-3">{records.map(program => <article key={program.id} className="rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-bold text-slate-900">{program.name}</h3>
          <span className="text-xs font-semibold text-slate-700">Directory status: {program.status}{program.lastReviewed ? ` · Record reviewed ${program.lastReviewed}` : ''}</span>
        </div>
        <p className="mt-1 text-sm text-slate-700">{program.agency} · {program.region} · {program.fundingType}</p>
        <ul className="list-disc pl-5 mt-2 text-sm text-slate-700">{program.eligibility.slice(0, 2).map(item => <li key={item}>{item}</li>)}</ul>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <a href={resolveOfficialProgramUrl(program)} className="underline text-emerald-800" rel="noopener noreferrer" target="_blank">Official rules</a>
          <a href={`/programs/${program.slug}`} className="underline text-emerald-800">FSI guide</a>
        </div>
      </article>)}</div>
    </> : null}
    <p className="mt-5 text-sm text-slate-600">Before combining support, list every source against the same project costs and ask each program owner about assistance limits. Do not add funding percentages together or assume all grants, loans, and tax credits can be combined.</p>
  </section>;
}
