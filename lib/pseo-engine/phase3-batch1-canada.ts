import type { Phase1DeepGuide } from './phase1-deep-guides';

export const PHASE3_CANADA_GUIDES: Record<string, Phase1DeepGuide> = {
  '/grants/bc/vancouver/minority-owned': {
    path: '/grants/bc/vancouver/minority-owned',
    reviewedDate: '2026-12-07',
    heroKicker: 'British Columbia · Vancouver Diverse & Minority-Owned Capital',
    badgeText: 'Verified Canadian Capital & Advisory · Vancouver, BC',
    calculatorHeadline: 'Match Vancouver & BC Diverse-Founder Capital',
    calculatorDescription: 'Separate loan programs (FACE/BDC, WeBC, Futurpreneur), Indigenous equity grants (New Relationship Trust), and hiring reimbursements before submitting an application.',
    h1Question: 'What grants, loans, and business support actually exist for minority-owned businesses in Vancouver, BC?',
    shortAnswer:
      'Vancouver does not offer a blanket, unattached non-repayable municipal cash grant simply for minority business ownership. Instead, diverse founders in Metro Vancouver combine community-partner commercial loan programs (such as the FACE/BDC Black Entrepreneurship Loan Fund up to $250,000, Futurpreneur up to $75,000 for ages 18–39, and WeBC loans up to $150,000 for women founders), targeted Indigenous equity matching grants up to $7,500–$25,000 via New Relationship Trust, and WorkBC Employer Training Grant wage/training reimbursements.',
    authorNoteHeadline: 'Program Verification Notes & Structural Reality — Vancouver Capital Stack',
    authorNoteParagraphs: [
      'FSI Digital Research reviewed active federal, provincial, and credit-union mandates serving Metro Vancouver founders as of December 7, 2026. The most common planning error occurs when early-stage founders pause lease negotiations or inventory purchases expecting an unconditional minority startup grant—or rely on outdated guides referencing the federal CDAP Boost Your Business Technology grant, which closed to new applications on February 19, 2024.',
      'In British Columbia, non-repayable cash funding for diverse founders is predominantly structured as either targeted Indigenous equity matching (such as New Relationship Trust paired with an Aboriginal Financial Institution commercial loan) or post-hire payroll/training reimbursements (such as the B.C. Employer Training Grant through WorkBC). Core working capital, commercial tenant buildouts along Broadway or East Vancouver, and equipment purchases are financed primarily through government-backed loan guarantees and development-bank co-lending.',
      'Sequencing the stack properly prevents delays: first confirm whether an owner qualifies for an identity-specific loan guarantee or equity-match layer, next layer municipal/provincial training rebates onto already planned hiring, and finally use the federal Canada Small Business Financing Program (CSBFP) up to $1.15 million through local lenders such as Vancity or chartered banks for heavy leasehold or equipment outlays.',
    ],
    realityMatrixTitle: 'Vancouver Minority-Owned Funding Matrix: Grants vs. Loans vs. Reimbursements',
    realityMatrixIntro: 'Verified as of 2026-12-07 across federal, BC provincial, and Metro Vancouver delivery partners. Compare repayment and equity rules carefully.',
    realityRows: [
      {
        program: 'Black Entrepreneurship Loan Fund (FACE / BDC)',
        administeringBody: 'Federation of African Canadian Economics (FACE) & BDC',
        instrumentType: 'Term Loan / Microloan',
        maxCap: '$10,000 to $250,000 (Startups capped up to $50,000)',
        cashOutlayRule: 'Commercial term loan requiring 51%+ Black Canadian ownership; delivered via BDC & partners including Vancity',
        localFit: 'Core growth and startup debt channel for Black-owned Metro Vancouver companies unable to satisfy standard bank collateral.',
      },
      {
        program: 'New Relationship Trust (NRT) Equity Match',
        administeringBody: 'New Relationship Trust / BC First Nations AFIs',
        instrumentType: 'Non-Repayable Grant',
        maxCap: 'Up to $7,500 (Individual) or $25,000 (Community-Owned)',
        cashOutlayRule: 'Requires pairing with an approved commercial loan from an Indigenous Financial Institution (e.g., TACC, ANTCO)',
        localFit: 'Strongest pure non-repayable equity injection in BC for qualifying First Nations entrepreneurs.',
      },
      {
        program: 'WeBC Business Loans (PacifiCan Partner)',
        administeringBody: "WeBC (Women's Enterprise Centre BC)",
        instrumentType: 'Term Loan / Microloan',
        maxCap: 'Up to $150,000 (EAC microloan streams below $50,000)',
        cashOutlayRule: 'Repayable term financing for majority women-owned and -controlled BC businesses',
        localFit: 'Combines Metro Vancouver business advisory and patient debt underwriting for diverse women founders.',
      },
      {
        program: 'Futurpreneur Canada + BDC Co-Lending',
        administeringBody: 'Futurpreneur Canada & BDC',
        instrumentType: 'Term Loan / Microloan',
        maxCap: 'Up to $75,000 ($25,000 Futurpreneur + up to $50,000 BDC)',
        cashOutlayRule: 'Collateral-free repayable loan for ages 18–39 with 2 years mandatory mentorship; dedicated Black & Indigenous startup streams',
        localFit: 'Primary launch capital for younger Vancouver founders lacking hard real-estate collateral.',
      },
      {
        program: 'B.C. Employer Training Grant (ETG)',
        administeringBody: 'WorkBC / Ministry of Post-Secondary Education and Future Skills',
        instrumentType: 'Cost-Shared Reimbursement',
        maxCap: 'Up to 80% of training costs ($10,000/employee; $300K/yr employer cap)',
        cashOutlayRule: 'Employer pays upfront for third-party training and receives reimbursement after approval and completion',
        localFit: 'Offsets staff onboarding, management upskilling, and technical trades certifications across Vancouver.',
      },
      {
        program: 'Canada Small Business Financing Program (CSBFP)',
        administeringBody: 'ISED / Participating Banks & BC Credit Unions',
        instrumentType: 'Loan Guarantee',
        maxCap: 'Up to $1,150,000 ($1M term loans + $150K line of credit)',
        cashOutlayRule: 'Government shares default risk with lender for businesses <=$10M revenue; max $500K equipment/leaseholds, $150K working capital',
        localFit: 'Essential for commercial real estate, equipment, and franchise/buildout financing in high-rent Vancouver.',
      },
    ],
    programsSectionTitle: 'Deep-Dive: Verified Vancouver & BC Programs for Minority Founders',
    programsSectionIntro: 'Focus underwriting effort on institutions actively accepting applications in Metro Vancouver rather than expired federal digital vouchers.',
    programDeepDives: [
      {
        name: 'Black Entrepreneurship Loan Fund (FACE & BDC)',
        agency: 'Federation of African Canadian Economics (FACE) / Business Development Bank of Canada (BDC)',
        instrument: 'Repayable Commercial Term Loan',
        fundingCap: '$10,000 to $250,000 (Startup threshold up to $50,000)',
        officialUrl: 'https://www.bdc.ca/en',
        linkLabel: 'BDC Inclusive Financing & BELF Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Funded federally and administered with FACE alongside partner financial institutions, the Black Entrepreneurship Loan Fund underwrites businesses majority-owned (51%+) by Black Canadians (citizens or permanent residents) with viable cash-flow projections. Startups with less than two years of revenue face a tighter initial cap (typically up to $50,000 under micro-streams), whereas established Metro Vancouver firms can request up to $250,000.',
        citySpecificAngle:
          'Vancity Credit Union participates in the broader BC community banking ecosystem alongside BDC Vancouver’s downtown lending team, giving local founders alternatives when Tier-1 branch managers decline asset-light balance sheets.',
        watchOutTrap:
          'Confusing the Black Entrepreneurship Program loan fund with the separate Ecosystem Fund (which funds non-profit support organizations rather than for-profit businesses). Loan fund proceeds must be repaid with interest.',
      },
      {
        name: 'New Relationship Trust (NRT) Equity Matching Grants',
        agency: 'New Relationship Trust & BC Indigenous Financial Institutions (AFIs)',
        instrument: 'Non-Repayable Equity Match Contribution',
        fundingCap: 'Up to $7,500 (Individual Entrepreneurs) / Up to $25,000 (Community-Owned)',
        officialUrl: 'https://www.newrelationshiptrust.ca/',
        linkLabel: 'New Relationship Trust Official Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Unlike unbacked online grant claims, NRT business equity matching requires a structured financing package led by an accredited BC Aboriginal Financial Institution (such as Tale’awtxw Aboriginal Capital Corporation serving the Lower Mainland or All Nations Trust). When the AFI approves commercial debt, NRT contributes non-repayable equity matching subject to program allocation availability.',
        citySpecificAngle:
          'Startups operating within Metro Vancouver or on urban reserves coordinate directly with Lower Mainland AFI loan officers so commercial credit underwriting and NRT equity matching run inside one file.',
        watchOutTrap:
          'Submitting standalone requests directly to NRT without an active AFI commercial financing commitment—equity matching cannot be paid out independently of partner lending.',
      },
      {
        name: 'WeBC Business Loans & Diverse Women Advisory',
        agency: "Women's Enterprise Centre BC (Supported by PacifiCan)",
        instrument: 'Term Loan up to $150,000 + Advisory',
        fundingCap: 'Up to $150,000 (with streamlined micro-lending <$50,000)',
        officialUrl: 'https://we-bc.ca/',
        linkLabel: 'WeBC Official Financing & Advisory Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Backed by PacifiCan as British Columbia’s Women Enterprise Initiative partner, WeBC provides repayable term loans up to $150,000 where at least 50%+ ownership and management control rests with women who are Canadian citizens or permanent residents. Applications undergo cash-flow, market validation, and credit review.',
        citySpecificAngle:
          'WeBC serves Metro Vancouver minority women entrepreneurs through regional advisor clinics, peer mentoring cohorts, and flexible security structures designed for service, retail, food, and health-wellness operators.',
        watchOutTrap:
          'Assuming PacifiCan distributes small personal startup grants directly to storefronts—PacifiCan channels small regional loans through intermediaries such as WeBC and Community Futures while reserving direct Business Scale-up funding for larger exporting firms.',
      },
      {
        name: 'Futurpreneur Canada — Core, Black & Indigenous Startup Streams',
        agency: 'Futurpreneur Canada & BDC',
        instrument: 'Collateral-Free Term Loan + Mentorship',
        fundingCap: 'Up to $75,000 ($25,000 Futurpreneur + up to $50,000 BDC)',
        officialUrl: 'https://futurpreneur.ca/en/',
        linkLabel: 'Futurpreneur Official Canada Startup Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Available to founders aged 18–39 launching or within their first 12 months of full-time operation, Futurpreneur offers up to $25,000 directly alongside up to $50,000 via BDC co-lending ($75,000 maximum). Specialty streams for Black entrepreneurs (up to $40,000–$60,000 dedicated packages including RBC/BDC alignment where applicable) and Indigenous founders add culturally tailored mentorship.',
        citySpecificAngle:
          'For young Vancouver founders facing commercial deposit requirements on lease agreements, Futurpreneur’s collateral-free underwriting pairs cleanly with Vancity or chartered bank CSBFP equipment loans once revenue stabilizes.',
        watchOutTrap:
          'Ignoring the full-time commitment and age 18–39 cap—founders working unrelated full-time jobs post-disbursement violate program covenants.',
      },
    ],
    stackingTitle: 'Compliant Vancouver Capital Sequence',
    stackingIntro: 'Sequence non-repayable supports alongside commercial financing so provincial tax credits and reimbursements are never jeopardized.',
    stackingSteps: [
      {
        stepNumber: 1,
        stageName: 'Incorporate & Validate Eligibility',
        action: 'Register your BC corporation or sole proprietorship via BC Registries and document majority diverse ownership (share register / citizenship proof).',
        whySequenceHere: 'Lenders including FACE/BDC, WeBC, and NRT verify governance control before issuing intake checklists.',
        expectedOutcome: 'Clean corporate cap table ready for loan or AFI screening.',
      },
      {
        stepNumber: 2,
        stageName: 'Lock Patient Startup Debt or Equity Match',
        action: 'Apply to FACE/BDC, Futurpreneur (ages 18–39), WeBC, or an AFI + New Relationship Trust match for core startup working capital.',
        whySequenceHere: 'Avoids burning high-APR credit cards before commercial underwriting examines cash flow.',
        expectedOutcome: '$25,000–$150,000+ initial capital runway at development-bank terms.',
      },
      {
        stepNumber: 3,
        stageName: 'Layer CSBFP for Hard Leaseholds & Equipment',
        action: 'Present equipment quotes and contractor leasehold estimates at a Metro Vancouver bank or Vancity branch using federal CSBFP guarantees.',
        whySequenceHere: 'CSBFP specifically covers physical assets and leasehold buildouts (up to $500K equipment/leasehold sub-cap within $1M term limit) that grant programs exclude.',
        expectedOutcome: 'Longer amortization without pledging personal residential equity.',
      },
      {
        stepNumber: 4,
        stageName: 'Claim WorkBC ETG Before Training Starts',
        action: 'Submit B.C. Employer Training Grant applications before enrolling hired Vancouver employees in third-party technical or leadership courses.',
        whySequenceHere: 'Retroactive training courses already paid prior to WorkBC approval are disqualified.',
        expectedOutcome: 'Up to 80% training cost reimbursement (max $10,000/employee).',
      },
    ],
    trapsTitle: 'Common Disqualification & Compliance Traps in BC',
    disqualificationTraps: [
      {
        title: 'Counting on Closed CDAP Digital Grants',
        explanation: 'The Canada Digital Adoption Program (CDAP) Boost Your Business Technology $15,000 grant stopped accepting new applications on February 19, 2024. Any consultancy advertising it as open in 2026–2027 is using stale data.',
      },
      {
        title: 'Confusing Corporate Minority Certification with Cash Grants',
        explanation: 'Diversity supplier certifications (such as CAMSC or CGLCC) open corporate procurement vendor portals; they are not federal grant checks and carry annual certification fees.',
      },
      {
        title: 'Training Staff Before WorkBC Approval',
        explanation: 'Under the B.C. Employer Training Grant, tuition or vendor invoices paid prior to formal WorkBC agreement approval will not be reimbursed.',
      },
      {
        title: 'Underestimating Metro Vancouver Commercial Lease Covenants',
        explanation: 'Grant reviewers and development lenders decline files if commercial lease occupancy permits or zoning approvals for City of Vancouver food/retail premises remain unresolved.',
      },
    ],
    checklistTitle: 'Underwriting & Application File Checklist',
    checklistIntro: 'Assemble these documents before booking lender or advisory intake in Metro Vancouver.',
    documentChecklist: [
      {
        document: 'BC Certificate of Incorporation & Central Securities Register',
        whyReviewersCheckIt: 'Proves 50%+ or 51%+ ownership control required by FACE/BDC, WeBC, or Indigenous capital partners.',
        whereToPrepare: 'BC Registry Services (OrgBook BC) and corporate minute book.',
      },
      {
        document: '24-Month Monthly Cash Flow Forecast & Opening Budget',
        whyReviewersCheckIt: 'Demonstrates debt-service coverage alongside Metro Vancouver rent, WorkSafeBC, and payroll assumptions.',
        whereToPrepare: 'CPA review or Small Business BC / WeBC financial template.',
      },
      {
        document: 'Itemized Vendor Quotes (Equipment / Leasehold / Training)',
        whyReviewersCheckIt: 'Required upfront before CSBFP asset disbursements or WorkBC ETG approval.',
        whereToPrepare: 'Arm’s-length licensed BC contractors or registered training institutions.',
      },
      {
        document: 'Personal Net Worth Statement & CRA Notice of Assessment',
        whyReviewersCheckIt: 'Used by BDC, FACE, Futurpreneur, and CSBFP participating banks to verify tax compliance and personal standing.',
        whereToPrepare: 'CRA My Account and lender application packet.',
      },
    ],
    localOfficesTitle: 'Verified Metro Vancouver & BC Support Offices',
    localOffices: [
      {
        name: 'BC Small Business Advisory & Resources (Gov.bc.ca)',
        districtNote: 'Provincial small business advisory and registry guidance serving Metro Vancouver founders.',
        services: ['Business plan templates', 'Licensing & permit navigation', 'BC startup resources'],
        url: 'https://www2.gov.bc.ca/gov/content/employment-business/business/small-business',
      },
      {
        name: 'WeBC — British Columbia Women’s Enterprise Network',
        districtNote: 'PacifiCan-backed loan and diverse-founder advisory hub across BC.',
        services: ['Term loans up to $150K', 'One-on-one loan readiness advisory', 'Peer mentorship'],
        url: 'https://we-bc.ca/',
      },
      {
        name: 'New Relationship Trust (North Vancouver Office)',
        districtNote: 'Provincial First Nations economic development and AFI equity-match administrator.',
        services: ['Entrepreneur equity match grants', 'Community business match', 'Capacity initiatives'],
        url: 'https://www.newrelationshiptrust.ca/',
      },
    ],
    closingHeadline: 'Next Step: Structure Credit & Training Stack Before Applying',
    closingVerdict:
      'Vancouver minority-owned companies build capital fastest when founders treat commercial development loans (FACE/BDC, WeBC, Futurpreneur, CSBFP) as their base runway, reserve WorkBC Employer Training Grants for pre-approved staff upskilling, and verify Indigenous AFI equity matching through New Relationship Trust where eligible.',
    faqs: [
      {
        question: 'Are there free government grants in Vancouver strictly for minority-owned businesses?',
        answer:
          'No unattached, permanent federal or City of Vancouver grant provides automatic cash based solely on minority ownership. Most dedicated funding for Black or diverse founders operates as commercial term loans (such as FACE/BDC up to $250,000), while First Nations entrepreneurs in BC can access non-repayable equity matching ($7,500–$25,000) via New Relationship Trust paired with an approved AFI loan.',
      },
      {
        question: 'What is the maximum financing available under Futurpreneur in Vancouver?',
        answer:
          'Futurpreneur offers up to $75,000 in combined collateral-free financing for founders aged 18–39 ($25,000 from Futurpreneur plus up to $50,000 from BDC co-lending), paired with mandatory mentorship and specialized Black and Indigenous entrepreneur pathways.',
      },
      {
        question: 'Can a Vancouver retail or restaurant founder still apply for CDAP grants?',
        answer:
          'No. The federal CDAP Boost Your Business Technology ($15,000) grant closed to new applicants on February 19, 2024. Digital marketing, POS upgrades, and e-commerce projects now rely on internal cash flow, CSBFP equipment/working-capital financing, or WorkBC training reimbursements for staff learning new systems.',
      },
    ],
  },

  '/grants/qc/montreal/non-profits': {
    path: '/grants/qc/montreal/non-profits',
    reviewedDate: '2026-12-07',
    heroKicker: 'Quebec · Montreal OBNL & Social Economy Capital',
    badgeText: 'Verified Quebec OBNL & Social Finance · Montreal, QC',
    calculatorHeadline: 'Assess Your Montreal Non-Profit Funding Eligibility',
    calculatorDescription: 'Check whether your OBNL meets PME MTL FDES’s 20% commercial revenue rule, Services Québec training thresholds, or Ville de Montréal municipal calls.',
    h1Question: 'What grants, patient loans, and subsidies are available for non-profits in Montreal, QC?',
    shortAnswer:
      'Montreal non-profit organizations (OBNLs) and cooperatives draw from one of North America’s most structured social-economy ecosystems—led by PME MTL’s Fonds de développement de l’économie sociale (FDES) grants and loans for OBNLs earning at least 20% commercial revenue, RISQ patient financing, Ville de Montréal municipal project calls, and Services Québec (MFOR) 50%–75% workforce training reimbursements.',
    authorNoteHeadline: 'Program Verification Notes & Structural Reality — Montreal Social Economy',
    authorNoteParagraphs: [
      'FSI Digital Research audited active municipal, Quebec provincial, and federal mandates serving Montreal OBNLs as of December 7, 2026. The single biggest eligibility threshold in Montreal social-economy funding is the legal distinction between a traditional charity funded purely by donations and a Revenue-Generating Social Economy Enterprise (entreprise d’économie sociale).',
      'Under Quebec’s Social Economy Act framework and PME MTL FDES underwriting guidelines, commercial capital funds require incorporated OBNLs or cooperatives to demonstrate a viable business model generating at least 20% of revenue from the sale of goods or services (or concrete progression toward that ratio). Organizations supported 100% by charitable donations or recurring ministry mission subsidies cannot use FDES and must target Ville de Montréal community calls, Quebec ministry calls, or Services Québec wage/training programs instead.',
      'Across Montreal’s six PME MTL territories (Centre-Ouest, Centre-Est, Est-de-l’Île, Grand Sud-Ouest, Ouest-de-l’Île, and Centre-Ville), boards also miss out when they overlook federal youth wage subsidies (Canada Summer Jobs reimbursing up to 100% of minimum wage for registered non-profits vs. 50% for private firms) and Services Québec MFOR training reimbursements.',
    ],
    realityMatrixTitle: 'Montreal Non-Profit (OBNL) Funding Matrix: Grants vs. Patient Capital vs. Wage Subsidies',
    realityMatrixIntro: 'Verified as of 2026-12-07 for Montreal incorporated OBNLs, cooperatives, and charities.',
    realityRows: [
      {
        program: 'PME MTL — Fonds de développement de l’économie sociale (FDES)',
        administeringBody: 'PME MTL (Six Montreal Service Centres)',
        instrumentType: 'Non-Repayable Grant',
        maxCap: 'Non-repayable subventions paired with FDES/Fonds PME MTL loans (territory caps vary)',
        cashOutlayRule: 'Blended grant + loan structure; requires Quebec OBNL/co-op generating >=20% commercial revenue from sales',
        localFit: 'Flagship local launch and growth tool for Montreal social-enterprise cafes, recycling hubs, daycares, and cultural venues.',
      },
      {
        program: 'Services Québec — Mesure de formation (MFOR)',
        administeringBody: 'Ministère de l’Emploi et de la Solidarité sociale (Services Québec)',
        instrumentType: 'Cost-Shared Reimbursement',
        maxCap: 'Typically 50% to 75%+ of eligible training & coach wages',
        cashOutlayRule: 'Pre-approval required via regional Services Québec counsellor before course start',
        localFit: 'Offsets staff leadership, governance, software, and specialized clinical/educational training across Montreal OBNLs.',
      },
      {
        program: 'RISQ — Réseau d’investissement social du Québec',
        administeringBody: 'RISQ / Chantier de l’économie sociale Network',
        instrumentType: 'Term Loan / Microloan',
        maxCap: 'Pre-start technical assistance grants + patient loans ($50K–$150K+ range)',
        cashOutlayRule: 'Unsecured patient debt and pre-feasibility advances for expansion and real-estate acquisition projects',
        localFit: 'Frequently co-invests alongside PME MTL and Investissement Québec when Montreal OBNLs acquire buildings.',
      },
      {
        program: 'Ville de Montréal — Social & Cultural Project Calls',
        administeringBody: 'Ville de Montréal & Local Boroughs (Arrondissements)',
        instrumentType: 'Non-Repayable Grant',
        maxCap: 'Project-specific annual or multi-year operating/event allocations',
        cashOutlayRule: 'Requires Montreal registration, borough alignment, and audited financial statements on set submission dates',
        localFit: 'Targets charities, neighborhood community tables, arts presenters, and food-security hubs ineligible for FDES.',
      },
      {
        program: 'Canada Summer Jobs (CSJ) — Not-for-Profit Rate',
        administeringBody: 'Employment and Social Development Canada (ESDC)',
        instrumentType: 'Cost-Shared Reimbursement',
        maxCap: 'Up to 100% of Quebec provincial minimum wage + MERCs',
        cashOutlayRule: 'Covers youth aged 15–30 hired during annual window; requires upfront payroll before reimbursement',
        localFit: 'Significant annual payroll relief for Montreal community centers, camps, clinics, and cultural nonprofits.',
      },
      {
        program: 'CED (Canada Economic Development for Quebec Regions) — Ecosystem Support',
        administeringBody: 'CED / DEC Quebec',
        instrumentType: '0% Repayable Contribution',
        maxCap: 'Targeted regional ecosystem project contributions',
        cashOutlayRule: 'Strict federal mandate focused on non-profits delivering SME acceleration, clean-tech transfer, or tourism infrastructure—not local charity overhead',
        localFit: 'Relevant to Montreal incubators, regional accelerators, and shared industrial infrastructure OBNLs.',
      },
    ],
    programsSectionTitle: 'Deep-Dive: Core Montreal OBNL & Cooperative Funding Mechanisms',
    programsSectionIntro: 'Match your organization’s commercial revenue share and borough jurisdiction to the correct Montreal funder.',
    programDeepDives: [
      {
        name: 'PME MTL — Fonds de développement de l’économie sociale (FDES)',
        agency: 'PME MTL Network (Territory-Specific Hubs Across the Island of Montreal)',
        instrument: 'Blended Non-Repayable Subvention + Patient Loan',
        fundingCap: 'Varies by territory hub & project size; often paired with PME MTL loans',
        officialUrl: 'https://pmemtl.com/en',
        linkLabel: 'PME MTL Official Social Economy Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Funded in part by the City of Montreal and Quebec’s Ministère de l’Économie, PME MTL’s six local poles evaluate social-economy expansion, acquisition, or launch business plans. To qualify under FDES, your legal entity must be an incorporated Quebec OBNL, cooperative, or solidarity co-op demonstrating commercial market activity (at least 20% earned sales revenue from goods or services) and active democratic board governance.',
        citySpecificAngle:
          'Unlike centralized provincial ministries, each Montreal borough maps to one designated PME MTL office (such as PME MTL Centre-Ouest or Est-de-l’Île) whose commissioners understand neighborhood real-estate leases, zoning, and borough partnerships directly.',
        watchOutTrap:
          'Applying for FDES with a donor-only charity model that sells zero goods or services—files below the 20% commercial revenue threshold are deflected to philanthropic foundations or municipal community envelopes.',
      },
      {
        name: 'Services Québec — Mesure de formation de la main-d’œuvre (MFOR)',
        agency: 'Services Québec (Île-de-Montréal Regional Offices)',
        instrument: 'Cost-Shared Workforce Training Reimbursement',
        fundingCap: 'Typically 50%–75% of training costs (custom employer agreements)',
        officialUrl: 'https://www.quebec.ca/',
        linkLabel: 'Gouvernement du Québec Employer Training Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Both for-profit SMEs and Montreal OBNLs paying Quebec payroll taxes can submit customized workforce training plans to Services Québec before courses begin. Approved expenses commonly include specialized external consultants, management coaching, digital-system implementation training, and partial trainee wage offsets depending on regional priority.',
        citySpecificAngle:
          'Montreal’s cultural, health-community, and tech-nonprofit sectors frequently use MFOR to fund CRM/ERP migrations and French-language or technical compliance training without draining core operating reserves.',
        watchOutTrap:
          'Signing binding training vendor contracts and issuing deposits before obtaining formal written sign-off from a Services Québec counsellor.',
      },
      {
        name: 'RISQ — Capitalisation & Patient Loans for Quebec Social Economy',
        agency: 'Réseau d’investissement social du Québec (RISQ)',
        instrument: 'Pre-Start Grants + Unsecured Patient Loans',
        fundingCap: 'Pre-feasibility support + multi-year patient loans ($50,000–$150,000+)',
        officialUrl: 'https://pmemtl.com/en',
        linkLabel: 'Social Economy Co-Financing Ecosystem via PME MTL (Verified 2026-12-07)',
        howItActuallyWorks:
          'RISQ invests alongside PME MTL, Filaction, and Investissement Québec in capitalization, facility purchase, and working-capital growth for Quebec OBNLs and co-ops that lack conventional bank security. Pre-start assistance can help finance market studies before debt commitment.',
        citySpecificAngle:
          'With rising commercial rents in Plateau-Mont-Royal, Rosemont, and Verdun, RISQ + PME MTL patient financing is frequently used by non-profits purchasing multi-tenant community buildings to lock permanent occupancy.',
        watchOutTrap:
          'Presenting weak multi-year debt-service ratios solely backed by pending unconfirmed government renewal promises.',
      },
      {
        name: 'Ville de Montréal & Borough Project Envelopes',
        agency: 'Ville de Montréal (Service de la diversité et de l’inclusion sociale / Culture)',
        instrument: 'Non-Repayable Municipal Operating or Project Grants',
        fundingCap: 'Fixed annual or multi-year program allocations',
        officialUrl: 'https://montreal.ca/',
        linkLabel: 'Ville de Montréal Official Municipal Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'The central city and individual boroughs publish fixed-window calls for culture (CAM—Conseil des arts de Montréal), climate transition, food systems, and social inclusion. Eligibility demands proof of active Montreal mission delivery, Registraire des entreprises (NEQ) standing, and conflict-of-interest board declarations.',
        citySpecificAngle:
          'Non-profits operating across multiple Montreal boroughs must distinguish between central Ville de Montréal agreements and local Arrondissement discretionary budgets, which operate on separate fiscal calendars.',
        watchOutTrap:
          'Missing mandatory March/September municipal intake windows or failing to file audited financial statements within required post-year-end deadlines.',
      },
    ],
    stackingTitle: 'Sequencing Montreal OBNL Funding Without Violating Ceilings',
    stackingIntro: 'Combine municipal grants, earned-revenue financing, and wage subsidies sequentially.',
    stackingSteps: [
      {
        stepNumber: 1,
        stageName: 'Audit Your Legal & Revenue Classification',
        action: 'Review past 2 years of financial statements (T2 / CO-17 SP / Registraire NEQ) to isolate earned sales revenue vs. donations/subventions.',
        whySequenceHere: 'Determines immediately whether PME MTL FDES (>=20% commercial sales) is open or whether purely philanthropic/municipal streams apply.',
        expectedOutcome: 'Zero wasted months pursuing disqualified social-enterprise envelopes.',
      },
      {
        stepNumber: 2,
        stageName: 'Map Assigned PME MTL Pole & Municipal Call Dates',
        action: 'Enter your Montreal postal code to identify your single designated PME MTL territory office and note CAM / Ville de Montréal deadlines.',
        whySequenceHere: 'PME MTL assigns strict territorial jurisdiction by street address.',
        expectedOutcome: 'Direct advisor review of your project budget before underwriting.',
      },
      {
        stepNumber: 3,
        stageName: 'Pre-Register Services Québec & Canada Summer Jobs Payroll Relief',
        action: 'File Services Québec MFOR applications prior to staff upskilling and submit annual Canada Summer Jobs applications during the federal winter window.',
        whySequenceHere: 'Non-profits qualify for up to 100% minimum-wage coverage under CSJ, freeing core cash for board-level initiatives.',
        expectedOutcome: 'Predictable seasonal and training cost-share offset.',
      },
    ],
    trapsTitle: 'Common Montreal Non-Profit Funding Traps',
    disqualificationTraps: [
      {
        title: 'Misapplying for FDES Without Earned Commercial Sales',
        explanation: 'Pure charities supported entirely by donor fundraising fail PME MTL FDES’s 20% earned-revenue rule; only social-economy OBNLs or co-ops selling goods/services qualify.',
      },
      {
        title: 'Violating Quebec Stacking Rules (Cumul des aides)',
        explanation: 'Public-sector grants and municipal subsidies combined across federal/provincial funders frequently cap total government participation (often 75%–85% depending on program rules). Undisclosed overlapping grants trigger clawbacks.',
      },
      {
        title: 'Applying Out-of-Territory at the Wrong PME MTL Hub',
        explanation: 'Each Montreal borough corresponds to one designated PME MTL centre. Submitting to a neighboring hub delays intake routing.',
      },
      {
        title: 'Ignoring French-Language Compliance (OQLF) Documentation',
        explanation: 'OBNLs exceeding employee size thresholds in Quebec must ensure governance and workplace compliance readiness when receiving provincial economic subventions.',
      },
    ],
    checklistTitle: 'Montreal OBNL Readiness Checklist',
    checklistIntro: 'Ensure these statutory Quebec and federal records are current prior to submission.',
    documentChecklist: [
      {
        document: 'Registraire des entreprises (REQ / NEQ) Up-to-Date Extract',
        whyReviewersCheckIt: 'Verifies active OBNL/cooperative status, Montreal registered office, and current board directors.',
        whereToPrepare: 'Registraire des entreprises du Québec.',
      },
      {
        document: 'Board Resolution (Résolution du conseil d’administration)',
        whyReviewersCheckIt: 'Every Ville de Montréal, PME MTL, and RISQ application requires an authorized signatory resolution passed by the board.',
        whereToPrepare: 'Corporate secretary minutes.',
      },
      {
        document: 'Reviewed / Audited Financial Statements & Earned-Revenue Split',
        whyReviewersCheckIt: 'Demonstrates 20%+ commercial sales threshold (FDES) and fiscal stewardship for municipal calls.',
        whereToPrepare: 'Independent CPA or year-end treasurer report.',
      },
    ],
    localOfficesTitle: 'Verified Montreal Non-Profit Support Institutions',
    localOffices: [
      {
        name: 'PME MTL (Six Montreal Territory Centres)',
        districtNote: 'Official city-wide enterprise and social-economy funding network.',
        services: ['FDES social economy grants & loans', 'OBNL business plan advisory', 'Territory networking'],
        url: 'https://pmemtl.com/en',
      },
      {
        name: 'Ville de Montréal — Service aux organismes',
        districtNote: 'Municipal operating agreements, borough grants, and real-estate support.',
        services: ['Project grants', 'Borough space concessions', 'CAM cultural funding links'],
        url: 'https://montreal.ca/',
      },
      {
        name: 'Services Québec (Île-de-Montréal)',
        districtNote: 'Provincial employment, hiring integration, and MFOR training subsidy administrator.',
        services: ['MFOR training grants', 'Wage integration subsidies', 'Labour market guidance'],
        url: 'https://www.quebec.ca/',
      },
    ],
    closingHeadline: 'Next Step: Separate Earned-Revenue Capital from Operating Subventions',
    closingVerdict:
      'Montreal OBNLs achieve reliable multi-year funding by matching earned-revenue enterprises with PME MTL FDES + RISQ patient capital, while funding staff development and charitable community programming through Services Québec MFOR, Canada Summer Jobs, and Ville de Montréal municipal project calls.',
    faqs: [
      {
        question: 'Does a Montreal charity qualify for PME MTL FDES funding?',
        answer:
          'Only if it operates as a social economy enterprise generating—or credibly forecasting—at least 20% of total revenue from the sale of goods or services. Pure charities funded strictly by donations and grants do not qualify for FDES.',
      },
      {
        question: 'What percentage of wages does Canada Summer Jobs cover for Montreal non-profits?',
        answer:
          'Unlike private for-profit employers (reimbursed up to 50% of provincial minimum wage), eligible registered not-for-profit organizations can receive up to 100% of Quebec minimum hourly wage plus mandatory employment-related costs.',
      },
      {
        question: 'Can a Montreal OBNL combine Services Québec MFOR with municipal project grants?',
        answer:
          'Yes, provided the municipal grant is not paying the exact same invoice line item for staff training costs, and combined public assistance remains within applicable federal/provincial stacking ceilings (cumul des aides).',
      },
    ],
  },

  '/grants/ab/edmonton/logistics': {
    path: '/grants/ab/edmonton/logistics',
    reviewedDate: '2026-12-07',
    heroKicker: 'Alberta · Edmonton Freight, Supply Chain & Fleet Capital',
    badgeText: 'Verified Alberta Logistics & Clean Freight · Edmonton, AB',
    calculatorHeadline: 'Estimate Your Edmonton Logistics & Fleet Funding Stack',
    calculatorDescription: 'Evaluate ERA clean-freight cost shares, Alberta workforce training rebates, consolidated Alberta Innovates R&D grants, and CSBFP fleet/warehouse loans.',
    h1Question: 'What grants, tax credits, and financing support logistics and trucking companies in Edmonton, AB?',
    shortAnswer:
      'Edmonton logistics, warehousing, and heavy-freight firms have minimal access to free grants for ordinary diesel truck purchases, yet they can tap deep capital through four targeted routes: Emissions Reduction Alberta (ERA) covering up to 50% of commercial clean-freight or cold-chain efficiency deployments, Alberta workforce training grants for Class 1/supply-chain certifications, Alberta Innovates Venture Development Grants (up to $150,000 for proprietary logistics tech following May 2026 program consolidation), and PrairiesCan / CSBFP equipment and warehouse buildout financing.',
    authorNoteHeadline: 'Program Verification Notes & Structural Reality — Edmonton Freight Corridor',
    authorNoteParagraphs: [
      'FSI Digital Research audited Alberta provincial and federal clean-freight mandates affecting Edmonton Capital Region and Leduc-Nisku distribution operators as of December 7, 2026. Traditional over-the-road trucking firms frequently hit immediate rejections because general economic-development grants exclude routine fleet replacements (buying another Class 8 diesel tractor or standard dry van).',
      'Additionally, Alberta funding guidelines shifted meaningfully in mid-2026: Alberta Innovates officially closed its legacy Micro-Voucher ($10,000) and Voucher ($100,000) streams on May 29, 2026, consolidating early innovation funding into its streamlined Venture Development Grant (up to $150,000). Meanwhile, workforce funding continues evolving across Canada-Alberta Job Grant and Productivity Grant tracks.',
      'For Edmonton 3PL operators, Leduc-Nisku cold-storage hubs, and industrial dispatch SaaS companies, real non-repayable value comes from linking three rules cleanly: use ERA or federal clean-freight incentives when adopting zero-emission, dual-fuel hydrogen, aerodynamic, or warehouse electrification hardware; apply for Alberta training grants before enrolling drivers or warehouse managers in third-party certification; and use PrairiesCan or CSBFP debt guarantees rather than waiting on non-existent standard-fleet grants.',
    ],
    realityMatrixTitle: 'Edmonton Logistics Capital Matrix: Grants vs. Credits vs. Guaranteed Debt',
    realityMatrixIntro: 'Verified as of 2026-12-07 for Metro Edmonton, Acheson, and Leduc-Nisku transportation & distribution firms.',
    realityRows: [
      {
        program: 'Emissions Reduction Alberta (ERA)',
        administeringBody: 'Emissions Reduction Alberta',
        instrumentType: 'Cost-Shared Reimbursement',
        maxCap: 'Typically up to 50% of eligible capital/demonstration costs (call caps vary)',
        cashOutlayRule: 'Competitive project calls for commercial GHG-reducing fleet conversions, hydrogen heavy-duty demos, and warehouse refrigeration optimization',
        localFit: 'Strongest non-repayable grant mechanism for Edmonton heavy freight, industrial energy efficiency, and cold-chain hubs.',
      },
      {
        program: 'Alberta Workforce Training Grants (CAJG / CAPG Streams)',
        administeringBody: 'Government of Alberta — Jobs, Economy and Trade',
        instrumentType: 'Training Benefit',
        maxCap: 'Historical framework up to 2/3 ($10K existing staff) or up to $15K unemployed hires',
        cashOutlayRule: 'Employer submits third-party training application prior to course enrollment; confirm active intake stream rules on Alberta.ca',
        localFit: 'Reduces dispatchers’ management costs, HAZMAT/MELT Class 1 upgrading, and warehouse automation certifications.',
      },
      {
        program: 'Alberta Innovates — Venture Development Grant',
        administeringBody: 'Alberta Innovates',
        instrumentType: 'Non-Repayable Grant',
        maxCap: 'Up to $150,000 (Replaced closed Micro-Voucher & Voucher streams on May 29, 2026)',
        cashOutlayRule: 'Supports R&D, commercialization, and external technical services for innovative Alberta SMEs',
        localFit: 'Applies to Edmonton logistics software, route-optimization AI, autonomous yard systems, and telemetry hardware.',
      },
      {
        program: 'PrairiesCan Business Scale-up & Productivity (BSP)',
        administeringBody: 'Prairies Economic Development Canada (PrairiesCan)',
        instrumentType: '0% Repayable Contribution',
        maxCap: 'Typically $250,000+ scaling contributions (~35%–50% project cost-share)',
        cashOutlayRule: 'Interest-free repayable financing for high-growth incorporated firms commercializing warehouse robotics or expanding export capacity',
        localFit: 'Well suited to established Edmonton 3PLs and rail/intermodal hubs deploying automated sorting or ERP scale-ups.',
      },
      {
        program: 'Canada Small Business Financing Program (CSBFP)',
        administeringBody: 'ISED / Participating Banks & ATB Financial',
        instrumentType: 'Loan Guarantee',
        maxCap: 'Up to $1,150,000 ($1M term loan + $150K line of credit)',
        cashOutlayRule: 'Guarantees lender financing for warehouse real property, cross-dock leaseholds, and commercial equipment (firms <=$10M revenue)',
        localFit: 'Standard asset financing channel for forklifts, warehouse racking, and yard improvements in Edmonton.',
      },
      {
        program: 'Federal SR&ED + Alberta Innovation Employment Grant (IEG)',
        administeringBody: 'CRA & Alberta Treasury Board and Finance',
        instrumentType: 'Tax Credit',
        maxCap: '35% federal CCPC refundable (up to $6M threshold for tax years starting Dec 16, 2024+) + 8%–20% AB IEG',
        cashOutlayRule: 'Retrospective corporate tax credit for qualifying Canadian technical uncertainty and software/hardware prototyping R&D',
        localFit: 'Rewards Edmonton logistics tech companies engineering custom dispatch algorithms, cold-chain sensors, or fleet hardware.',
      },
    ],
    programsSectionTitle: 'Deep-Dive: Verified Capital Pathways for Edmonton Supply Chain Firms',
    programsSectionIntro: 'Focus grant applications on clean-tech emissions reductions, R&D telemetry, or pre-approved workforce certifications.',
    programDeepDives: [
      {
        name: 'Emissions Reduction Alberta (ERA) — Heavy Freight & Industrial Efficiency',
        agency: 'Emissions Reduction Alberta',
        instrument: 'Non-Repayable Cost-Share Contribution',
        fundingCap: 'Up to 50% of eligible project expenditures in open competitive streams',
        officialUrl: 'https://www.eralberta.ca/',
        linkLabel: 'Emissions Reduction Alberta Official Funding Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Funded through Alberta’s TIER industrial carbon pricing system, ERA launches periodic targeted calls (such as Industrial Transformation, Food/Agri, or Heavy-Duty Zero/Low-Emission Vehicles & Fueling Infrastructure) for projects that demonstrably cut greenhouse gas emissions in Alberta. Applicants present verified baseline vs. post-deployment emissions calculations alongside vendor capex budgets.',
        citySpecificAngle:
          'Edmonton sits directly inside Canada’s largest hydrogen-hub logistics corridor (Edmonton-Leduc-Nisku-Fort Saskatchewan), giving dual-fuel hydrogen Class 8 pilots, fleet electrification, and warehouse refrigeration overhauls direct alignment with ERA mandates.',
        watchOutTrap:
          'Applying to ERA to purchase standard fossil-fuel trucks or routine warehouse maintenance; every dollar must link directly to quantifiable carbon-intensity improvement beyond business-as-usual equipment.',
      },
      {
        name: 'Alberta Innovates — Venture Development Grant',
        agency: 'Alberta Innovates (Edmonton Research Park / Provincial)',
        instrument: 'Non-Repayable Innovation Grant (Replaced Legacy Vouchers May 2026)',
        fundingCap: 'Up to $150,000',
        officialUrl: 'https://albertainnovates.ca/',
        linkLabel: 'Alberta Innovates Official Grant Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Following Alberta Innovates’ formal retirement of its legacy Micro-Voucher ($10K) and Voucher ($100K) streams on May 29, 2026, SMEs developing proprietary technology now access support via the consolidated Venture Development Grant structure. Funding covers product development milestones, third-party prototyping, and commercialization acceleration.',
        citySpecificAngle:
          'Edmonton logistics-tech founders collaborating with Edmonton Unlimited or University of Alberta supply-chain AI labs leverage this consolidated stream rather than chasing sunset voucher links.',
        watchOutTrap:
          'Attempting to apply under retired Micro-Voucher/Voucher names or pitching standard trucking brokerage operations that contain no proprietary software, hardware, or process IP.',
      },
      {
        name: 'Alberta Employer Workforce Training Grants (CAJG / CAPG)',
        agency: 'Government of Alberta — Jobs, Economy and Trade',
        instrument: 'Employer-Driven Third-Party Training Reimbursement',
        fundingCap: 'Historically $10,000/existing worker (2/3 match) to $15,000/unemployed new hire under evolving provincial agreements',
        officialUrl: 'https://www.alberta.ca/',
        linkLabel: 'Government of Alberta Workforce Training Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Employers select external, arm’s-length accredited training providers for technical logistics certifications, supervisor leadership, supply-chain analytics, or commercial transport licensing (check active stream notices for exact current caps between legacy CAJG and successor CAPG agreements). Applications must be submitted and approved prior to training start.',
        citySpecificAngle:
          'Freight, warehousing, and cross-border logistics operators across Acheson, Nisku, and Anthony Henday industrial corridors rely on these reimbursements to reduce third-party driver and safety-compliance tuition expenses.',
        watchOutTrap:
          'Submitting receipts for in-house supervisor orientation or courses started before receiving formal Government of Alberta grant approval.',
      },
      {
        name: 'PrairiesCan — Business Scale-up and Productivity (BSP)',
        agency: 'Prairies Economic Development Canada (Edmonton Headquarters)',
        instrument: '0% Interest-Free Repayable Contribution',
        fundingCap: 'Typically $250,000+ scaling packages',
        officialUrl: 'https://www.canada.ca/en/prairies-economic-development.html',
        linkLabel: 'PrairiesCan Official Funding Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'PrairiesCan operates directly out of Edmonton to co-fund established Prairie businesses scaling up advanced manufacturing, clean freight automation, warehouse robotics, or export-market integration. Unlike non-repayable grants, BSP is structured as an interest-free repayable loan paid out on reimbursement schedules against verified capital costs.',
        citySpecificAngle:
          'Mid-sized Edmonton distribution and transloading operators modernizing cross-dock robotics or expanding Pacific/US export throughput fit BSP’s scale-up job-creation mandate cleanly.',
        watchOutTrap:
          'Assuming PrairiesCan BSP issues free non-repayable money to startups—pre-revenue ventures without matching bank/equity commitments fail BSP due diligence.',
      },
    ],
    stackingTitle: 'Practical Capital Stack for Edmonton Fleet & Distribution Operators',
    stackingIntro: 'Avoid conflating capital-asset guarantees with clean-tech or training grants.',
    stackingSteps: [
      {
        stepNumber: 1,
        stageName: 'Separate Standard Capex from Eligible Innovation',
        action: 'Split your budget into (a) routine tractors/trailers/racking, (b) emissions-reducing retrofits/clean fleet hardware, and (c) third-party staff training.',
        whySequenceHere: 'Routine fleet expansion goes straight to CSBFP/commercial lease lines rather than sitting stalled in grant queues.',
        expectedOutcome: 'Realistic funding timeline per asset category.',
      },
      {
        stepNumber: 2,
        stageName: 'Secure Workforce Training Pre-Approval',
        action: 'Submit eligible external training quotes through Alberta.ca workforce grant portals prior to driver or warehouse-system training start dates.',
        whySequenceHere: 'Retroactive training costs are permanently ineligible.',
        expectedOutcome: 'Confirmed cost-share offset on mandatory training.',
      },
      {
        stepNumber: 3,
        stageName: 'Track ERA Calls for Zero-Emission / Cold-Chain Upgrades',
        action: 'Prepare baseline kWh/diesel consumption metrics before ERA clean-freight or industrial-efficiency windows open.',
        whySequenceHere: 'ERA competitions award points for metered GHG reduction per dollar requested.',
        expectedOutcome: 'Up to 50% non-repayable grant co-funding on qualifying decarbonization deployments.',
      },
    ],
    trapsTitle: 'Common Edmonton Logistics Funding Errors',
    disqualificationTraps: [
      {
        title: 'Pitching Routine Diesel Tractor Replacement as Innovation',
        explanation: 'Neither ERA nor Alberta Innovates grants pay for standard replacement Class 8 trucks; emissions reduction or genuine technological advancement is mandatory.',
      },
      {
        title: 'Citing Retired Alberta Innovates Voucher Streams',
        explanation: 'Alberta Innovates closed legacy Micro-Voucher and Voucher intakes on May 29, 2026—ensure proprietary R&D pitches align with the active Venture Development Grant criteria.',
      },
      {
        title: 'Starting Driver or Safety Courses Before Approval',
        explanation: 'Paying training academies before Alberta workforce grant sign-off voids reimbursement eligibility for those invoices.',
      },
      {
        title: 'Overlooking Federal Tax Credit Increases for Custom Logistics Software',
        explanation: 'For tax years beginning on/after December 16, 2024, the federal CCPC SR&ED enhanced expenditure cap doubled from $3M to $6M—under-claiming qualifying warehouse robotics or custom routing code leaves substantial refundable credit behind.',
      },
    ],
    checklistTitle: 'Logistics Funding Documentation Checklist',
    checklistIntro: 'Organize these operational metrics prior to ERA, PrairiesCan, or CSBFP submission.',
    documentChecklist: [
      {
        document: 'Baseline Fleet Fuel / Facility Utility Data (12 Months)',
        whyReviewersCheckIt: 'Essential for ERA emissions-intensity baseline modeling on electric, hydrogen, or refrigeration upgrades.',
        whereToPrepare: 'IFTA fuel tax filings and utility bills.',
      },
      {
        document: 'Third-Party Training Course Syllabus & Vendor Quote',
        whyReviewersCheckIt: 'Proves instruction is delivered by an arm’s-length external provider matching Alberta training rules.',
        whereToPrepare: 'Accredited Alberta safety or supply-chain training provider.',
      },
      {
        document: 'Two Years Financial Statements + Commercial Quote Package',
        whyReviewersCheckIt: 'Required for CSBFP warehouse leasehold loans and PrairiesCan BSP expansion reviews.',
        whereToPrepare: 'Corporate CPA and equipment vendors.',
      },
    ],
    localOfficesTitle: 'Verified Edmonton Logistics & Business Finance Offices',
    localOffices: [
      {
        name: 'PrairiesCan — Edmonton Regional Office',
        districtNote: 'Federal economic development agency administering BSP in northern Alberta.',
        services: ['Business Scale-up financing', 'Regional innovation ecosystems', 'Clean corridor initiatives'],
        url: 'https://www.canada.ca/en/prairies-economic-development.html',
      },
      {
        name: 'Emissions Reduction Alberta (ERA)',
        districtNote: 'Provincial clean-technology & industrial emissions reduction funder.',
        services: ['Heavy-duty clean freight pilots', 'Industrial energy efficiency grants', 'Carbon tech scaling'],
        url: 'https://www.eralberta.ca/',
      },
      {
        name: 'Alberta Innovates (Edmonton Campus)',
        districtNote: 'Provincial R&D and commercialization corporation overseeing Venture Development Grants.',
        services: ['Venture Development Grants up to $150K', 'Advisory support', 'Industry research partnerships'],
        url: 'https://albertainnovates.ca/',
      },
    ],
    closingHeadline: 'Next Step: Separate Routine Fleet Credit from Decarbonization & R&D Grants',
    closingVerdict:
      'Edmonton transport and distribution companies maximize real cash capture by separating day-to-day fleet borrowing (ATB/CSBFP) from high-fit non-repayable programs—specifically ERA clean-freight deployments, pre-approved Alberta workforce training grants, and federal/provincial SR&ED + IEG credits on custom warehouse or dispatch technology.',
    faqs: [
      {
        question: 'Can I get a non-repayable government grant in Edmonton to buy semi-trucks?',
        answer:
          'Not for standard diesel tractors. Routine truck purchases rely on commercial equipment financing or the federal CSBFP loan guarantee (up to $1.15M total limit). Grants such as Emissions Reduction Alberta (ERA) only co-fund verified GHG-reducing clean-freight vehicles, hydrogen retrofits, or electric infrastructure during open program calls.',
      },
      {
        question: 'Are Alberta Innovates Micro-Vouchers still open for logistics startups?',
        answer:
          'No. Alberta Innovates permanently closed its legacy Micro-Voucher ($10K) and Voucher ($100K) programs on May 29, 2026, consolidating funding into its Venture Development Grant (up to $150,000).',
      },
      {
        question: 'How does the updated federal SR&ED cap affect Edmonton logistics software companies?',
        answer:
          'For corporate tax years beginning on or after December 16, 2024, qualifying Canadian-controlled private corporations (CCPCs) can claim the enhanced 35% federal refundable credit on up to $6,000,000 in qualifying R&D expenditures (up from $3,000,000 previously), stackable with Alberta’s Innovation Employment Grant (IEG).',
      },
    ],
  },

  '/grants/ab/calgary/education': {
    path: '/grants/ab/calgary/education',
    reviewedDate: '2026-12-07',
    heroKicker: 'Alberta · Calgary EdTech, Workforce Training & Vocational Capital',
    badgeText: 'Verified Calgary EdTech & Training Capital · Calgary, AB',
    calculatorHeadline: 'Match Your Calgary Education & EdTech Funding Route',
    calculatorDescription: 'Distinguish R&D software grants (Alberta Innovates, NRC-IRAP, Mitacs) from employer-reimbursed training revenue (CAJG/CAPG) before applying.',
    h1Question: 'What grants, tax credits, and subsidies support education and EdTech businesses in Calgary, AB?',
    shortAnswer:
      'Education businesses and EdTech companies in Calgary split cleanly into two funding worlds: software/AI-driven EdTech developers target Alberta Innovates’ consolidated Venture Development Grant (up to $150,000), NRC-IRAP R&D cost-shares, Mitacs university research internships, and federal SR&ED ($6M CCPC threshold Dec 2024+) plus Alberta’s IEG credit; meanwhile, private training providers capture indirect grant demand by registering eligible courses under Alberta’s employer workforce training programs (CAJG/CAPG) so corporate clients pay with up to 2/3 provincial reimbursement.',
    authorNoteHeadline: 'Program Verification Notes & Structural Reality — Calgary Education Sector',
    authorNoteParagraphs: [
      'FSI Digital Research audited Alberta provincial, federal, and Calgary ecosystem funding structures as of December 7, 2026. Founders in Calgary’s education market—spanning adaptive AI software startups at Platform Calgary, accredited private vocational colleges, and corporate safety academies—regularly stumble by confusing B2B training buyer grants with direct venture grants.',
      'Direct startup grants rarely pay to hire tutors or lease general classroom space. Crucially, Alberta Innovates also retired its legacy Micro-Voucher ($10,000) and Voucher ($100,000) programs on May 29, 2026, shifting qualifying technology startups toward its unified Venture Development Grant (up to $150,000). To unlock provincial training money as a private academy or EdTech trainer, the buyer (an Alberta employer upskilling staff) applies to Alberta workforce training grants to reimburse tuition paid to you as the third-party provider.',
      'On the product-building side, Calgary EdTech ventures coding technical adaptive assessment engines, AR/VR industrial simulators, or complex NLP feedback loops enjoy unusually dense institutional support: University of Calgary and SAIT research partnerships via Mitacs Accelerate, non-repayable NRC-IRAP R&D salary contributions, and enhanced SR&ED + Alberta IEG refundable tax recoveries.',
    ],
    realityMatrixTitle: 'Calgary Education & EdTech Funding Matrix: Grants vs. Credits vs. Buyer Subsidies',
    realityMatrixIntro: 'Verified as of 2026-12-07 for Calgary EdTech startups, tutoring operators, and accredited private training providers.',
    realityRows: [
      {
        program: 'Alberta Innovates — Venture Development Grant',
        administeringBody: 'Alberta Innovates',
        instrumentType: 'Non-Repayable Grant',
        maxCap: 'Up to $150,000 (Consolidated after May 29, 2026 Voucher closures)',
        cashOutlayRule: 'Competitive Alberta R&D & commercialization grant requiring proprietary innovation milestones',
        localFit: 'Primary provincial grant for Calgary EdTech AI, immersive simulation, and technical learning platforms.',
      },
      {
        program: 'NRC-IRAP R&D Contributions',
        administeringBody: 'National Research Council of Canada (NRC)',
        instrumentType: 'Cost-Shared Reimbursement',
        maxCap: 'Typical SME allocations range $50,000 to $500,000+ based on technical scope',
        cashOutlayRule: 'Reimburses portion of technical employee salaries & contractors resolving verified software/engineering risk',
        localFit: 'High-impact non-dilutive R&D bridge for incorporated Calgary EdTech teams building proprietary architectures.',
      },
      {
        program: 'Alberta Workforce Training Grants (CAJG / CAPG Buyer Channel)',
        administeringBody: 'Government of Alberta — Jobs, Economy and Trade',
        instrumentType: 'Training Benefit',
        maxCap: 'Up to 2/3 of eligible third-party course tuition ($10K–$15K historical per-trainee caps)',
        cashOutlayRule: 'Your corporate clients (not your academy) submit applications; training must deliver job-relevant skills before course starts',
        localFit: 'Key B2B revenue driver for Calgary private colleges, coding academies, and corporate safety trainers.',
      },
      {
        program: 'Mitacs Accelerate Research Internships',
        administeringBody: 'Mitacs (University of Calgary / SAIT / MRU Partners)',
        instrumentType: 'Cost-Shared Reimbursement',
        maxCap: 'Typically co-funds graduate/postdoc R&D internships (~50% industry share)',
        cashOutlayRule: 'Standard 4-month research blocks co-funded by partner academic labs and federal/provincial grants',
        localFit: 'Pairs Calgary EdTech teams with UCalgary learning scientists or SAIT technical labs at reduced payroll cost.',
      },
      {
        program: 'Federal SR&ED + Alberta Innovation Employment Grant (IEG)',
        administeringBody: 'CRA & Alberta Treasury Board and Finance',
        instrumentType: 'Tax Credit',
        maxCap: '35% federal CCPC refundable (up to $6M threshold Dec 16, 2024+) + 8%–20% AB IEG',
        cashOutlayRule: 'Applies only to technical software/algorithm uncertainty—excludes standard curriculum authoring or video recording',
        localFit: 'Strong annual non-dilutive cash refund for Calgary R&D-heavy EdTech corporations.',
      },
      {
        program: 'Futurpreneur Canada + BDC Startup Financing',
        administeringBody: 'Futurpreneur Canada & BDC',
        instrumentType: 'Term Loan / Microloan',
        maxCap: 'Up to $75,000 ($25,000 Futurpreneur + up to $50,000 BDC)',
        cashOutlayRule: 'Collateral-free repayable loan for ages 18–39 + 2 years mentorship',
        localFit: 'Accessible startup runway for tutoring centers, test-prep brands, and non-R&D education ventures in Calgary.',
      },
    ],
    programsSectionTitle: 'Deep-Dive: Verified Calgary EdTech & Training Programs',
    programsSectionIntro: 'Verify whether your education business generates proprietary technology IP or sells B2B/B2C instructional services before choosing grants.',
    programDeepDives: [
      {
        name: 'Alberta Innovates — Venture Development Grant',
        agency: 'Alberta Innovates (Calgary Technology Ecosystem)',
        instrument: 'Non-Repayable Commercialization & R&D Grant',
        fundingCap: 'Up to $150,000',
        officialUrl: 'https://albertainnovates.ca/',
        linkLabel: 'Alberta Innovates Official Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'On May 29, 2026, Alberta Innovates closed its legacy Micro-Voucher ($10K) and Voucher ($100K) streams and launched its consolidated Venture Development Grant structure providing up to $150,000. Eligible Calgary tech ventures outline validated technical milestones, market traction, and external commercialization spend inside a streamlined application.',
        citySpecificAngle:
          'EdTech startups plugged into Platform Calgary’s incubator cohorts use advisor reviews to position their adaptive-learning or VR trade-training IP cleanly ahead of provincial committee review.',
        watchOutTrap:
          'Applying for Alberta Innovates funding to buy generic LMS subscriptions or shoot standard recorded video lectures—non-proprietary content startups are routinely declined.',
      },
      {
        name: 'NRC-IRAP (Industrial Research Assistance Program)',
        agency: 'National Research Council Canada (Calgary ITA Team)',
        instrument: 'Non-Repayable R&D Wage Contribution',
        fundingCap: 'Tailored by project scope & company stage (under 500 employees)',
        officialUrl: 'https://nrc.canada.ca/en/support-technology-innovation',
        linkLabel: 'NRC-IRAP Official Innovation Support Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Incorporated Canadian SMEs with fewer than 500 employees connect with a Calgary-based Industrial Technology Advisor (ITA) to pitch genuine technical challenges (such as multi-modal speech scoring engines or VR industrial hazard physics). Funding reimburses percentages of Canadian T4 technical salaries and qualified Canadian subcontractors.',
        citySpecificAngle:
          'Because Calgary hosts strong energy-trades simulation demand and University of Calgary AI graduates, VR/AR vocational training platforms frequently pair well with NRC-IRAP’s technical-risk criteria.',
        watchOutTrap:
          'Expecting immediate approval for marketing launches or sales hiring—IRAP strictly covers qualifying technical R&D payroll and pre-approved technical contractors.',
      },
      {
        name: 'Mitacs Accelerate (UCalgary, SAIT & Mount Royal Partnerships)',
        agency: 'Mitacs',
        instrument: 'Co-Funded Academic Research Internships',
        fundingCap: 'Standard multi-block 4-month internships starting at matched industry investment',
        officialUrl: 'https://www.mitacs.ca/',
        linkLabel: 'Mitacs Official Canada Partnership Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'Mitacs matches private-sector funding with federal and provincial contributions to place graduate students or postdoctoral fellows on applied technical or pedagogical validation projects supervised by Alberta university/polytechnic faculty.',
        citySpecificAngle:
          'Partnering directly with SAIT for applied trades EdTech testing or the Werklund School of Education at UCalgary generates independent efficacy validation alongside R&D labor.',
        watchOutTrap:
          'Trying to treat Mitacs interns as routine customer-support staff or sales interns rather than defined academic-supervised research roles.',
      },
      {
        name: 'Alberta Workforce Training Grants — B2B Course Provider Strategy',
        agency: 'Government of Alberta — Jobs, Economy and Trade',
        instrument: 'Third-Party Training Cost-Share Paid via Client Employers',
        fundingCap: 'Typically up to 2/3 course tuition reimbursement for corporate clients',
        officialUrl: 'https://www.alberta.ca/',
        linkLabel: 'Alberta Workforce Training Grants Portal (Verified 2026-12-07)',
        howItActuallyWorks:
          'If your Calgary company delivers credentialed corporate leadership, project management, trades, or data analytics bootcamps, Alberta’s employer training streams pay the employer back up to 2/3 of your tuition invoice (check active CAJG/CAPG portal rules). To remain eligible as an arm’s-length trainer, your curriculum must meet length, cost, and measurable skill criteria.',
        citySpecificAngle:
          'Structuring Calgary B2B training quotes explicitly around provincial application timelines (e.g., 4–8 weeks lead time before cohort kickoff) turns provincial grants into your enterprise sales closing lever.',
        watchOutTrap:
          'Promising guaranteed employer grant approval inside training sales pitches or letting clients start classes before official government sign-off.',
      },
    ],
    stackingTitle: 'Calgary EdTech vs. Training Academy Capital Roadmap',
    stackingIntro: 'Follow the exact pathway aligned with whether you build software IP or run instructional academies.',
    stackingSteps: [
      {
        stepNumber: 1,
        stageName: 'Classify Revenue & IP Type First',
        action: 'Determine whether your core asset is technical software/hardware IP (R&D stack) or accredited/custom B2B instructional delivery (CAJG/CAPG + Futurpreneur stack).',
        whySequenceHere: 'NRC-IRAP, SR&ED, and Alberta Innovates immediately reject pure curriculum/service operations.',
        expectedOutcome: 'Focused effort on open funding channels.',
      },
      {
        stepNumber: 2,
        stageName: 'Engage Platform Calgary & Calgary NRC-IRAP ITA Early',
        action: 'Join Platform Calgary programming and initiate early technical scope conversations with a local NRC-IRAP Industrial Technology Advisor.',
        whySequenceHere: 'ITA budget allocations follow federal fiscal cycles; early engagement prevents waiting outside open windows.',
        expectedOutcome: 'Aligned R&D roadmap eligible for IRAP + Alberta Innovates Venture Development Grant.',
      },
      {
        stepNumber: 3,
        stageName: 'Log Contemporaneous R&D Hours for SR&ED + AB IEG',
        action: 'Maintain sprint tickets, architectural test logs, and T4 Canadian developer payroll allocations throughout your corporate fiscal year.',
        whySequenceHere: 'Enables full capture of the expanded $6M federal CCPC expenditure ceiling (Dec 16, 2024+ tax years) and Alberta IEG on T2 filing.',
        expectedOutcome: 'Year-end refundable tax recovery funding next-cycle engineering.',
      },
    ],
    trapsTitle: 'Common Calgary Education & EdTech Funding Mistakes',
    disqualificationTraps: [
      {
        title: 'Claiming Curriculum Content Authoring Under SR&ED',
        explanation: 'Writing lesson plans, recording video courses, or styling a standard web storefront is commercial activity—CRA SR&ED strictly requires overcoming verifiable technological uncertainty in software/hardware engineering.',
      },
      {
        title: 'Using Outdated Micro-Voucher / Voucher Program Names',
        explanation: 'Alberta Innovates formally closed its Micro-Voucher and Voucher intakes on May 29, 2026; verify active Venture Development Grant intakes instead.',
      },
      {
        title: 'Violating Arm’s-Length Trainer Rules Under CAJG/CAPG',
        explanation: 'Training grants disallow courses delivered by an employer’s own subsidiaries or connected owners; third-party independence is mandatory.',
      },
      {
        title: 'Ignoring Non-Profit Requirement on Social-Sector Grants',
        explanation: 'Federal youth education grants and charitable foundations frequently restrict eligibility to incorporated registered charities/non-profits rather than private for-profit EdTech corps.',
      },
    ],
    checklistTitle: 'Calgary Education Sector Readiness Checklist',
    checklistIntro: 'Verify corporate standing and technical evidence before applying.',
    documentChecklist: [
      {
        document: 'Alberta Corporate Registry Proof & T4 Engineering Payroll Summary',
        whyReviewersCheckIt: 'Required by NRC-IRAP, Alberta Innovates, and CRA/Alberta IEG auditors.',
        whereToPrepare: 'Alberta Corporate Registry & corporate payroll ledger.',
      },
      {
        document: 'Contemporaneous Git / Sprint Technical Uncertainty Logs',
        whyReviewersCheckIt: 'Proves systematic technical investigation under SR&ED and IRAP criteria.',
        whereToPrepare: 'Engineering issue tracker and architecture notes.',
      },
      {
        document: 'Training Syllabus, Tuition Breakdown & Outcome Credentials (Academies)',
        whyReviewersCheckIt: 'Allows Calgary B2B employers to submit your courses cleanly under Alberta workforce training streams.',
        whereToPrepare: 'Academy registrar & corporate sales packet.',
      },
    ],
    localOfficesTitle: 'Verified Calgary Education & Innovation Ecosystem Partners',
    localOffices: [
      {
        name: 'Platform Calgary',
        districtNote: 'Calgary’s central startup & EdTech innovation incubator at East Village.',
        services: ['Founder acceleration', 'Investor introductions', 'Alberta Innovates navigation'],
        url: 'https://www.platformcalgary.com/',
      },
      {
        name: 'Alberta Innovates (Calgary Office)',
        districtNote: 'Provincial innovation funding agency administering Venture Development Grants.',
        services: ['Venture Development Grants up to $150K', 'Advisory coaching', 'R&D partnerships'],
        url: 'https://albertainnovates.ca/',
      },
      {
        name: 'Mitacs (Calgary / Southern Alberta Campus Network)',
        districtNote: 'Connects Calgary ventures with UCalgary, SAIT, and MRU research talent.',
        services: ['Co-funded graduate internships', 'Applied technical validation', 'Postdoc fellowships'],
        url: 'https://www.mitacs.ca/',
      },
    ],
    closingHeadline: 'Next Step: Align Your Technical IP or B2B Training Pipeline',
    closingVerdict:
      'Calgary education founders unlock sustainable capital by aligning software/simulation IP with NRC-IRAP, Alberta Innovates Venture Development Grants, Mitacs, and enhanced SR&ED/IEG tax credits—while licensed private training providers leverage Alberta employer training reimbursements as an enterprise enrollment engine.',
    faqs: [
      {
        question: 'Can a private tutoring center or trade academy in Calgary get an Alberta Innovates grant?',
        answer:
          'Generally no unless the company is engineering proprietary software, AI assessment tools, or hardware simulation IP. Alberta Innovates focuses on scalable technology R&D through its Venture Development Grant (up to $150,000), while standard training centers leverage client-side Alberta workforce training grants or Futurpreneur startup loans.',
      },
      {
        question: 'Did Alberta Innovates close the $10,000 Micro-Voucher and $100,000 Voucher grants?',
        answer:
          'Yes. Alberta Innovates closed those legacy continuous-intake voucher streams on May 29, 2026 and consolidated support into the Venture Development Grant (up to $150,000).',
      },
      {
        question: 'How do Calgary corporate training providers benefit from CAJG or CAPG?',
        answer:
          'While you do not apply directly for your own revenue, eligible Calgary corporate clients can obtain provincial reimbursement covering up to two-thirds of your third-party tuition fees if their application is approved before the course begins.',
      },
    ],
  },
};
