import type { PseoPage } from '@/lib/pseo-data';
import type { StateDetailedGrant, StateProgram } from '@/lib/data/stateDetails';

export const CANADA_PROVINCIAL_PROGRAMS: Record<string, { name: string; fundingAmount: string }[]> = {
  on: [
    { name: 'Ontario Skills Development Fund (SDF)', fundingAmount: 'Training & Workforce Support' },
    { name: 'FedDev Ontario / FedNor Business Scale-up', fundingAmount: 'Regional Contributions & Loans' },
    { name: 'Ontario Innovation Tax Credit (OITC)', fundingAmount: '8% Refundable R&D Tax Credit' },
  ],
  bc: [
    { name: 'Innovate BC Ignite & Venture Acceleration', fundingAmount: 'Applied R&D & Commercialization' },
    { name: 'PacifiCan Business Scale-up and Productivity', fundingAmount: '0% Repayable Scale-up Contributions' },
    { name: 'BC 10% SR&ED Corporate Tax Credit', fundingAmount: 'Refundable Provincial R&D Credit' },
  ],
  ab: [
    { name: 'Alberta Innovates Voucher & Commercialization Programs', fundingAmount: 'Non-Dilutive Prototype & Tech Support' },
    { name: 'PrairiesCan Business Scale-up & Jobs Growth', fundingAmount: 'Interest-Free Regional Contributions' },
    { name: 'Alberta Innovation Employment Grant (IEG)', fundingAmount: 'Incremental R&D Expenditure Grant' },
  ],
  qc: [
    { name: 'Investissement Québec (ESSOR / Impulsion)', fundingAmount: 'Grants, Guarantees & Equity Matching' },
    { name: 'DEC / CED Quebec Regional Economic Growth', fundingAmount: 'Repayable Productivity & Export Capital' },
    { name: 'Revenu Québec R&D Wage Tax Credit (CR&D)', fundingAmount: 'Refundable Provincial R&D Wages' },
  ],
  mb: [
    { name: 'PrairiesCan Manitoba Regional Growth', fundingAmount: 'Commercialization & Manufacturing Support' },
    { name: 'Manitoba Industry Workforce & Training Grants', fundingAmount: 'Employer Skills Co-Investment' },
    { name: 'Manitoba Research and Development Tax Credit', fundingAmount: 'Provincial R&D Tax Credit' },
  ],
  sk: [
    { name: 'Saskatchewan Trade & Export Partnership (STEP)', fundingAmount: 'Export Market Access Support' },
    { name: 'Innovation Saskatchewan (STSI & Made in SK)', fundingAmount: 'Technology Commercialization Support' },
    { name: 'PrairiesCan Saskatchewan Diversification', fundingAmount: 'Value-Added Ag & Regional Contributions' },
  ],
  ns: [
    { name: 'Invest Nova Scotia Commercialization & Productivity', fundingAmount: 'Advisory, Equity & Growth Programs' },
    { name: 'ACOA Regional Economic Growth through Innovation', fundingAmount: 'Atlantic Repayable & Ecosystem Capital' },
    { name: 'Nova Scotia 15% R&D Tax Credit', fundingAmount: 'Refundable R&D Expenditure Credit' },
  ],
  nb: [
    { name: 'Opportunities NB (ONB) Payroll Rebate & Capital', fundingAmount: 'Performance-Based Payroll Incentives' },
    { name: 'ACOA Business Scale-up & Modernization', fundingAmount: 'Atlantic Regional Growth Support' },
    { name: 'New Brunswick 15% R&D Tax Credit', fundingAmount: 'Refundable Provincial R&D Credit' },
  ],
  nl: [
    { name: 'Industry, Energy & Technology (NL Business Investment)', fundingAmount: 'Cost-Shared Innovation & Expansion' },
    { name: 'ACOA Newfoundland & Labrador Business Growth', fundingAmount: 'Regional Productivity & Ocean/Tech Support' },
    { name: 'NL 15% Research & Development Tax Credit', fundingAmount: 'Refundable Provincial R&D Credit' },
  ],
  pe: [
    { name: 'Innovation PEI Ignition & Productivity Investment', fundingAmount: 'Startup Seed & Capital Rebates' },
    { name: 'ACOA Prince Edward Island Scale-up Programs', fundingAmount: 'Regional Contributions & Export Readiness' },
    { name: 'Finance PEI Commercial Lending & Guarantees', fundingAmount: 'Term & Working Capital Support' },
  ],
};

export interface CityFundingBrief {
  country: 'Canada' | 'USA';
  regionLabel: 'province' | 'state';
  marketTierLabel: string;
  primaryAuthorityName: string;
  primaryAuthorityUrl: string;
  regionalAgencyName: string;
  regionalAgencyRole: string;
  cityProfileSummary: string;
  cityKeyIndustries: string[];
  cityPrograms: string[];
  industryLocalPrograms: {
    name: string;
    agency: string;
    fundingType: string;
    fundingAmount: string;
    deadline: string;
    fitSummary: string;
  }[];
  localSupportCenters: {
    name: string;
    location: string;
    services: string[];
    url: string;
  }[];
  stackingGuidance: string[];
  taxAndMatchingNote: string;
  preApplicationRules: string[];
}

