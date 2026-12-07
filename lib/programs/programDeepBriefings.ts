export interface ProgramDeepAgencyRow {
  program: string;
  administrator: string;
  typicalAward: string;
  mechanism: string;
  gatekeeper: string;
}

export interface ProgramDeepSection {
  heading: string;
  body: string;
  tacticalNotes: string[];
}

export interface ProgramDeepStackScenario {
  stage: string;
  stackFormula: string;
  whyItWorks: string;
}

export interface ProgramDeepFAQ {
  question: string;
  answer: string;
}

export interface ProgramDeepBriefingData {
  slug: string;
  title: string;
  authorVerdict: string;
  realityCheck: string;
  agencies: ProgramDeepAgencyRow[];
  sections: ProgramDeepSection[];
  stacking: ProgramDeepStackScenario[];
  disqualifiers: string[];
  faqs: ProgramDeepFAQ[];
}

const BRIEFINGS: Record<string, ProgramDeepBriefingData> = {
  'ca-clean-energy': {
    slug: 'ca-clean-energy',
    title: 'California Clean Energy & Decarbonization Funding Playbook (2026)',
    authorVerdict:
      'California runs the deepest state-level clean energy funding architecture in North America, but it is split cleanly across strict boundaries: early TRL hardware and grid startups target California Energy Commission (CEC) EPIC and CalSEED grants; commercial food/industrial plants pursue CEC FPIP decarbonization grants; and commercial fleets, microgrids, and charging sites pair CARB HVIP / CALeVIP vouchers with California IBank Climate Catalyst credit enhancements and federal Section 48E clean electricity tax credits.',
    realityCheck:
      'Do not treat "California clean energy grants" as one unified fund. Ratepayer-funded EPIC and CalSEED dollars are restricted primarily to deployment inside Investor-Owned Utility territories (PG&E, SCE, SDG&E), whereas Los Angeles (LADWP) and Sacramento (SMUD) operate separate municipal rebate pipelines.',
    agencies: [
      {
        program: 'CalSEED (California Sustainable Energy Entrepreneur Development)',
        administrator: 'New Energy Nexus / California Energy Commission (EPIC)',
        typicalAward: '$150,000 Concept Award + up to $450,000 Prototype Follow-On',
        mechanism: 'Non-dilutive early-stage grant (0% equity)',
        gatekeeper: 'Must address California IOU electric ratepayer benefit (TRL 2–5 clean energy innovation)'
      },
      {
        program: 'CEC EPIC Competitive Solicitations (GFOs)',
        administrator: 'California Energy Commission',
        typicalAward: '$1,000,000 – $5,000,000+ Pilot & Demonstration Awards',
        mechanism: 'Cost-share demonstration grant',
        gatekeeper: 'Host site letter in PG&E/SCE/SDG&E service territory + match readiness'
      },
      {
        program: 'Food Production Investment Program (FPIP)',
        administrator: 'California Energy Commission (Cap-and-Trade / GHG Reduction Fund)',
        typicalAward: '$250,000 – $5,000,000+ Industrial Equipment Decarbonization',
        mechanism: 'Non-repayable capital grant (typically requiring host match)',
        gatekeeper: 'Existing California food/beverage processor reducing documented facility GHG emissions'
      },
      {
        program: 'CARB HVIP & EnergIIZE Commercial Charging Vouchers',
        administrator: 'California Air Resources Board & CEC / CALSTART',
        typicalAward: 'Point-of-sale zero-emission truck, bus & depot charger vouchers',
        mechanism: 'Voucher subtracted directly off dealer / charger invoice',
        gatekeeper: 'Approved vehicle/charger catalog + disadvantaged community priority lanes'
      },
      {
        program: 'Climate Catalyst Revolving Loan Fund & IBank SBLGP',
        administrator: 'California IBank (Infrastructure & Economic Development Bank)',
        typicalAward: 'Guaranteed loans up to $20M (IBank guarantee up to 80% / $5M)',
        mechanism: 'Concessional project debt / state loan guarantee via partner lenders',
        gatekeeper: 'Working through participating CDFIs/banks; bankable off-take or lease cash flows'
      }
    ],
    sections: [
      {
        heading: '1. Early R&D & Pre-Commercial Grid Hardware: CEC CalSEED vs. Direct EPIC Solicitations',
        body:
          'Founders building battery chemistries, power electronics, building thermal storage, hydrogen components, or grid-edge software rarely win multi-million-dollar direct CEC EPIC Grant Funding Opportunities (GFOs) on their first submission because GFOs demand host utility sites, engineering stamped budgets, and 20%–50% match commitments. Instead, enter through CalSEED, which uses EPIC capital to award $150,000 Concept grants to TRL 2–4 clean energy startups through standardized cohort cycles—and advances top cohort performers into the Propel phase for up to $450,000 additional prototype capital. Once hardware reaches field-ready pilot status (TRL 6+), graduate directly into CEC EPIC GFOs or DOE ARPA-E / SBIR Phase II demonstrations.',
        tacticalNotes: [
          'Verify whether your host demonstration site connects to PG&E, SCE, or SDG&E electric meters before relying on EPIC funds.',
          'Quantify measurable ratepayer impact—peak demand kW shaved, distribution upgrade deferral, or reliability hours gained—rather than generic emissions slogans.',
          'Preserve at least 90 days ahead of CEC Empower Innovation consortium matches to lock in industrial host letters.'
        ]
      },
      {
        heading: '2. Industrial Decarbonization & Commercial Cold-Storage Retrofits: FPIP & Self-Generation Incentives',
        body:
          'Operating manufacturers, wineries, cold-storage depots, and Central Valley food processors do not qualify for early R&D tracks unless deploying novel technologies, yet they command California\'s largest equipment decarbonization pools. Under the CEC Food Production Investment Program (FPIP), Tier I and Tier II grants co-finance high-efficiency refrigeration, industrial heat pumps, solar thermal, microgrids, and boiler electrification inside active processing facilities in exchange for audited GHG reductions. Pair commercial solar-plus-storage installations with CPUC Self-Generation Incentive Program (SGIP) incentives—especially equity resilience tiers in high fire-threat districts—and federal Clean Electricity Investment Tax Credits.',
        tacticalNotes: [
          'Collect 12–24 months of utility interval data and historical natural gas therms before commissioning a FPIP engineering study.',
          'Verify California prevailing wage and Skilled and Trained Workforce rules early—public utility and CEC capital grants routinely trigger certified payroll overhead.'
        ]
      },
      {
        heading: '3. Commercial Fleets, Depot Chargers & IBank Debt Layering',
        body:
          'Logistics operators, agricultural fleets, and contractors electrifying box trucks, yard tractors, or transit vans in California should stack point-of-sale CARB Hybrid and Zero-Emission Truck and Bus Voucher Incentive Project (HVIP) vouchers before applying for financing. Waitlist and wave openings for HVIP—and CEC EnergIIZE Commercial Vehicles depot charging infrastructure lanes—often exhaust within hours of portal launch. Submit equipment purchase orders only through HVIP-approved dealers who file vouchers simultaneously. For the remaining capital balance on chargers, switchgear, or fleet deposits, structure bank or CDFI debt wrapped with California IBank\'s Small Business Loan Guarantee Program (covering up to 80% or $5M on loans up to $20M) or CalCAP SSBCI Collateral Support.',
        tacticalNotes: [
          'Match utility transformer capacity timelines upfront—PG&E and SCE service-extension lead times routinely exceed vehicle delivery windows.',
          'Verify air district co-funding (South Coast AQMD, Bay Area AQMD, San Joaquin Valley APCD) where local Carl Moyer grants stack atop state vouchers.'
        ]
      },
      {
        heading: '4. Navigating California CEQA, Prevailing Wage & Match Documentation',
        body:
          'Even after receiving a Notice of Proposed Award (NOPA) from the California Energy Commission, funds do not flow immediately. CEC agreement execution typically requires California Environmental Quality Act (CEQA) categorical exemption or mitigated negative declaration clearance for physical installations, active Secretary of State Good Standing, SAM.gov / state Fi$Cal payee registration, and binding match verification letters. Under California Labor Code Section 1720+, public funds exceeding statutory thresholds require registered Department of Industrial Relations (DIR) contractors paying prevailing wage rates—failing to price union/DIR labor into grant budgets is the #1 reason post-award projects go over budget.',
        tacticalNotes: [
          'Register on California Empower Innovation Network early to find municipal, tribal, or agricultural host partners.',
          'Price DIR prevailing-wage multipliers into electrical and civil construction line items inside your initial CEC application.'
        ]
      }
    ],
    stacking: [
      {
        stage: 'Seed Clean-Tech Startup (Pre-Revenue Hardware/Software)',
        stackFormula: 'CalSEED $150K Concept Grant + NSF SBIR Phase I ($305K) + Propel $450K Prototype',
        whyItWorks:
          'Pairs non-dilutive federal science funding with California ratepayer pilot money while preserving 100% cap-table ownership prior to Series A.'
      },
      {
        stage: 'Food Processor / Cold Chain Facility (Central Valley / Inland Empire)',
        stackFormula: 'CEC FPIP Decarbonization Grant + Federal Section 48E ITC + Utility Custom Efficiency Rebates',
        whyItWorks:
          'Cuts upfront chiller/heat-pump capital outlay while monetizing accelerated MACRS depreciation and federal clean energy tax credits.'
      },
      {
        stage: 'Commercial Fleet / Charging Depot Rollout',
        stackFormula: 'CARB HVIP Truck Voucher + CEC EnergIIZE Charger Grant + IBank SBLGP (80% Guarantee on Debt)',
        whyItWorks:
          'Drives down truck and transformer cost first through point-of-sale vouchers, then makes remaining debt bankable via state guarantee.'
      }
    ],
    disqualifiers: [
      'Purchasing commercial EV trucks, chargers, or process chillers prior to official voucher reservation or grant agreement execution.',
      'Assuming ratepayer EPIC funds automatically cover sites inside municipal utility islands like LADWP or SMUD without separate partner approvals.',
      'Ignoring California DIR prevailing-wage labor compliance inside construction or equipment installation quotes.',
      'Proposing non-verified private investor Letters of Intent as guaranteed cost-share match without liquidity statements.'
    ],
    faqs: [
      {
        question: 'Can startups in Los Angeles or Sacramento still apply for California Energy Commission grants?',
        answer:
          'Many statewide Climate Commitment / Greenhouse Gas Reduction Fund grants (such as FPIP or certain Zero-Emission Freight programs) serve LADWP and SMUD territories, while utility-ratepayer EPIC solicitations focus heavily on PG&E, SCE, and SDG&E electric ratepayers. Always check the solicitation Territory Eligibility section before writing.'
      },
      {
        question: 'How big is the CalSEED grant and when does it open?',
        answer:
          'CalSEED awards $150,000 at the Concept Award stage in annual competitive cohorts, with top Concept graduates competing for up to $450,000 in Prototype Awards—all structured as non-dilutive grants through New Energy Nexus on behalf of the CEC.'
      },
      {
        question: 'Does California Energy Commission funding take equity or royalties?',
        answer:
          'No. CEC EPIC, CalSEED, and FPIP grants are non-dilutive—there is no equity warrant—though EPIC grants carry standard intellectual property licensing terms for state public-interest deployment if recipients abandon commercialization.'
      }
    ]
  },
  'wa-clean-energy': {
    slug: 'wa-clean-energy',
    title: 'Washington Clean Energy Fund, Grid Modernization & Climate Commitment Playbook',
    authorVerdict:
      'Washington clean energy funding rewards aligned utility partnerships and federal match readiness far more than isolated company applications. Administered by the Washington State Department of Commerce, the Clean Energy Fund (CEF) concentrates major grants in Grid Modernization, Clean Energy Research, Development & Demonstration (RD&D), and Electrification of Transportation Systems—increasingly supercharged by Washington\'s Climate Commitment Act (CCA) auction revenues and utility custom C&I efficiency rebates.',
    realityCheck:
      'Do not wait for an open direct-to-startup operating grant in Washington. Outside specialized RD&D federal-match windows, the Department of Commerce routes most large Clean Energy Fund Grid Modernization dollars through electric utilities, federally recognized tribes, port districts, and municipal partners who team with private technology vendors.',
    agencies: [
      {
        program: 'WA Commerce Clean Energy Fund (CEF) — Grid Modernization',
        administrator: 'Washington State Department of Commerce',
        typicalAward: 'Competitive Multi-Million Dollar Matching Grants (25%–50%+ Match)',
        mechanism: 'Matching capital grant (utilities, tribes & local entities lead; private tech vendors sub-award)',
        gatekeeper: 'Must include utility/tribal/public lead integrating renewables, BESS, or microgrids'
      },
      {
        program: 'CEF Clean Energy RD&D (Federal Match Stream)',
        administrator: 'WA Department of Commerce (Clean Energy Fund)',
        typicalAward: 'Non-federal state cost-share matching DOE / ARPA-E / federal clean energy awards',
        mechanism: 'Matching R&D grant paired to federal prime solicitation',
        gatekeeper: 'Washington research organization or business holding/applying for qualifying federal grant'
      },
      {
        program: 'Climate Commitment Act (CCA) Clean Fleets, Maritime & Building Grants',
        administrator: 'WA Department of Commerce / WSDOT / Ecology',
        typicalAward: 'Zero-emission truck, maritime port, heat pump & EV charging grants',
        mechanism: 'Cap-and-invest auction revenue competitive grants & rebates',
        gatekeeper: 'Must meet WA Buy Clean / equity overburdened-community benefit metrics'
      },
      {
        program: 'WA Electric & Gas Utility Custom Industrial Rebates',
        administrator: 'Puget Sound Energy (PSE), Seattle City Light, Snohomish PUD, Avista',
        typicalAward: 'Per-kWh / therm custom commercial incentives (often covering 30%–70% incremental capex)',
        mechanism: 'Pre-approved utility engineering incentive paid post-commissioning',
        gatekeeper: 'Mandatory utility pre-approval before equipment order + post-install M&V'
      }
    ],
    sections: [
      {
        heading: '1. How to Actually Win Washington Clean Energy Fund (CEF) Dollars as a Private Company',
        body:
          'Founded in 2013 and sustained across successive biennial capital budgets, the Washington Department of Commerce Clean Energy Fund is the backbone of Pacific Northwest grid innovation. A critical operational nuance separates winners from rejected private startups: CEF Grid Modernization RFPs generally name Washington electric utilities (PUDs, municipal utilities, investor-owned utilities), federally recognized tribes, or public transit agencies as eligible prime applicants—NOT standalone startups. Private battery, inverter, software-orchestration, and microgrid vendors win CEF revenue by co-designing a project inside a local PUD or tribal microgrid consortium months before RFP release.',
        tacticalNotes: [
          'Build co-development MOUs early with regional PUDs (Snohomish PUD, Chelan, Clark, Tacoma Power) or Seattle City Light / PSE.',
          'Quantify measurable resilience for rural feeders, hospitals, wildfire microgrids, or overburdened communities under Washington HEAL Act priorities.',
          'Prepare non-state cash or in-kind matching commitments cleanly—federal DOE GRIP or IRA grants frequently align tightly with state CEF rounds.'
        ]
      },
      {
        heading: '2. Stacking State Clean Energy RD&D With Federal DOE & ARPA-E Solicitations',
        body:
          'When Washington clean-tech spinouts or clean-hydrogen, fusion, grid-battery, and sustainable aviation fuel (SAF) labs apply to U.S. Department of Energy (DOE) FOAs—which frequently mandate a 20% to 50% non-federal cost share—Washington Commerce\'s Clean Energy Fund Research, Development & Demonstration (RD&D) stream is specifically structured to supply state matching capital. Pair university/national-lab testbeds at Pacific Northwest National Laboratory (PNNL in Richland) or the University of Washington Clean Energy Institute to validate TRL milestones before locking commercial scale-up.',
        tacticalNotes: [
          'Check Department of Commerce CEF RD&D federal-match notice deadlines early; Commerce issues intent-to-match letters ahead of DOE full proposals.',
          'Keep federal cost-share accounting separated cleanly—never count federal SBIR cash toward non-federal state or DOE matching floors.'
        ]
      },
      {
        heading: '3. Immediate Cash Flow for Operating Companies: CCA Building & Fleet Grants + Utility Custom Incentives',
        body:
          'Because Washington operates strict building performance benchmarks under the Clean Buildings Performance Standard (tiers phased through 2026–2028 for commercial buildings over 20,000–50,000 sq ft) alongside Clean Fuel Standard credits, commercial facility owners, cold storage operators, and regional fleets have near-term rebates outside competitive Commerce RFPs. Puget Sound Energy, Seattle City Light, Snohomish PUD, and Avista pay substantial Custom Grant incentives for industrial heat-pump conversions, variable frequency drives, compressed-air leak remediation, and refrigeration retrofits—plus Climate Commitment Act funding opens targeted Clean Energy Community Decarbonization and Zero-Emission Medium/Heavy Duty Fleet rounds.',
        tacticalNotes: [
          'Never buy HVAC chillers, LED fixtures, or process motors before your utility account engineer approves your custom incentive offer.',
          'Combine Clean Buildings Early Adopter Incentives ($0.85/sq ft or Tier 2 incentives where eligible) with federal 179D energy-efficient commercial building deductions.'
        ]
      },
      {
        heading: '4. Washington Prevailing Wage, L&I Affidavits & Overburdened Community Scoring',
        body:
          'Any state-funded construction, electrical installation, or grid hardware integration in Washington triggers mandatory Washington State Department of Labor & Industries (L&I) prevailing wage rules. Prime grantees and subcontractors must file Intents to Pay Prevailing Wages before site mobilization and Affidavits of Wages Paid before invoice retention clears. Additionally, Washington Clean Energy Fund and CCA awards place significant scoring weight on benefit delivery to Highly Impacted Communities and Vulnerable Populations identified on the Department of Health Environmental Health Disparities (EHD) Map.',
        tacticalNotes: [
          'Check your host project census tract score on the WA Environmental Health Disparities (EHD) Map before locking site selection.',
          'Audit subcontractor L&I UBI numbers and active contractor registration before listing them inside Commerce budgets.'
        ]
      }
    ],
    stacking: [
      {
        stage: 'Clean Energy / Battery / Grid Startup (Pre-Commercial)',
        stackFormula: 'Federal DOE / ARPA-E Grant + WA Commerce CEF RD&D State Match + PNNL / UW Clean Energy Testbeds',
        whyItWorks:
          'Solves DOE\'s heavy 20%–50% non-federal cost-share hurdle using state CEF dollars while testing cells or inverters inside national lab equipment.'
      },
      {
        stage: 'Microgrid & Resilience Deployment (Commercial Hardware Vendor)',
        stackFormula: 'PUD or Tribal Prime Applicant + WA CEF Grid Modernization Grant + Federal Section 48E Direct Pay (Tribal/Muni)',
        whyItWorks:
          'Public/tribal prime entities pair CEF capital with federal Elective Pay (Section 6417) tax credit monetization, dramatically expanding vendor hardware budgets.'
      },
      {
        stage: 'Commercial Facility / Maritime / Fleet Operator',
        stackFormula: 'Utility Custom C&I Rebate (PSE/Seattle City Light) + WA Clean Buildings Incentive + CCA Zero-Emission Fleet Grant',
        whyItWorks:
          'Stacks immediate per-kWh utility cash rebates alongside Cap-and-Invest state fleet awards and Clean Buildings compliance credits.'
      }
    ],
    disqualifiers: [
      'Applying directly as a standalone for-profit company for Grid Modernization grants restricted to public utilities, tribes, or local governments.',
      'Ordering HVAC, lighting, or industrial efficiency equipment prior to signed utility custom-engineering pre-approval.',
      'Omitting WA L&I prevailing wage compliance from electrical or civil subcontracts on Commerce-funded grants.',
      'Failing to verify Washington Clean Buildings Performance Standard deadlines alongside local emissions targets.'
    ],
    faqs: [
      {
        question: 'Can a private startup apply directly to Washington\'s Clean Energy Fund Grid Modernization grants?',
        answer:
          'Usually only as a technical partner or sub-recipient. Under Clean Energy Fund Grid Modernization guidelines, primary eligibility typically sits with retail electric utilities, federally recognized tribes, and local government entities—meaning technology startups partner closely with a utility or tribal host.'
      },
      {
        question: 'How does Washington\'s Climate Commitment Act affect 2026 clean energy funding?',
        answer:
          'Carbon auction proceeds under the Climate Commitment Act fund expanded grant rounds across Commerce, WSDOT, and Ecology for maritime electrification, industrial heat pumps, transit/freight zero-emission fleets, community EV charging, and Clean Buildings compliance upgrades.'
      },
      {
        question: 'Do Puget Sound Energy and Seattle City Light rebates count against Commerce grants?',
        answer:
          'You can generally layer utility efficiency incentives with state and federal programs as long as total combined grant reimbursements do not exceed 100% of eligible capital cost and rules of each funding source permit co-funding—always disclose stacked utility rebates inside state grant budgets.'
      }
    ]
  },
  'wa-tech-innovation': {
    slug: 'wa-tech-innovation',
    title: 'Washington Tech, Biotech & Deep-Tech Innovation Funding Guide (2026)',
    authorVerdict:
      'Because Washington has no broad general statewide R&D tax credit (and levies no personal state income tax), winning non-dilutive innovation capital in Seattle, Bellevue, Spokane, or the Tri-Cities depends on mastering three state-anchored pillars: matching biomedical/life-science commercialization via the Andy Hill CARE Fund and Washington Research Foundation (WRF), rapid-response economic incentives under the Governor\'s Strategic Reserve Fund, and federal SBIR/STTR partnerships built around UW, WSU, Fred Hutch, and Pacific Northwest National Laboratory (PNNL).',
    realityCheck:
      'Unlike Ontario, Quebec, or California, Washington does not operate a continuous refundable R&D tax credit rebate check for generic software startups. Do not budget for an expired statewide B&O R&D tax credit that sunset years ago—focus instead on sector-specific aerospace/clean-tech sales tax deferrals, federal Section 174 R&D rules, WA SSBCI credit/venture capital, WRF grants, and Andy Hill CARE matching pools.',
    agencies: [
      {
        program: 'Andy Hill Cancer Research Endowment (CARE Fund)',
        administrator: 'Andy Hill CARE Fund Board (State of Washington)',
        typicalAward: 'Multi-hundred-thousand to $1M+ Matching Grants (1:1 Non-State Match Model)',
        mechanism: 'Public-private matching grant for oncology R&D & clinical innovation',
        gatekeeper: 'Cancer research/biotech collaboration in WA with verified non-state private/institutional matching dollars'
      },
      {
        program: 'Washington Research Foundation (WRF) Commercialization Grants',
        administrator: 'Washington Research Foundation (Seattle)',
        typicalAward: '$50,000 – $250,000+ Technology Commercialization Phases + Equity Follow-On',
        mechanism: 'Non-dilutive milestone grant via WA research institutions + venture equity option',
        gatekeeper: 'Deep-tech/life-science/engineering IP originating inside eligible WA research organizations (UW, WSU, Fred Hutch, PNNL, etc.)'
      },
      {
        program: 'Economic Development Strategic Reserve Fund',
        administrator: 'Washington Governor\'s Office & Department of Commerce',
        typicalAward: 'Tailored Rapid-Response Grants (Typically tied to facility/job commitments)',
        mechanism: 'Targeted incentive to close competitive expansion, retention, or infrastructure deals',
        gatekeeper: 'High-impact employer recruitment/retention or urgent local infrastructure tied to multi-state site selection'
      },
      {
        program: 'Washington SSBCI Credit & Venture Capital Programs',
        administrator: 'WA Department of Commerce (Treasury SSBCI Partner Funds & Lenders)',
        typicalAward: 'Collateral support / loan participations & venture co-investments',
        mechanism: 'Credit enhancement via partner CDFIs/banks & regional seed/early-stage fund managers',
        gatekeeper: 'Delivered exclusively through Commerce-approved SSBCI partner lenders and participating fund managers'
      },
      {
        program: 'Pacific Northwest National Lab (PNNL) & Maritime Blue / Aero Innovation',
        administrator: 'DOE PNNL (Richland) / Washington Maritime Blue / Aerospace Clusters',
        typicalAward: 'SBIR/STTR co-R&D + Voucher / Accelerator Pilot Access',
        mechanism: 'Federal SBIR/STTR funding paired with national-lab or maritime testbed collaboration',
        gatekeeper: 'Aligned sub-award / CRADA or STTR cooperative agreement with research institution'
      }
    ],
    sections: [
      {
        heading: '1. The Washington Deep-Tech Playbook: Leveraging WRF, UW CoMotion, WSU & PNNL',
        body:
          'Washington consistently punches above its weight in biotechnology, cloud infrastructure, space/aerospace composites, and quantum/photonics largely because intellectual property concentrates across four world-class research anchors: University of Washington (CoMotion), Washington State University (Pullman/Spokane), Fred Hutchinson Cancer Center, and Pacific Northwest National Laboratory (Richland). For early translational milestones—turning bench assays, novel alloys, or AI diagnostics into investable IP prior to seed equity—the Washington Research Foundation (WRF) awards Phase 1 and Phase 2 Technology Commercialization Grants directly to de-risk technical milestones before spinning out (where WRF Venture Capital also invests selectively).',
        tacticalNotes: [
          'If spinning technology out of UW, WSU, Fred Hutch, or Seattle Children\'s, ask your tech-transfer licensing officer about WRF Technology Commercialization eligibility before forming outside licensing terms.',
          'Consider STTR (rather than pure SBIR) whenever university PIs keep >49% academic appointments during Phase I feasibility validation.'
        ]
      },
      {
        heading: '2. Life Sciences & Oncology Translation: Mastering the Andy Hill CARE Fund Match Model',
        body:
          'Established in 2015, the Andy Hill Cancer Research Endowment (CARE Fund) channels state tobacco-tax appropriations into high-impact cancer research, diagnostics, screening technologies, and therapeutic translation across Washington—but enforces a strict statutory matching architecture. Applicants cannot request standalone state checks; CARE awards operate on a matching model requiring verified non-state private, philanthropic, or institutional funds. Biotech startups running translational studies or biomarker validation in partnership with Fred Hutch, UW Medicine, or WSU leverage CARE cycles (such as Breakthrough or Population Health tracks) to double runway without selling founder equity.',
        tacticalNotes: [
          'Line up documented non-state matching pledges (philanthropic foundation grants, corporate partner R&D funding, or eligible venture commitments) prior to CARE letter-of-intent deadlines.',
          'Build clear clinical, screening, or health-equity deliverables rooted within Washington clinical sites.'
        ]
      },
      {
        heading: '3. How the Governor\'s Strategic Reserve Fund & Washington SSBCI Actually Work',
        body:
          'Two Washington Commerce programs are routinely misunderstood in online searches. First, the Economic Development Strategic Reserve Fund is not a general public application portal for pre-revenue apps—it is the Governor and Department of Commerce\'s rapid-response closing fund used through local Economic Development Councils (ADOs such as Greater Seattle Partners, Economic Alliance Snohomish County, Greater Spokane Inc.) when an aerospace, manufacturing, or clean-tech expansion requires infrastructure or competitive site-selection incentives. Second, federal Treasury State Small Business Credit Initiative (SSBCI) capital in Washington is deployed decentralized through Commerce-selected CDFI lenders (for collateral support/loan guarantees when equipment or cleanroom capex lacks bankable assets) and approved regional venture fund managers investing equity alongside private lead investors.',
        tacticalNotes: [
          'Contact your county Associate Development Organization (ADO) before breaking ground on new Puget Sound, Spokane, or Tri-Cities R&D/manufacturing facilities—retroactive expansion commitments lose Strategic Reserve leverage.',
          'For lab equipment or CNC build-outs, ask partner CDFIs (such as Craft3 or Business Impact NW) about Washington SSBCI collateral support enhancements.'
        ]
      },
      {
        heading: '4. Tax Reality & B&O Structuring for Growing Washington Tech Firms',
        body:
          'CFOs relocating or scaling in Bellevue, Redmond, or Tacoma need clear tax hygiene: Washington levies Business & Occupation (B&O) tax on gross receipts rather than net corporate income, which penalizes thin-margin growth unless exemptions apply. Because Washington\'s legacy broad R&D B&O tax credit expired prior to the current decade, non-dilutive tax strategy relies on targeted statutory regimes—most notably Aerospace Manufacturing & R&D B&O tax rate reductions, Rural County / Clean Technology & Renewable Energy manufacturing sales/use tax deferrals, and High-Unemployment County Job Tax Credits alongside federal Section 174 capitalization adjustments and federal R&D credits.',
        tacticalNotes: [
          'Track Washington Department of Revenue (DOR) sales-and-use tax deferrals on eligible clean-tech manufacturing and aerospace R&D equipment prior to purchasing.',
          'Remember B&O taxes gross revenue even during net operating loss years—account for B&O liabilities cleanly inside cash-burn forecasts.'
        ]
      }
    ],
    stacking: [
      {
        stage: 'University / National Lab Deep-Tech Spinout (TRL 2–4)',
        stackFormula: 'WRF Commercialization Grant + NSF Project Pitch / STTR Phase I ($305K) + WA Maritime Blue / Aerospace Cluster Pilot',
        whyItWorks:
          'Funds laboratory proof-of-concept inside UW/WSU/PNNL facilities first, then transfers IP cleanly into a founder-controlled Delaware or Washington C-Corp.'
      },
      {
        stage: 'Biotech & Oncology Translational Company',
        stackFormula: 'NIH SBIR Phase I/II + Andy Hill CARE Matching Grant + Private Foundation Match',
        whyItWorks:
          'Pairs non-dilutive NIH peer-reviewed grant funding with CARE Fund 1:1 matching capital backed by private or institutional pledges.'
      },
      {
        stage: 'Scaling Hardware, Clean-Tech or Aerospace Manufacturer',
        stackFormula: 'WA SSBCI CDFI Equipment Debt + Local ADO / Governor Strategic Reserve Infrastructure + Clean-Tech Sales Tax Deferral',
        whyItWorks:
          'Supports physical lab/cleanroom commissioning in Snohomish, Pierce, Spokane, or Benton Counties without giving away excess equity.'
      }
    ],
    disqualifiers: [
      'Budgeting around Washington\'s expired general B&O R&D tax credit, which sunset years ago—verify current sector-specific DOR deferrals instead.',
      'Signing real-estate leases or public expansion announcements before engaging your county Associate Development Organization (ADO) on Strategic Reserve eligibility.',
      'Applying to the Andy Hill CARE Fund without documented non-state matching funds in place.',
      'Skipping SAM.gov UEI and Research.gov / eRA Commons prerequisites prior to SBIR/STTR deadlines.'
    ],
    faqs: [
      {
        question: 'Does Washington State still offer a general R&D B&O tax credit for software companies?',
        answer:
          'No. Washington\'s broad legacy High-Technology R&D B&O tax credit expired on January 1, 2015. Today, tax incentives concentrate on sector-specific statutory programs (such as Aerospace R&D/manufacturing rates, clean-energy manufacturing deferrals, and distressed-area credits) alongside federal R&D credits and non-dilutive SBIR/STTR grants.'
      },
      {
        question: 'Who is eligible to apply directly to Washington\'s Economic Development Strategic Reserve Fund?',
        answer:
          'The Strategic Reserve Fund works through the Governor\'s Office, the Department of Commerce, and local county Associate Development Organizations (ADOs) to support high-impact business retention, recruitment, or critical infrastructure—rather than routine startup operating applications.'
      },
      {
        question: 'How does Washington distribute its federal SSBCI innovation and small business funds?',
        answer:
          'The Department of Commerce deploys Washington SSBCI funding through certified participating CDFIs/lenders (for loan guarantees and collateral support) and selected regional venture fund managers co-investing in qualifying early-stage startups.'
      }
    ]
  }
};

export function getProgramDeepBriefing(slug: string): ProgramDeepBriefingData | null {
  return BRIEFINGS[slug] ?? null;
}