const CANADIAN_REGION_SLUGS = new Set(['on', 'bc', 'ab', 'qc', 'mb', 'sk', 'ns', 'nl', 'nb', 'pe']);
const NORTHERN_ONTARIO_SLUGS = new Set(['thunder-bay', 'greater-sudbury', 'sault-ste-marie', 'north-bay', 'timmins']);
const GREATER_MONTREAL_SLUGS = new Set(['montreal', 'laval', 'longueuil', 'brossard', 'terrebonne', 'repentigny']);
const NORTHERN_BC_SLUGS = new Set(['prince-george', 'kamloops', 'kelowna', 'vernon', 'penticton']);

const CANADA_CITY_CORRIDORS: Record<string, { hub: string; note: string }> = {
  toronto: { hub: 'Enterprise Toronto & MaRS Discovery District', note: 'Toronto companies combine downtown/BIA commercial facade incentives, MaRS R&D venture connections, and FedDev Ontario / OCI scale-up programs.' },
  ottawa: { hub: 'Invest Ottawa (Bayview Yards)', note: 'Ottawa operators tap Invest Ottawa scale-up advisory, federal procurement pathways, Kanata deep-tech R&D vouchers, and bilingual regional workforce funds.' },
  mississauga: { hub: 'IDEA Mississauga & Altitude Accelerator', note: 'Mississauga sits inside the Peel life-sciences and logistics corridor near Pearson Airport, linking manufacturers and exporters to FedDev GTA West capital.' },
  brampton: { hub: 'Brampton Entrepreneur Centre & BHive', note: 'Brampton food-processing, advanced manufacturing, and retail operators utilize municipal entrepreneurship services alongside FedDev Ontario regional streams.' },
  hamilton: { hub: 'Innovation Factory & Hamilton Small Business Enterprise Centre', note: 'Hamilton’s industrial bayfront and McMaster health-innovation cluster anchor equipment-modernization, clean-steel, and skilled-trades retraining applications.' },
  london: { hub: 'TechAlliance & London Economic Development (LEDC)', note: 'London combines agri-food processing, MedTech, and robotics clusters with southwestern Ontario manufacturing and Skills Development training support.' },
  waterloo: { hub: 'Communitech & Accelerator Centre', note: 'Waterloo-Region founders pair Communitech commercialization advisory and UW research Mitacs internships with IRAP and SR&ED claims.' },
  kitchener: { hub: 'Communitech (Kitchener Hub) & Downtown BIA', note: 'Kitchener links software, hardware, and main-street enterprises to Communitech R&D networks and municipal downtown revitalization programs.' },
  windsor: { hub: 'WEtech Alliance & Invest WindsorEssex', note: 'Windsor-Essex EV supply chain, tooling, and cross-border logistics firms align with FedDev automation streams and cross-border trade-expansion grants.' },
  'thunder-bay': { hub: 'Thunder Bay CEDC & PARO Centre', note: 'Thunder Bay qualifies directly for FedNor and NOHFC Northern Ontario business-expansion streams alongside Starter Company Plus municipal counseling.' },
  'greater-sudbury': { hub: 'NORCAT & Greater Sudbury Regional Business Centre', note: 'Sudbury mining-supply, trades, and service enterprises qualify for FedNor and NOHFC capital contributions plus NORCAT underground-tech testbeds.' },
  vancouver: { hub: 'Innovate BC & Small Business BC', note: 'Vancouver ventures tap PacifiCan scale-up capital, Innovate BC Ignite R&D vouchers, clean-tech credits, and downtown commercial-corridor support.' },
  surrey: { hub: 'Surrey Board of Trade & Innovation Boulevard', note: 'Surrey’s fast-growing industrial, MedTech, and hospitality corridors leverage PacifiCan, WorkBC employer training, and municipal revitalization tracks.' },
  burnaby: { hub: 'SFU VentureLabs & Burnaby Board of Trade', note: 'Burnaby bridges clean-tech, film/post-production, and R&D startups near Simon Fraser University with BC Venture Capital Credits and PacifiCan funds.' },
  victoria: { hub: 'VIATEC & Coast Capital Innovation Hub', note: 'Victoria’s ocean-tech, public-sector software, and marine trades pair provincial procurement pilots with BC SR&ED and PacifiCan scale-up loans.' },
  kelowna: { hub: 'Accelerate Okanagan & Interior Innovation Corridor', note: 'Kelowna’s Okanagan valley combines agri-tech, hospitality, and SaaS founders with Rural/Interior BC diversification funds and PacifiCan outreach.' },
  calgary: { hub: 'Platform Calgary & Opportunity Calgary Investment Fund', note: 'Calgary companies pair OCIF job-creation incentives and Platform Calgary advisory with Alberta Innovates vouchers and PrairiesCan clean-energy capital.' },
  edmonton: { hub: 'Edmonton Unlimited & AMII AI Ecosystem', note: 'Edmonton businesses tap AMII industrial AI partnerships, Edmonton Unlimited Catalyst tracks, Alberta Innovates vouchers, and PrairiesCan scale-up funds.' },
  montreal: { hub: 'PME MTL, District 3 & Mila', note: 'Montreal applicants stack PME MTL municipal financing and Investissement Québec ESSOR/Impulsion capital alongside DEC Quebec and Revenu Québec R&D credits.' },
  'quebec-city': { hub: 'Québec International & LE CAMP', note: 'Québec City firms tap Optics/AI clusters, Investissement Québec productivity loans, and DEC regional economic contributions.' },
  laval: { hub: 'Laval Économique & Biotech City Hub', note: 'Laval’s life-sciences and industrial zones pair municipal enterprise counseling with Investissement Québec growth guarantees and CR&D credits.' },
  winnipeg: { hub: 'Economic Development Winnipeg & WECM / North Forge', note: 'Winnipeg manufacturers, agri-processors, and women-led SMEs combine PrairiesCan regional growth with Manitoba skills-training cost-shares.' },
  saskatoon: { hub: 'Co.Labs & Saskatoon Regional Economic Development (SREDA)', note: 'Saskatoon ag-biotech, mining-supply, and software teams align SREDA incentives with Innovation Saskatchewan and STEP export support.' },
  regina: { hub: 'Economic Development Regina & Cultivator', note: 'Regina founders combine Cultivator tech advisory, Innovation Saskatchewan R&D streams, and PrairiesCan value-added processing programs.' },
  halifax: { hub: 'Halifax Partnership & Volta / COVE', note: 'Halifax enterprises pair ACOA REGI contributions and Invest Nova Scotia programs with ocean-tech (COVE) and Volta commercialization hubs.' },
  moncton: { hub: 'Opportunities NB & Venn Innovation', note: 'Greater Moncton logistics, bilingual contact centers, and SaaS teams stack ACOA regional loans with ONB performance-based payroll rebates.' },
  'st-johns': { hub: 'Genesis Centre & Enterprise NL', note: 'St. John’s ocean-tech, energy-services, and hospitality firms layer ACOA Atlantic growth funds with NL IET business-investment grants.' },
};

const CANADA_PROVINCE_META: Record<string, {
  authority: string;
  authorityUrl: string;
  rdaName: string;
  rdaRole: string;
  taxStackNote: string;
}> = {
  on: {
    authority: 'Ontario Ministry of Economic Development, Job Creation and Trade (MEDJCT)',
    authorityUrl: 'https://www.ontario.ca/page/business-and-economy',
    rdaName: 'FedDev Ontario (or FedNor in Northern Ontario)',
    rdaRole: 'Zero-interest repayable scale-up contributions, productivity upgrades, and ecosystem commercialization.',
    taxStackNote: 'Eligible Ontario CCPCs can layer the Ontario Innovation Tax Credit (OITC) and Ontario Research and Development Tax Credit (ORDTC) alongside federal SR&ED filings, subject to federal assistance-reduction rules.',
  },
  bc: {
    authority: 'BC Ministry of Jobs, Economic Development and Innovation & Innovate BC',
    authorityUrl: 'https://www2.gov.bc.ca/gov/content/employment-business/business',
    rdaName: 'PacifiCan (Pacific Economic Development Canada)',
    rdaRole: 'Business Scale-up and Productivity contributions, Jobs and Growth streams, and export readiness.',
    taxStackNote: 'British Columbia corporations performing eligible scientific research can combine the BC 10% SR&ED tax credit with federal SR&ED, and qualifying startups can explore Small Business Venture Capital (EBC) investor credits.',
  },
  ab: {
    authority: 'Alberta Innovates & Alberta Ministry of Jobs, Economy and Trade',
    authorityUrl: 'https://albertainnovates.ca/',
    rdaName: 'PrairiesCan (Prairies Economic Development Canada)',
    rdaRole: 'Regional innovation commercialization, industrial transition, and scale-up contributions across Alberta.',
    taxStackNote: 'Alberta offers the Innovation Employment Grant (IEG) on incremental R&D expenditures, which interacts with federal SR&ED claims when calculating net eligible expenses.',
  },
  qc: {
    authority: 'Investissement Québec & Ministère de l’Économie, de l’Innovation et de l’Énergie (MEIE)',
    authorityUrl: 'https://www.investquebec.com/',
    rdaName: 'DEC / CED (Canada Economic Development for Quebec Regions)',
    rdaRole: 'Repayable productivity, automation, clean technology, and market-diversification funding.',
    taxStackNote: 'Quebec enterprises can pair Revenu Québec refundable R&D wage credits (CR&D) and e-business/multimedia credits with federal SR&ED, carefully tracking government assistance offsets.',
  },
  mb: {
    authority: 'Manitoba Economic Development, Investment, Trade and Natural Resources',
    authorityUrl: 'https://www.gov.mb.ca/business/index.html',
    rdaName: 'PrairiesCan (Manitoba Office)',
    rdaRole: 'Manufacturing modernization, regional commercialization, and community economic development support.',
    taxStackNote: 'Manitoba businesses conducting qualifying R&D can claim the Manitoba Research and Development Tax Credit alongside federal SR&ED and cost-shared Skills Development or workforce agreements.',
  },
  sk: {
    authority: 'Innovation Saskatchewan & Saskatchewan Trade and Export Partnership (STEP)',
    authorityUrl: 'https://innovationsask.ca/',
    rdaName: 'PrairiesCan (Saskatchewan Office)',
    rdaRole: 'Agri-value processing, regional diversification, and export market expansion.',
    taxStackNote: 'Saskatchewan’s Manufacturing & Processing Exporter and R&D tax incentives work alongside federal capital depreciation and SR&ED claims.',
  },
  ns: {
    authority: 'Invest Nova Scotia & Nova Scotia Department of Economic Development',
    authorityUrl: 'https://investnovascotia.ca/',
    rdaName: 'ACOA (Atlantic Canada Opportunities Agency)',
    rdaRole: 'REPP innovation loans, capital modernization, and productivity investments for Atlantic businesses.',
    taxStackNote: 'Nova Scotia companies can layer the 15% Nova Scotia Research and Development Tax Credit and Innovation Equity Tax Credit with federal SR&ED and ACOA project support.',
  },
  nb: {
    authority: 'Opportunities New Brunswick (ONB)',
    authorityUrl: 'https://onbcanada.ca/',
    rdaName: 'ACOA (New Brunswick Regional Office)',
    rdaRole: 'Payroll rebates, business scale-up contributions, and productivity modernization.',
    taxStackNote: 'New Brunswick combines federal SR&ED with provincial 15% R&D credits and ONB payroll rebates tied to verified in-province full-time hires.',
  },
  nl: {
    authority: 'Enterprise NL & Department of Industry, Energy and Technology',
    authorityUrl: 'https://www.gov.nl.ca/iet/',
    rdaName: 'ACOA (Newfoundland and Labrador)',
    rdaRole: 'Regional business innovation, ocean/industrial transition, and export support.',
    taxStackNote: 'Newfoundland and Labrador CCPCs can combine the provincial 15% R&D Tax Credit with federal SR&ED and ACOA cost-shared project contributions.',
  },
  pe: {
    authority: 'Innovation PEI & Finance PEI',
    authorityUrl: 'https://innovationpei.com/',
    rdaName: 'ACOA (Prince Edward Island)',
    rdaRole: 'Productivity investment, aerospace/bioscience support, and trade export assistance.',
    taxStackNote: 'PEI small businesses can combine provincial Ignition/rebate programs with federal SR&ED and CSBFP/BDC asset-backed financing.',
  },
};

const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  technology: ['tech', 'r&d', 'software', 'ai', 'innovation', 'digital', 'research', 'startup', 'cyber'],
  agriculture: ['agri', 'farm', 'food', 'rural', 'bio', 'energy', 'water'],
  manufacturing: ['manufacturing', 'industrial', 'equipment', 'automation', 'production', 'supply', 'workforce', 'training'],
  healthcare: ['health', 'biotech', 'med', 'life sciences', 'clinical', 'pharma', 'research'],
  'clean-energy': ['clean', 'energy', 'green', 'solar', 'climate', 'ev', 'battery', 'carbon'],
  'women-entrepreneurs': ['small business', 'all', 'growth', 'entrepreneur', 'capital', 'training', 'export'],
  'restaurants-hospitality': ['small business', 'hospitality', 'tourism', 'food', 'retail', 'workforce', 'training', 'all'],
  retail: ['small business', 'retail', 'export', 'trade', 'digital', 'downtown', 'all'],
  'non-profits': ['community', 'non-profit', 'all', 'workforce', 'education', 'incubator'],
  veterans: ['small business', 'all', 'workforce', 'contract', 'manufacturing', 'service'],
  'minority-owned': ['small business', 'all', 'urban', 'entrepreneur', 'capital', 'growth'],
  'arts-entertainment': ['film', 'media', 'arts', 'culture', 'creative', 'digital', 'tourism'],
  education: ['education', 'training', 'workforce', 'tech', 'research', 'skills'],
  logistics: ['logistics', 'distribution', 'transport', 'supply', 'warehousing', 'goods', 'manufacturing'],
  construction: ['construction', 'infrastructure', 'manufacturing', 'clean', 'trades', 'workforce', 'training'],
};

function getIndustrySectorMeta(industrySlug: string, isCanada: boolean): { focus: string; rules: string[] } {
  const checklists: Record<string, { focus: string; rules: string[] }> = {
    technology: {
      focus: 'technical uncertainty resolution, domestic R&D payroll, and commercialization milestones',
      rules: [
        'Separate routine maintenance from experimental software or hardware R&D in engineering logs.',
        isCanada
          ? 'Confirm whether employee wages must be paid via Canadian T4 payroll rather than overseas contractors.'
          : 'Confirm whether employee wages must be paid via US W-2 payroll rather than overseas contractors.',
        isCanada
          ? 'Obtain proactive NRC-IRAP ITA or granting-agency approval before signing project vendor commitments.'
          : 'Obtain formal Notice of Award (SBIR/STTR or state grant) before incurring restricted project costs.',
      ],
    },
    agriculture: {
      focus: 'environmental farm plans, renewable energy payback, and cold-chain/processing modernization',
      rules: [
        isCanada
          ? 'Verify provincial Environmental Farm Plan prerequisites and census eligibility before applying.'
          : 'Verify USDA rural census tract eligibility and conservation plan prerequisites before applying.',
        'Collect at least two arm’s-length vendor quotes for automated machinery or solar arrays.',
        'Never commit deposits or pour concrete before signed grant confirmation unless explicitly permitted.',
      ],
    },
    manufacturing: {
      focus: 'CNC/robotics automation, ISO/lean upskilling, export tooling, and plant expansion',
      rules: [
        'Split machinery hardware capital from third-party operator training costs so training grants can reimburse tuition separately.',
        'Prepare proof of commercial facility zoning, utility capacity, and net-new skilled hires.',
        'Check domestic content rules before seeking trade-expansion or export reimbursement.',
      ],
    },
    healthcare: {
      focus: isCanada
        ? 'clinical validation, Health Canada regulatory readiness, and academic lab partnerships'
        : 'clinical validation, FDA regulatory readiness, and academic lab partnerships',
      rules: [
        'Document patient-safety protocols and institutional IRB or ethics readiness for clinical pilots.',
        isCanada
          ? 'Pair Canadian university research partnerships (Mitacs / NSERC) to stretch early clinical validation budgets.'
          : 'Pair US research-institution partnerships (STTR) to stretch early clinical validation budgets.',
        isCanada
          ? 'Verify NRC-IRAP / SR&ED domestic R&D incorporation, ownership, and Canadian IP-retention clauses.'
          : 'Verify federal SBIR domestic ownership, Principal Investigator employment, and SBA size clauses.',
      ],
    },
    'clean-energy': {
      focus: 'verified GHG abatement metrics, commercial retrofits, and clean-tech pilot deployments',
      rules: [
        'Complete a certified energy audit prior to equipment purchase on commercial efficiency programs.',
        'Quantify baseline vs post-retrofit kWh or emissions savings in your project budget.',
        'Check how investment tax credits reduce the depreciable capital base of subsidized equipment.',
      ],
    },
    'women-entrepreneurs': {
      focus: 'verified 51%+ ownership/control documentation alongside sector-aligned capital and supplier-diversity procurement',
      rules: [
        'Confirm share registry, voting rights, and operational control meet the 51% women-owned threshold.',
        isCanada
          ? 'Pair Women Entrepreneurship Strategy (WES) lending partners (WeBC, WECM, AWE, Evol, NLOWE) with sector-specific project grants.'
          : 'Pair SBA WOSB/EDWOSB certification and Women’s Business Centers (WBC) with sector-specific state or federal tracks.',
        'Prepare 12–24 month cash-flow projections separating non-repayable support from term financing.',
      ],
    },
    'restaurants-hospitality': {
      focus: 'commercial kitchen equipment financing, workforce safety/upskilling, patio/façade improvements, and utility rebates',
      rules: [
        isCanada
          ? 'Confirm municipal BIA or Community Improvement Plan (CIP) boundaries before committing to exterior signage or patio construction.'
          : 'Confirm municipal downtown facade or commercial corridor boundaries before committing to exterior signage or patio construction.',
        isCanada
          ? 'Use CSBFP equipment/leasehold guarantees and BDC term loans alongside utility efficiency rebates rather than waiting on scarce pure cash grants.'
          : 'Use SBA 7(a)/504 commercial real-estate or equipment financing alongside utility efficiency rebates rather than waiting on scarce pure cash grants.',
        'Submit workforce training approvals before scheduling external hospitality certification courses.',
      ],
    },
    retail: {
      focus: 'storefront revitalization, POS/ERP digitization, inventory financing, and cross-border e-commerce export',
      rules: [
        'Separate physical leaseholder improvements from digital localization or trade-show budgets.',
        'Keep paid zero-balance invoices and dated work-order contracts for storefront or export reimbursements.',
        'Verify whether municipal façade incentives require property-owner written consent.',
      ],
    },
    'non-profits': {
      focus: 'charitable/non-profit good standing, measurable community outcomes, board resolution, and matching partner funds',
      rules: [
        'Attach registered charitable or incorporated non-profit status certificates and recent audited financials.',
        'Check whether capital projects require municipal matching endorsements or multi-partner letters.',
        'Confirm allowable overhead vs direct program-delivery expense caps before submitting budgets.',
      ],
    },
    veterans: {
      focus: 'official veteran/service-disabled ownership verification paired with commercial sector grants and federal contracting',
      rules: [
        isCanada
          ? 'Gather Canadian Armed Forces (CAF) service release documentation for Veterans Affairs Canada or Futurpreneur / Prince’s Trust Canada entrepreneurship tracks.'
          : 'Gather DD-214 / VA service documentation for SBA VetCert veteran-owned small business certification.',
        isCanada
          ? 'Register in CanadaBuys (federal procurement) and provincial vendor portals alongside commercial sector financing.'
          : 'Register in SAM.gov and state procurement portals alongside commercial sector financing.',
        isCanada
          ? 'Review Futurpreneur and BDC lender-readiness checklists before applying for bank credit guarantees.'
          : 'Review local Veterans Business Outreach Center (VBOC) checklists before applying for SBA guaranteed financing.',
      ],
    },
    'minority-owned': {
      focus: isCanada
        ? 'verified ownership documentation, Black Entrepreneurship Program (BEP) / community lending readiness, and BDC capital'
        : 'disadvantaged/minority certification, MBDA/SBA 8(a) readiness programs, commercial corridor grants, and SBA capital',
      rules: [
        isCanada
          ? 'Verify ownership and operational control documentation required by Black Entrepreneurship Loan Fund or regional ecosystem partners.'
          : 'Verify minimum 51% ownership and full-time day-to-day operational control required for SBA 8(a) or state MBE certification tracks.',
        isCanada
          ? 'Combine Regional Development Agency ecosystem centers with provincial commercial expansion incentives.'
          : 'Combine MBDA business centers with state commercial expansion incentives.',
        'Prepare tax filings, vendor quotes, and lease commitments cleanly for underwriting review.',
      ],
    },
    'arts-entertainment': {
      focus: 'cultural project grants, interactive/media tax credits, venue upgrades, and touring/market-access support',
      rules: [
        'Separate artistic cultural council grants from commercial interactive media or tourism infrastructure incentives.',
        'Verify regional labor-spend thresholds before estimating film, music, or interactive digital credits.',
        'Document venue safety, licensing, and public cultural impact metrics.',
      ],
    },
    education: {
      focus: 'employer-sponsored workforce training consortia, EdTech R&D, student privacy compliance, and pilot school letters',
      rules: [
        'Confirm employer co-signers or trade-association partners for workforce upskilling grants.',
        isCanada
          ? 'Document PIPEDA and provincial privacy compliance plus academic efficacy metrics for EdTech pilots.'
          : 'Document FERPA student data-security compliance and academic efficacy metrics for EdTech pilots.',
        'Verify eligible third-party instructional delivery credentials before invoicing training hours.',
      ],
    },
    logistics: {
      focus: 'zero-emission commercial fleet rebates, warehouse automation, driver safety/licensing upskilling, and freight routing tech',
      rules: [
        'Check approved vehicle eligibility lists and scrappage/telemetry clauses before ordering clean commercial vehicles.',
        'Separate rolling-stock asset financing from driver-training subsidies and facility energy upgrades.',
        isCanada
          ? 'Maintain commercial carrier authority, National Safety Code (NSC) safety ratings, and route-mileage logs.'
          : 'Maintain US DOT carrier authority, FMCSA safety ratings, and route-mileage logs.',
      ],
    },
    construction: {
      focus: 'registered apprenticeship incentives, heavy machinery financing, BIM/scheduling software adoption, and net-zero building rebates',
      rules: [
        'Verify registered apprentice indentures and journeyman ratios to claim trades hiring/training incentives.',
        'Check prevailing-wage, bonding, and municipal zoning clearances before public procurement or facility grants.',
        'Never sign binding equipment purchase orders ahead of pre-approval where inducement rules apply.',
      ],
    },
  };
  return checklists[industrySlug] || checklists.retail;
}

function normalizeCityKey(cityName: string): string {
  return cityName.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function buildCityFundingBrief(page: PseoPage, stateDetail?: StateDetailedGrant): CityFundingBrief {
  const slugLower = page.provinceSlug.toLowerCase();
  const isCanada = CANADIAN_REGION_SLUGS.has(slugLower);
  const sectorMeta = getIndustrySectorMeta(page.industrySlug, isCanada);

  const marketTierLabel = page.tier === 'A'
    ? `Major ${page.provinceName} Commercial Metro`
    : page.tier === 'B'
      ? `Regional ${page.provinceName} Growth Hub`
      : `${page.cityName} Local Business Corridor`;

  const tierGuidance = page.tier === 'A'
    ? `As a major metropolitan market, ${page.cityName} applicants typically face higher review competition for broad municipal grants and should emphasize innovation, export scale, or net-new skilled employment.`
    : page.tier === 'B'
      ? `As a mid-sized regional centre, ${page.cityName} balances provincial development allocations with regional college/university R&D partnerships and municipal economic-development support.`
      : `Smaller and regional markets like ${page.cityName} often qualify for rural, northern, or community-diversification envelopes (such as Community Futures in Canada or USDA/regional economic development tracks in the U.S.) alongside federal programs.`;

  if (isCanada) {
    const provMeta = CANADA_PROVINCE_META[slugLower] || CANADA_PROVINCE_META.on;
    let rdaName = provMeta.rdaName;
    let regionalHubNote = '';

    if (slugLower === 'on') {
      if (NORTHERN_ONTARIO_SLUGS.has(page.citySlug)) {
        rdaName = 'FedNor & Northern Ontario Heritage Fund Corporation (NOHFC)';
        regionalHubNote = `${page.cityName} falls inside Northern Ontario’s dedicated FedNor and NOHFC service territory, unlocking specialized capital, business-expansion, and community-infrastructure streams not offered in Southern Ontario.`;
      } else {
        rdaName = 'FedDev Ontario & Ontario Centre of Innovation (OCI)';
        regionalHubNote = `${page.cityName} sits within Southern/Eastern Ontario’s FedDev Ontario footprint, pairing federal scale-up contributions with provincial skills and innovation vouchers.`;
      }
    } else if (slugLower === 'qc') {
      rdaName = 'DEC / CED Quebec & Investissement Québec';
      regionalHubNote = GREATER_MONTREAL_SLUGS.has(page.citySlug)
        ? `Operators in ${page.cityName} within Greater Montreal can pair municipal entrepreneurship centres (PME MTL / regional CLDs) with Investissement Québec and DEC commercialization financing.`
        : `${page.cityName} businesses outside Montreal can tap regional MRC/SADC economic funds alongside Investissement Québec and DEC regional priority envelopes.`;
    } else if (slugLower === 'bc') {
      rdaName = NORTHERN_BC_SLUGS.has(page.citySlug)
        ? 'PacifiCan & Northern Development / Interior Regional Trust'
        : 'PacifiCan & Innovate BC';
      regionalHubNote = NORTHERN_BC_SLUGS.has(page.citySlug)
        ? `Companies in ${page.cityName} qualify for regional diversification trusts alongside PacifiCan and Innovate BC commercialization programs.`
        : `Greater Vancouver and coastal BC firms in ${page.cityName} combine PacifiCan scale-up capital with provincial tech, film/digital, or skills-training tracks.`;
    } else {
      regionalHubNote = `Businesses registered in ${page.cityName}, ${page.provinceName} qualify for federal cost-shared channels, ${provMeta.rdaName} regional mandates, and municipal chamber or Community Futures advisory support.`;
    }

    const cityCorridor = CANADA_CITY_CORRIDORS[page.citySlug];
    if (cityCorridor) {
      rdaName = `${rdaName} · ${cityCorridor.hub}`;
      regionalHubNote = `${cityCorridor.note} ${regionalHubNote}`;
    }

    const provPrograms = CANADA_PROVINCIAL_PROGRAMS[slugLower] || [];
    const industryLocalPrograms = provPrograms.slice(0, 3).map((prog) => ({
      name: prog.name,
      agency: `${page.provinceName} / Regional Delivery Agency`,
      fundingType: 'Provincial / Regional Program',
      fundingAmount: prog.fundingAmount,
      deadline: 'Check active provincial cycle',
      fitSummary: `Evaluate how ${prog.name} applies to ${sectorMeta.focus} in ${page.cityName}.`,
    }));

    return {
      country: 'Canada',
      regionLabel: 'province',
      marketTierLabel,
      primaryAuthorityName: provMeta.authority,
      primaryAuthorityUrl: provMeta.authorityUrl,
      regionalAgencyName: rdaName,
      regionalAgencyRole: provMeta.rdaRole,
      cityProfileSummary: `${regionalHubNote} ${tierGuidance} For ${page.industryName.toLowerCase()} applicants in ${page.cityName}, competitive proposals prioritize ${sectorMeta.focus}.`,
      cityKeyIndustries: [page.industryName, `${page.provinceName} Priority Trade & Services`, 'Digital & Workforce Modernization'],
      cityPrograms: provPrograms.map((p) => p.name),
      industryLocalPrograms,
      localSupportCenters: [
        {
          name: cityCorridor ? cityCorridor.hub : `${page.cityName} Local Small Business Enterprise / Economic Office`,
          location: `${page.cityName}, ${page.provinceName}`,
          services: ['Municipal licensing check', 'Local advisory', 'Regional program referrals'],
          url: provMeta.authorityUrl,
        },
        {
          name: rdaName,
          location: `${page.provinceName} Regional Territory`,
          services: ['Business scale-up contributions', 'Capital productivity', 'Ecosystem partner referrals'],
          url: 'https://www.canada.ca/en/regional-development-agencies.html',
        },
      ],
      stackingGuidance: [
        `For ${page.cityName} ${page.industryName.toLowerCase()} operators, anchor asset, leasehold, or equipment financing with CSBFP or BDC term loans before pursuing non-repayable contributions.`,
        `Combine ${rdaName} scale-up or provincial training incentives across distinct expense buckets in ${page.cityName}, declaring all government assistance in every application.`,
        `Verify ${page.provinceName} corporate registry status and confirm eligible invoice start dates with ${cityCorridor ? cityCorridor.hub : 'your regional advisor'} before signing commitments.`,
      ],
      taxAndMatchingNote: provMeta.taxStackNote,
      preApplicationRules: sectorMeta.rules,
    };
  }

  // United States branch — leverage 149 bespoke cityGuides, localResources, and industry-ranked topPrograms
  const targetCityNorm = normalizeCityKey(page.cityName);
  const matchedCityGuide = stateDetail?.cityGuides?.find(
    (g) => normalizeCityKey(g.city) === targetCityNorm || normalizeCityKey(g.city).includes(targetCityNorm)
  );

  const keywords = INDUSTRY_KEYWORDS[page.industrySlug] || ['small business', 'all'];
  const rankedStatePrograms = [...(stateDetail?.topPrograms || [])].sort((a, b) => {
    const score = (prog: StateProgram) => {
      const hay = `${prog.industries?.join(' ') || ''} ${prog.name} ${prog.description}`.toLowerCase();
      return keywords.reduce((acc, kw) => (hay.includes(kw) ? acc + 1 : acc), 0);
    };
    return score(b) - score(a);
  });

  const industryLocalPrograms = rankedStatePrograms.slice(0, 3).map((prog) => ({
    name: prog.name,
    agency: prog.agency,
    fundingType: prog.fundingType,
    fundingAmount: prog.fundingAmount,
    deadline: prog.deadline,
    fitSummary: prog.description,
  }));

  const stateLocalResources = stateDetail?.localResources || [];
  const cityMatchingResources = stateLocalResources.filter(
    (res) =>
      res.location.toLowerCase().includes(page.cityName.toLowerCase()) ||
      res.name.toLowerCase().includes(page.cityName.toLowerCase())
  );
  const selectedResources = (cityMatchingResources.length > 0 ? cityMatchingResources : stateLocalResources).slice(0, 3);

  const stateLandscape = stateDetail?.overview?.economicLandscape
    ? stateDetail.overview.economicLandscape.split(/(?<=\.)\s+/).slice(0, 2).join(' ')
    : `${page.provinceName} coordinates workforce training, business expansion tax credits, and federal SBA credit support across local commercial hubs.`;

  const cityProfileSummary = matchedCityGuide
    ? `${matchedCityGuide.description} ${tierGuidance} For ${page.industryName.toLowerCase()} businesses in ${page.cityName}, local priorities align around ${sectorMeta.focus}.`
    : `${page.cityName} (${marketTierLabel}) connects ${page.industryName.toLowerCase()} companies to ${page.provinceName} state agencies and federal SBA/USDA/SBIR tracks. ${tierGuidance} ${stateLandscape}`;

  const taxAndMatchingNote = stateDetail?.eligibility?.restrictions?.length
    ? `${page.provinceName} incentives typically disallow retroactive costs committed before formal state approval (${stateDetail.eligibility.restrictions[0]}). Most state grants treat federal SBIR/STEP awards and SBA 7(a)/504 commercial financing as complementary private or federal match rather than prohibited double-dipping when allocated to distinct cost centers.`
    : `${page.provinceName} economic programs distinguish between tax credits (claimed against payroll or corporate liability), direct grants, and SBA loan guarantees. Always verify matching-fund requirements and non-retroactive start dates with your administering office.`;

  const firstAuthority = stateDetail?.resources?.[0];

  return {
    country: 'USA',
    regionLabel: 'state',
    marketTierLabel,
    primaryAuthorityName: firstAuthority?.name || `${page.provinceName} Department of Economic Development`,
    primaryAuthorityUrl: firstAuthority?.url || 'https://www.usa.gov/state-economic-development',
    regionalAgencyName: stateDetail?.topPrograms?.[0]?.agency || `${page.provinceName} Economic Development Agency`,
    regionalAgencyRole: `Administers ${page.provinceName} incentives alongside local SBDC, municipal development, and federal SBA capital.`,
    cityProfileSummary,
    cityKeyIndustries: matchedCityGuide?.keyIndustries?.length ? matchedCityGuide.keyIndustries : [page.industryName, ...keywords.slice(0, 2)],
    cityPrograms: matchedCityGuide?.programs || rankedStatePrograms.slice(0, 3).map((p) => p.name),
    industryLocalPrograms,
    localSupportCenters: selectedResources.map((r) => ({
      name: r.name,
      location: r.location,
      services: r.services.slice(0, 3),
      url: r.website,
    })),
    stackingGuidance: [
      `Target ${rankedStatePrograms[0]?.name || `${page.provinceName} primary state incentives`} only after verifying net job creation or capital commitment rules for ${page.cityName}.`,
      `Pair federal SBA 7(a)/504 equipment or real-estate loans (or federal R&D/USDA grants where applicable) with state workforce-training rebates.`,
      `Consult a ${page.provinceName} SBDC or APEX Accelerator advisor in ${page.cityName} to validate SAM.gov registrations and audit-ready cost budgets.`,
    ],
    taxAndMatchingNote,
    preApplicationRules: sectorMeta.rules,
  };
}
