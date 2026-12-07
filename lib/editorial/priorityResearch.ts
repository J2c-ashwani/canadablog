export type ProgramStatus =
  | 'Open or rolling'
  | 'Multiple active programs'
  | 'Opportunity-specific'
  | 'Research required before applying';

export interface OfficialSource {
  name: string;
  url: string;
  description: string;
}

export interface PriorityResearchProfile {
  route: string;
  seoTitle: string;
  seoDescription: string;
  expectedIntent: 'high' | 'medium' | 'low';
  reviewedBy: string;
  reviewerRole: string;
  lastVerified: string;
  programStatus: ProgramStatus;
  statusSummary: string;
  decisionSummary: string;
  shortAnswerQuestion: string;
  shortAnswer: string;
  verificationNotes: string[];
  officialSources: OfficialSource[];
  cta: {
    eyebrow: string;
    title: string;
    description: string;
    buttonText: string;
    href: string;
    supportingPoints: string[];
  };
  faq?: { question: string; answer: string }[];
  relatedPath?: {
    currentPathTitle: string;
    nextStepTitle: string;
    nextStepLink: string;
    nextStepDescription: string;
    stepType: 'Comparison' | 'Program Guide' | 'Province Guide' | 'Funding Report';
  };
  interactiveTool?: 'trl' | 'stacking' | 'checklist';
}

const REVIEWED_BY = 'Ashwani K.';
const REVIEWER_ROLE = 'FSI Digital Funding Research';
const LAST_VERIFIED = '2026-06-06';

const profiles: Record<string, PriorityResearchProfile> = {
  '/usa/new-york': {
    route: '/usa/new-york',
    seoTitle: 'New York Business Grants & Incentives: Get 10 Years Tax-Free',
    seoDescription: 'Research New York business grants, startup funding, and tax credits in 2026. Learn how to qualify for up to $250K matching funds and 10-year tax exemptions.',
    expectedIntent: 'medium',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-11',
    programStatus: 'Multiple active programs',
    statusSummary: 'New York operates a portfolio of financing, innovation, export, and technical-assistance programs. Availability and intake rules differ by program.',
    decisionSummary: 'Start with the project you need to fund, then match it to the correct state, federal, or local route. Do not assume every incentive is a cash grant.',
    shortAnswerQuestion: 'Which New York business funding programs should a company evaluate first?',
    shortAnswer: 'New York businesses should begin with Empire State Development’s Small Business Hub, then evaluate financing, innovation, export, and technical-assistance programs based on the project, company stage, location, and eligible costs. Many options are loans, equity investments, tax incentives, or advisory support rather than unrestricted grants.',
    verificationNotes: [
      'Empire State Development is the controlling source for state program availability and eligibility.',
      'The right route depends on whether the project involves expansion, innovation, exporting, working capital, or technical assistance.',
      'Applicants should confirm the current intake status before committing project costs.',
    ],
    officialSources: [
      {
        name: 'Empire State Development Small Business Hub',
        url: 'https://www.esd.ny.gov/doing-business-ny/small-business-hub',
        description: 'Official directory of New York small-business programs and support.',
      },
      {
        name: 'Empire State Development Innovation & Technology',
        url: 'https://esd.ny.gov/innovation-technology',
        description: 'Official overview of New York innovation and technology initiatives.',
      },
      {
        name: 'Global NY STEP',
        url: 'https://esd.ny.gov/global-ny-state-trade-expansion-program-step',
        description: 'Official information for New York export-assistance opportunities.',
      },
    ],
    cta: {
      eyebrow: 'New York funding strategy',
      title: 'Find and Stack New York Business Grants',
      description: 'Find out which state-backed grants, loans, and tax credits your business qualifies for in under 60 seconds.',
      buttonText: 'Start Free Eligibility Assessment',
      href: '/portfolio?focus=new-york',
      supportingPoints: ['Project-to-program fit', 'Eligible-cost review', 'Priority application sequence'],
    },
    faq: [
      {
        question: "What is Empire State Development (ESD)?",
        answer: "Empire State Development is New York's chief economic development agency, administering state-backed business funding, loans, and tax credits."
      },
      {
        question: "Who qualifies for New York business grants?",
        answer: "Qualifications vary, but typically require a registered New York business entity, local physical presence, and alignment with target industries like tech, manufacturing, or agriculture."
      },
      {
        question: "What is the Global NY STEP program?",
        answer: "The State Trade Expansion Program (STEP) helps New York small businesses enter or expand in international markets with export grants of up to $10,000."
      }
    ]
  },
  '/usa/california': {
    route: '/usa/california',
    seoTitle: '$10K–$3M California Small Business Grants (2026 Guide) — 14 Programs Open',
    seoDescription: 'Access California business grants: CalCompetes ($3M+), CalSEED ($150K–$450K clean tech), Dream Fund, and ETP training subsidies. Check eligibility in 2 min.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-09-27',
    programStatus: 'Multiple active programs',
    statusSummary: 'California support spans incentives, tax credits, technical assistance, capital access, and targeted grant programs. Intake schedules vary.',
    decisionSummary: 'California companies should match the project to the correct incentive or assistance channel and verify the current application window before planning around an award.',
    shortAnswerQuestion: 'What small business grants are available in California for 2026?',
    shortAnswer: 'California small businesses can access up to $3,000,000+ through the California Competes Tax Credit (CCTC), $150,000 to $450,000 via CalSEED for clean energy technology, up to $500,000 in Employment Training Panel (ETP) wage reimbursements, and local microgrants from CalOSBA. Tech companies also qualify for federal SBIR matching.',
    verificationNotes: [
      'GO-Biz and CalOSBA are the primary state sources for business resources and incentives.',
      'Many California programs are competitive, targeted, or delivered through partner organizations.',
      'Program budgets, deadlines, and eligible activities should be checked at the official source.',
    ],
    officialSources: [
      {
        name: 'California Small Business, Innovation & Entrepreneurship',
        url: 'https://business.ca.gov/resources/small-business-innovation-and-entrepreneurship/',
        description: 'Official CalOSBA resources for small businesses and innovative startups.',
      },
      {
        name: 'California Business Incentives',
        url: 'https://business.ca.gov/advantages/incentives/',
        description: 'Official GO-Biz overview of California business incentives.',
      },
      {
        name: 'California Competes Tax Credit',
        url: 'https://business.ca.gov/california-competes-tax-credit/',
        description: 'Official information for the California Competes incentive.',
      },
    ],
    cta: {
      eyebrow: 'California stacking strategy',
      title: 'Analyze Your California Stacking Match',
      description: 'Find out which municipal utility rebates and state tax credits your project qualifies for under GO-Biz guidelines.',
      buttonText: 'Start California Stacking Matrix Check',
      href: '/portfolio?focus=california',
      supportingPoints: ['CCTC salary requirements check', 'Municipal utility credit compatibility', 'GO-Biz compliance rules'],
    },
    relatedPath: {
      currentPathTitle: "California Guide",
      nextStepTitle: "U.S. Technology Startup Funding Guide",
      nextStepLink: "/usa/technology-startup-grants",
      nextStepDescription: "Compare all federal SBIR/STTR agencies and state matching parameters.",
      stepType: "Comparison"
    },
    faq: [
      {
        question: "What is California Go-Biz?",
        answer: "The Governor's Office of Business and Economic Development (GO-Biz) is California's leader for job growth, tax incentives, and business resources."
      },
      {
        question: "How much funding can a California business get?",
        answer: "Funding ranges from $10,000 for local microgrants and Dream Fund to $3,000,000+ for high-impact tax credits like the California Competes Tax Credit."
      },
      {
        question: "Are California business grants non-repayable?",
        answer: "Yes, state-backed grants are typically non-repayable, while state-backed loans must be repaid according to program terms."
      }
    ]
  },
  '/blog/quebec-small-business-grants-guide': {
    route: '/blog/quebec-small-business-grants-guide',
    seoTitle: 'Quebec Small Business Grants 2026: Programs & Eligibility',
    seoDescription: 'Find Quebec small-business grants, tax credits, and financing. Compare eligibility, program types, and application steps using official sources.',
    expectedIntent: 'medium',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: LAST_VERIFIED,
    programStatus: 'Multiple active programs',
    statusSummary: 'Quebec businesses can evaluate federal regional-development programs, provincial tax measures, and financing routes. Eligibility and intake status are program-specific.',
    decisionSummary: 'The strongest Quebec funding plan often combines the right financing or contribution program with applicable tax measures instead of relying on a single grant.',
    shortAnswerQuestion: 'What grants and funding are available to Quebec small businesses in 2026?',
    shortAnswer: 'Quebec small businesses can evaluate federal regional-development contributions, provincial tax credits, and financing from provincial or regional partners. The right route depends on project location, eligible costs, innovation, and economic impact. Confirm whether support is repayable and whether approval is required before spending.',
    verificationNotes: [
      'Canada Economic Development for Quebec Regions lists current federal regional programs and intake status.',
      'Quebec tax credits have detailed activity, entity, and documentation rules.',
      'Some financial assistance is repayable; the official program terms control.',
    ],
    officialSources: [
      {
        name: 'Canada Economic Development for Quebec Regions',
        url: 'https://www.canada.ca/ced',
        description: 'Official directory of CED financing and services for Quebec.',
      },
      {
        name: 'Quebec Economic Development Program',
        url: 'https://www.canada.ca/en/economic-development-quebec-regions/financing-services/qedp.html',
        description: 'Official QEDP status, objectives, and eligibility direction.',
      },
      {
        name: 'Gouvernement du Québec Business Taxation',
        url: 'https://www.quebec.ca/en/businesses-and-self-employed-workers/manage-finances/business-taxation',
        description: 'Official directory of Quebec business tax measures and credits.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve Quebec funding match',
      title: 'See which Quebec funding routes fit your business',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=quebec-small-business-grants-guide&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
    faq: [
      {
        question: "What is the main government funding agency in Quebec?",
        answer: "Canada Economic Development for Quebec Regions (CED) administers federal funding, while Investissement Québec manages provincial loans and incentives."
      },
      {
        question: "Are Quebec business tax credits stackable?",
        answer: "Yes, Quebec businesses can stack provincial tax measures (like scientific research credits) with federal programs like SR&ED."
      },
      {
        question: "Do Quebec business grants require match funding?",
        answer: "Most Quebec grants cover 50% to 75% of eligible project costs, meaning the business must fund the remaining portion."
      }
    ]
  },
  '/blog/nih-sbir-biotech-grants': {
    route: '/blog/nih-sbir-biotech-grants',
    seoTitle: 'NIH SBIR Biotech Grants (Up to $2M) — Fast-Track Application Guide [2026]',
    seoDescription: 'Get up to $2M non-dilutive biotech funding via NIH SBIR Phase I & II. Check eligibility, clinical validation pathways, and application deadlines in 2 minutes.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: LAST_VERIFIED,
    programStatus: 'Opportunity-specific',
    statusSummary: 'NIH advertises SBIR/STTR support through notices of funding opportunities. Standard due dates exist (Sept 5, Jan 5, Apr 5), but the active notice and participating institute control.',
    decisionSummary: 'A credible NIH application starts with company eligibility, institute fit, a defensible research plan, and a commercialization path—not an assumed award amount.',
    shortAnswerQuestion: 'How Much Funding Can a Biotech Startup Receive from NIH SBIR in 2026?',
    shortAnswer: 'Under NIH SEED general budget guidelines, Phase I awards are generally up to $323,090 for feasibility studies, and Phase II awards are up to $2,153,927 for full R&D, though individual NIH Institutes may set specific limits or grant waiver allowances. Standard application dates are September 5, January 5, and April 5. Qualifying businesses must be for-profit U.S. small businesses with fewer than 500 employees.',
    verificationNotes: [
      'NIH SEED standard application dates are September 5, January 5, and April 5, with weekend and holiday adjustments.',
      'General budget guidelines are $323,090 for Phase I and $2,153,927 for Phase II, with Institute-specific waiver topics.',
      'The active NIH notice of funding opportunity and participating institute are the controlling sources for dates, budget, and scope.',
    ],
    officialSources: [
      {
        name: 'NIH SBIR/STTR Funding Opportunities',
        url: 'https://seed.nih.gov/small-business-funding/find-funding/sbir-sttr-funding-opportunities',
        description: 'Official NIH notices, due-date guidance, and opportunity information.',
      },
      {
        name: 'NIH SBIR/STTR Eligibility Criteria',
        url: 'https://seed.nih.gov/small-business-funding/getting-started/eligibility-criteria',
        description: 'Official NIH small-business eligibility guidance.',
      },
      {
        name: 'Understanding NIH SBIR and STTR',
        url: 'https://seed.nih.gov/small-business-funding/how-we-can-help-you/understanding-sbir-sttr',
        description: 'Official explanation of the NIH programs and phases.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve NIH funding match',
      title: 'See which NIH and health-funding routes fit your R&D',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=nih-sbir-biotech-grants&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
    faq: [
      {
        question: "What is NIH SBIR?",
        answer: "The NIH Small Business Innovation Research (SBIR) program is a highly competitive, federal grant program that encourages domestic small businesses to engage in health-related Research and Development (R&D) with the potential for commercialization."
      },
      {
        question: "Who qualifies for NIH SBIR?",
        answer: "To qualify, the applicant must be a for-profit U.S. small business (fewer than 500 employees), with work performed entirely in the United States, and the primary investigator must be primarily employed by the small business at the time of award."
      },
      {
        question: "How much funding can NIH SBIR provide?",
        answer: "Typically, NIH SBIR Phase I awards range up to $300,000 for feasibility studies (6-12 months), while Phase II awards for full R&D and prototyping can reach up to $2,000,000+ (2 years), depending on the specific NIH institute and topic waiver eligibility."
      },
      {
        question: "What is the NIH SBIR deadline?",
        answer: "NIH SBIR/STTR applications are accepted under standard parent announcements three times per year: January 5, April 5, and September 5. Targeted notices may have separate specific deadlines."
      }
    ]
  },
  '/blog/nsf-sbir-grants-technology-startups': {
    route: '/blog/nsf-sbir-grants-technology-startups',
    seoTitle: 'NSF SBIR Grants for Tech Startups 2026: Up to $2M Seed Funding | Project Pitch Guide',
    seoDescription: 'Qualify for NSF SBIR/STTR grants in 2026. Secure up to $305K Phase I & $1.25M Phase II non-dilutive seed funding. Complete Project Pitch & proposal guide.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: LAST_VERIFIED,
    programStatus: 'Research required before applying',
    statusSummary: 'NSF requires founders to assess project fit and submit a Project Pitch before an invited full proposal. Technical innovation and market potential are central.',
    decisionSummary: 'NSF is a fit for high-risk, defensible R&D with meaningful commercial potential—not routine product development or incremental engineering.',
    shortAnswerQuestion: 'Who qualifies for NSF SBIR grants in 2026, and what is the Project Pitch?',
    shortAnswer: 'NSF SBIR/STTR is intended for eligible U.S. small businesses pursuing high-risk R&D around a differentiated technology with commercial potential. The required first step is a Project Pitch explaining the innovation, technical risk, market opportunity, and team. Only invited companies proceed to a full proposal.',
    verificationNotes: [
      'NSF evaluates technological innovation, high-risk R&D, impact, competitive advantage, market potential, and team capability.',
      'The Project Pitch is the required screening step before a full proposal invitation.',
      'NSF states that straightforward engineering and incremental product development are not a fit.',
    ],
    officialSources: [
      {
        name: 'NSF Seed Fund: The Basics',
        url: 'https://seedfund.nsf.gov/apply/the-basics/',
        description: 'Official NSF project-fit criteria and application pathway.',
      },
      {
        name: 'NSF Project Pitch',
        url: 'https://seedfund.nsf.gov/apply/project-pitch/',
        description: 'Official instructions for the required Project Pitch.',
      },
      {
        name: 'NSF Solicitation Information',
        url: 'https://seedfund.nsf.gov/resources/solicitation/',
        description: 'Official proposal and solicitation information.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve NSF funding match',
      title: 'See which NSF and technology-funding routes fit your R&D',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=nsf-sbir-grants-technology-startups&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
    faq: [
      {
        question: "What is NSF SBIR?",
        answer: "The National Science Foundation (NSF) Small Business Innovation Research program, also known as America's Seed Fund, provides non-dilutive funding to startups and small businesses to develop high-risk, high-impact scientific and technological innovations."
      },
      {
        question: "Can startups apply?",
        answer: "Yes, the program is specifically designed for startups. However, all applicants must first submit a 3-page Project Pitch. Only if the NSF invites your pitch can you submit a full Phase I proposal."
      },
      {
        question: "What are the funding limits?",
        answer: "NSF SBIR Phase I awards provide up to $275,000 for 6-12 months of early-stage R&D. Invited Phase I awardees are eligible to apply for Phase II funding of up to $1,000,000 for prototype development, with potential matching grants up to an additional $500,000."
      }
    ]
  },
  '/usa/technology-startup-grants': {
    route: '/usa/technology-startup-grants',
    seoTitle: 'Technology Startup Grants 2026: U.S. SBIR/STTR Guide',
    seoDescription: 'Compare U.S. SBIR/STTR funding routes for technology startups. Find the right federal agency by mission, solicitation, R&D risk, and commercialization fit.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Opportunity-specific',
    statusSummary: 'America’s Seed Fund is coordinated by the SBA and delivered by participating federal agencies. Each agency controls its own topics, solicitations, and awards.',
    decisionSummary: 'Choose the agency whose mission and active solicitation fit the technology. Do not select a program based only on the largest advertised award.',
    shortAnswerQuestion: 'What grants are available to U.S. technology startups in 2026?',
    shortAnswer: 'U.S. technology startups can evaluate SBIR/STTR funding across participating federal agencies. Choose the route by agency mission, active solicitation, technical risk, company eligibility, and commercialization path. Each agency manages its own topics, review process, and awards.',
    verificationNotes: [
      'The SBA coordinates America’s Seed Fund across participating federal agencies.',
      'Each agency administers its own SBIR/STTR program and solicitation process.',
      'Award limits and active opportunities must be confirmed at the agency or SBIR.gov source.',
    ],
    officialSources: [
      {
        name: 'SBIR.gov Program Overview',
        url: 'https://www.sbir.gov/about',
        description: 'Official overview of America’s Seed Fund and participating agencies.',
      },
      {
        name: 'SBIR.gov Topics and Solicitations',
        url: 'https://www.sbir.gov/topics',
        description: 'Official search for active agency topics and solicitations.',
      },
      {
        name: 'NSF Seed Fund: The Basics',
        url: 'https://seedfund.nsf.gov/apply/the-basics/',
        description: 'Official example of agency-specific fit and review criteria.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve technology funding match',
      title: 'See which U.S. technology-funding routes fit your startup',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=grant-guide&context=technology-startup-grants&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
    relatedPath: {
      currentPathTitle: "Tech Startup Guide",
      nextStepTitle: "NSF SBIR Guides",
      nextStepLink: "/blog/nsf-sbir-grants-technology-startups",
      nextStepDescription: "A deep dive into National Science Foundation pre-seed pitch guidelines and award metrics.",
      stepType: "Program Guide"
    },
    faq: [
      {
        question: "Which federal agencies participate in SBIR?",
        answer: "There are 11 participating federal agencies, including the Department of Defense (DoD), Department of Health and Human Services (NIH), National Science Foundation (NSF), Department of Energy (DOE), and NASA."
      },
      {
        question: "What is the difference between SBIR and STTR?",
        answer: "SBIR requires the primary investigator to be primarily employed by the small business and permits outsourcing up to 33% in Phase I. STTR requires the small business to formally partner with a non-profit research institution, which must perform at least 30% of the work, and employment rules are more flexible."
      },
      {
        question: "Do startups need to be incorporated to apply?",
        answer: "While you don't need to be incorporated to submit a Project Pitch (for NSF), you must be a registered, for-profit U.S. small business entity at the time of the full proposal submission and award."
      }
    ]
  },
  '/usa/ohio': {
    route: '/usa/ohio',
    seoTitle: 'Ohio Business Grants 2026: JobsOhio, TechCred & Tax Credits',
    seoDescription: 'Learn how to qualify for JobsOhio incentives, TechCred workforce reimbursements ($2K/employee), and the Inclusion Grant ($50K). Compare state vs. federal stacking.',
    expectedIntent: 'medium',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Ohio funding options include state-backed JobsOhio grants, TechCred workforce incentives, and regional capital access programs. Deadlines and rules vary.',
    decisionSummary: 'Identify whether you meet physical job creation criteria in Ohio or need workforce-only support like TechCred before selecting a program.',
    shortAnswerQuestion: 'What are the most accessible business funding programs in Ohio?',
    shortAnswer: 'Ohio businesses should look first at TechCred for upskilling reimbursements (up to $2,000 per employee) and the JobsOhio Inclusion Grant (up to $50,000) for eligible businesses in distressed areas or underrepresented ownership. Growth-stage companies creating jobs should evaluate the JobsOhio Growth Fund or Job Creation Tax Credit.',
    verificationNotes: [
      'JobsOhio is a private economic development corporation, not a state agency, enabling faster negotiations.',
      'State tax incentives, like the Job Creation Tax Credit, are refundable and require approval before hiring.',
      'Workforce training reimbursements under TechCred open in bimonthly application windows.',
    ],
    officialSources: [
      {
        name: 'JobsOhio Programs and Services',
        url: 'https://www.jobsohio.com/programs-services',
        description: 'Official directory of JobsOhio business grants and loans.',
      },
      {
        name: 'Ohio Department of Development State Incentives',
        url: 'https://development.ohio.gov/business/state-incentives',
        description: 'Official listing of state tax credits, grants, and support.',
      },
      {
        name: 'Ohio TechCred Portal',
        url: 'https://techcred.ohio.gov',
        description: 'Official portal for workforce credentialing grants.',
      },
    ],
    cta: {
      eyebrow: 'Ohio business expansion',
      title: 'Analyze Your JobsOhio & TechCred Fit',
      description: 'Check if your expansion project qualifies for JobsOhio incentives or bimonthly TechCred workforce reimbursements.',
      buttonText: 'Ohio Incentive Stack Checklist',
      href: '/portfolio?focus=tech-startup',
      supportingPoints: ['JobsOhio qualification criteria', 'TechCred bimonthly window tracker', 'Intel supplier ecosystem alignment'],
    },
    relatedPath: {
      currentPathTitle: "Ohio Guide",
      nextStepTitle: "U.S. Technology Startup Funding Guide",
      nextStepLink: "/usa/technology-startup-grants",
      nextStepDescription: "Compare all federal SBIR/STTR agencies and state matching parameters.",
      stepType: "Comparison"
    },
  },
  '/blog/nasa-sbir-space-tech-grants': {
    route: '/blog/nasa-sbir-space-tech-grants',
    seoTitle: 'NASA SBIR Grants 2026: Eligibility, Phases & Topics',
    seoDescription: 'Learn how NASA SBIR/STTR works for space and aerospace startups. Check eligibility, current solicitation topics, Phase I/II rules, and application steps.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Opportunity-specific',
    statusSummary: 'NASA releases annual SBIR/STTR solicitations with very specific subtopics. Proposals must address a specific NASA technology need.',
    decisionSummary: 'Do not submit a generic space tech idea. Ensure your R&D maps directly to one of the active NASA subtopics in the current solicitation.',
    shortAnswerQuestion: 'Who qualifies for NASA SBIR grants in 2026, and how do startups apply?',
    shortAnswer: 'NASA SBIR/STTR supports eligible U.S. small businesses developing technology that addresses a specific NASA need. Start with the current solicitation, select the closest subtopic, confirm company and project eligibility, and follow that opportunity’s Phase I or Phase II instructions, registrations, dates, and budget rules.',
    verificationNotes: [
      'Phase I award caps were increased by 50% for 2026 from the historical $150K limit.',
      'Proposal subtopic alignment is the single most critical factor in NASA\'s technical review.',
      'Collaborations with research institutions under STTR require the small business to perform at least 40% of the work.',
    ],
    officialSources: [
      {
        name: 'NASA SBIR/STTR Program Website',
        url: 'https://sbir.nasa.gov/',
        description: 'Official homepage for NASA small business innovation programs.',
      },
      {
        name: 'SBIR.gov NASA Agency Profile',
        url: 'https://www.sbir.gov/agency/nasa',
        description: 'Official federal directory of NASA solicitation topics and awards.',
      },
      {
        name: 'SAM.gov Federal Contracting Search',
        url: 'https://sam.gov',
        description: 'Official system for federal registrations required for SBIR awards.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve NASA funding match',
      title: 'See which NASA and space-technology routes fit your R&D',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=nasa-sbir-space-tech-grants&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
    relatedPath: {
      currentPathTitle: "NASA Space Tech Guide",
      nextStepTitle: "U.S. Technology Startup Funding Guide",
      nextStepLink: "/usa/technology-startup-grants",
      nextStepDescription: "Compare all federal SBIR/STTR agencies and state matching parameters.",
      stepType: "Comparison"
    },
  },
  '/blog/dod-sbir-defense-tech-grants': {
    route: '/blog/dod-sbir-defense-tech-grants',
    seoTitle: 'DoD SBIR Defense Tech Grants (Up to $1.7M) — 2026 Application Guide',
    seoDescription: 'Access up to $1.7M Phase I & II DoD SBIR/STTR funding for dual-use tech & software. Check DARPA & Air Force eligibility in 2 minutes.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: LAST_VERIFIED,
    programStatus: 'Opportunity-specific',
    statusSummary: 'The DoD releases multiple SBIR/STTR instructions annually across Army, Navy, Air Force, DARPA, and other components. Budgets and caps are component-specific.',
    decisionSummary: 'Evaluate DoD solicitations based on whether your technology has a clear dual-use (commercial and military) application and a target component sponsor.',
    shortAnswerQuestion: 'How Much Funding Can Defense Tech Startups Get from DoD SBIR in 2026?',
    shortAnswer: 'Defense tech startups can secure up to $250,000 for Phase I feasibility prototyping (6–12 months) and up to $1,800,000 for Phase II full-scale development across Army, Navy, Air Force (AFWERX), and DARPA. Funding is 100% non-dilutive and requires a U.S.-owned business with dual-use commercial applications.',
    verificationNotes: [
      'DoD is the largest SBIR agency, awarding over $1.8 billion annually to small businesses.',
      'Proposals are submitted through the Defense SBIR/STTR Innovation Portal (DSIP).',
      'Success requires matching your technology to specific component needs and seeking commercial dual-use partners.',
    ],
    officialSources: [
      {
        name: 'Defense SBIR/STTR Innovation Portal (DSIP)',
        url: 'https://www.dodsbirsttr.mil/',
        description: 'Official gateway for DoD solicitations, instructions, and proposals.',
      },
      {
        name: 'SBIR.gov DoD Agency Profile',
        url: 'https://www.sbir.gov/agency/department-of-defense',
        description: 'Official federal directory of DoD SBIR/STTR topics and programs.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve defense funding match',
      title: 'See which DoD and dual-use funding routes fit your R&D',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=dod-sbir-defense-tech-grants&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
  },
  '/blog/canada-startup-funding-grants-guide': {
    route: '/blog/canada-startup-funding-grants-guide',
    seoTitle: '$15K–$1.15M Canada Startup Grants & Funding (2026 Guide)',
    seoDescription: 'Access Canadian startup grants: CSBFP loans ($1.15M), Futurpreneur ($75K), NRC-IRAP, and SR&ED tax refunds. Compare active intakes in 2 min.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-09-27',
    programStatus: 'Multiple active programs',
    statusSummary: 'Canada startup support includes federal non-repayable grants, risk-sharing business loans, provincial incentives, and the new Canadian Tech Growth Fund. Eligibility is project-specific.',
    decisionSummary: 'Design a funding stack combining non-repayable hiring grants, BDC or Futurpreneur loans, and SR&ED tax credits rather than relying on a single grant.',
    shortAnswerQuestion: 'What are the primary government funding options for Canadian startups?',
    shortAnswer: 'Canadian startups can access the Canada Small Business Financing Program (CSBFP) for loans up to $1.15 million (with $150K lines of credit for working capital), Futurpreneur loans up to $75,000 for young founders, and specialized R&D grants like NRC IRAP. Startups should also evaluate the Scientific Research & Experimental Development (SR&ED) tax credit.',
    verificationNotes: [
      'The CSBFP was updated to support intangible assets and software development costs up to $150,000.',
      'Futurpreneur provides combined loans and mentor support for founders aged 18 to 39.',
      'Innovation Canada\'s Funding Finder is the official directory to filter opportunities by industry and stage.',
    ],
    officialSources: [
      {
        name: 'Innovation Canada Funding Finder',
        url: 'https://ised-isde.canada.ca/site/innovation-canada/en',
        description: 'Official search engine for federal and provincial business programs.',
      },
      {
        name: 'Canada Small Business Financing Program',
        url: 'https://ised-isde.canada.ca/site/canada-small-business-financing-program/en',
        description: 'Official guide to government-backed business loans.',
      },
      {
        name: 'Futurpreneur Canada',
        url: 'https://www.futurpreneur.ca/',
        description: 'Official portal for youth startup financing and mentoring.',
      },
    ],
    cta: {
      eyebrow: 'Canadian startup capital',
      title: 'Analyze Your Canadian Startup Funding Stack',
      description: 'Determine which combination of non-repayable hiring grants, CSBFP loans, and provincial pre-seed incentives matches your startup.',
      buttonText: 'Build Startup Funding Stack',
      href: '/portfolio?focus=canada',
      supportingPoints: ['Hiring and training grant match', 'CSBFP and Futurpreneur readiness', 'SR&ED tax credit integration'],
    },
    relatedPath: {
      currentPathTitle: "Canada Startup Funding",
      nextStepTitle: "Canada Technology Adoption & Financing Guide",
      nextStepLink: "/blog/canada-technology-adoption-grants-guide",
      nextStepDescription: "Review active software/tech financing (CSBFP, BDC LIFT) and provincial digital credits following CDAP closure.",
      stepType: "Program Guide"
    },
  },
  '/blog/canada-technology-adoption-grants-guide': {
    route: '/blog/canada-technology-adoption-grants-guide',
    seoTitle: 'Canada Technology Adoption & Digital Financing 2026: Post-CDAP Guide',
    seoDescription: 'Updated guide to technology adoption financing in Canada. Learn how CDAP closure shifted digital upgrades to BDC LIFT, CSBFP intangibles, and provincial incentives.',
    expectedIntent: 'medium',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Both federal CDAP grant streams closed to new applicants; active support flows via CSBFP intangible financing, BDC LIFT/Technology loans, SR&ED, and provincial training funds.',
    decisionSummary: 'With both CDAP grant streams closed to new applications, direct digital modernization projects to BDC Technology/LIFT financing, CSBFP ($150K intangibles cap), and provincial workforce training grants.',
    shortAnswerQuestion: 'What programs fund technology adoption and digital transformation in Canada?',
    shortAnswer: 'Following the closure of both federal CDAP streams (Boost Your Business Technology closed Feb 19, 2024; Grow Your Business Online is also closed), Canadian SMEs fund technology adoption using the Canada Small Business Financing Program (up to $150,000 for software/intangibles), BDC LIFT and technology loans, provincial upskilling grants, and SR&ED for experimental R&D.',
    verificationNotes: [
      'Both federal CDAP streams (Boost Your Business Technology and Grow Your Business Online) are closed to new applicants per ISED and BDC.',
      'Pre-approved CDAP Boost holders within existing contractual timelines may still complete claims and BDC loan paperwork directly via program portals.',
      'Active alternatives for new projects include BDC LIFT/technology financing, CSBFP intangible loans, and provincial skills/innovation subsidies.'
    ],
    officialSources: [
      {
        name: 'BDC CDAP Status & LIFT Alternative',
        url: 'https://www.bdc.ca/en/special-support/cdap',
        description: 'Official BDC guidance on CDAP closure and active BDC digital/AI advisory alternatives.'
      }
    ],
    cta: {
      eyebrow: 'Digital transformation financing',
      title: 'Analyze Your Technology Funding Stack',
      description: 'Check which BDC financing, CSBFP intangible loans, and provincial digital credits your business qualifies for in 60 seconds.',
      buttonText: 'Digital Adoption Stacking Check',
      href: '/portfolio?focus=canada',
      supportingPoints: ['CDAP closure status & active BDC alternatives', 'CSBFP $150K intangible financing rules', 'Regional digital credits stacking']
    },
    relatedPath: {
      currentPathTitle: "Canada Technology Adoption",
      nextStepTitle: "Canada Startup Funding Guide",
      nextStepLink: "/blog/canada-startup-funding-grants-guide",
      nextStepDescription: "Compare wider federal and provincial startup grants and loans.",
      stepType: "Comparison"
    }
  },
  '/blog/canada-irap-grants-2026': {
    route: '/blog/canada-irap-grants-2026',
    seoTitle: 'Canada IRAP Grants 2026: Industrial Research Assistance Guide',
    seoDescription: 'Evaluate NRC IRAP funding for Canadian technology R&D. Learn about eligibility, ITA engagement, salary subsidies, and funding limits.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Research required before applying',
    statusSummary: 'NRC IRAP provides non-repayable financial support and technical advice for product development. Funding is accessed through direct engagement with an Industrial Technology Advisor.',
    decisionSummary: 'IRAP is not an open grant application portal. You must build a relationship with an ITA and pitch a high-risk technical project to secure funding.',
    shortAnswerQuestion: 'How does a company apply for NRC IRAP funding in Canada?',
    shortAnswer: 'Incorporated, for-profit Canadian SMEs with fewer than 500 employees can apply. Start by calling the NRC at 1-877-994-4727 to discuss your project. If it aligns, you will be assigned an Industrial Technology Advisor (ITA) who will guide you through proposal submission. Funding typically covers 60-80% of technical salaries.',
    verificationNotes: [
      'IRAP is relationship-based and does not accept unsolicited online applications.',
      'Funding is paid out on a reimbursement basis against verified monthly technical payroll logs.',
      'Project sizes typically range from $50,000 to $500,000, but major initiatives can secure up to $10 million.',
    ],
    officialSources: [
      {
        name: 'NRC Industrial Research Assistance Program',
        url: 'https://nrc.canada.ca/en/support-technology-innovation/industrial-research-assistance-program',
        description: 'Official homepage detailing IRAP support, contacts, and eligibility.',
      },
      {
        name: 'Innovation Canada Business Benefits Finder',
        url: 'https://ised-isde.canada.ca/site/innovation-canada/en',
        description: 'Official listing of federal R&D resources.',
      },
    ],
    cta: {
      eyebrow: 'Canada R&D capital',
      title: 'Pre-Screen Your IRAP R&D Wage Fit',
      description: 'Check if your technology development projects, developer payrolls, and scientific risks meet NRC IRAP co-funding guidelines.',
      buttonText: 'IRAP Wage Subsidy Screener',
      href: '/portfolio?focus=irap',
      supportingPoints: ['Technical R&D project scoping', 'ITA pitch readiness checklist', 'Salary subsidy optimization'],
    },
    relatedPath: {
      currentPathTitle: "Canada IRAP Grants",
      nextStepTitle: "Canada IRAP Innovation Application Guide",
      nextStepLink: "/guides/irap-innovation-application-guide",
      nextStepDescription: "Deep dive into engaging an ITA and building a winning proposal.",
      stepType: "Program Guide"
    },
  },
  '/blog/sba-microloans-complete-guide': {
    route: '/blog/sba-microloans-complete-guide',
    seoTitle: 'SBA Microloan Program: 2026 Complete Lending Guide',
    seoDescription: 'Learn about the SBA Microloan program for working capital and equipment. Understand limits, average loan sizes, interest rates, and intermediary lenders.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'The SBA Microloan program offers working capital and expansion financing through local community-based nonprofit lenders. Rules and terms are lender-specific.',
    decisionSummary: 'Identify a local SBA-approved intermediary lender and prepare a detailed business plan with a use-of-funds schedule before applying.',
    shortAnswerQuestion: 'What are the rules and caps for the SBA Microloan program?',
    shortAnswer: 'The SBA Microloan program provides loans up to $50,000 for small businesses and startup founders. The average loan size is around $13,000 to $16,000. Funds can be used for working capital, inventory, fixtures, and equipment, but cannot pay off existing debt or purchase real estate.',
    verificationNotes: [
      'The maximum loan amount is statutorily capped at $50,000.',
      'Loans are issued and underwritten by local nonprofit intermediaries, not the SBA directly.',
      'Interest rates typically range between 6% and 13%, depending on the intermediary lender.',
    ],
    officialSources: [
      {
        name: 'SBA Microloan Program Guidelines',
        url: 'https://www.sba.gov/funding-programs/loans/microloans',
        description: 'Official SBA program overview, terms, and requirements.',
      },
      {
        name: 'SBA Local Assistance Partner Search',
        url: 'https://www.sba.gov/local-assistance',
        description: 'Official directory to find SBA-approved local intermediary lenders.',
      },
    ],
    cta: {
      eyebrow: 'US working capital',
      title: 'Analyze Your SBA Microloan Readiness',
      description: 'Check if your business plan, physical location, and use-of-funds meet SBA nonprofit intermediary guidelines.',
      buttonText: 'SBA Microloan Screener',
      href: '/portfolio?focus=tech-startup',
      supportingPoints: ['Business plan and projection prep', 'Intermediary lender shortlist', 'SBA compliance validation'],
    },
    relatedPath: {
      currentPathTitle: "SBA Microloans",
      nextStepTitle: "U.S. Technology Startup Funding Guide",
      nextStepLink: "/usa/technology-startup-grants",
      nextStepDescription: "Compare all federal SBIR/STTR agencies and state matching parameters.",
      stepType: "Comparison"
    },
  },

  // --- 10 NEW PROFILES ---
  '/blog/colorado-tech-programs': {
    route: '/blog/colorado-tech-programs',
    seoTitle: '$250K Colorado Tech Grants — 4 Programs Open Now (2026)',
    seoDescription: 'Apply for up to $250,000 via Colorado Advanced Industries Accelerator & Early-Stage Capital grants. Check eligibility in 2 minutes.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Colorado\'s Advanced Industries Accelerator program offers proof-of-concept, early-stage capital, and retention grants alongside state matching.',
    decisionSummary: 'Apply for early-stage capital up to $250K or proof-of-concept grants up to $150K. Align your tech with the state\'s seven designated advanced industries.',
    shortAnswerQuestion: 'What Colorado Tech Startup Grants Are Open in 2026?',
    shortAnswer: 'Colorado tech startups can access up to $250,000 through the Advanced Industries Early-Stage Capital grant and up to $150,000 for Proof-of-Concept research from the Colorado Office of Economic Development (OEDIT). Eligible sectors include aerospace, bioscience, cleantech, and software with semi-annual intakes.',
    verificationNotes: [
      'Advanced Industries program requires a 2:1 matching fund contribution for early-stage capital.',
      'Seven designated sectors include aerospace, bioscience, electronics, energy, engineering, IT, and manufacturing.',
      'Next cycle deadline matches standard semi-annual intakes (typically March and September).',
    ],
    officialSources: [
      {
        name: 'Colorado Office of Economic Development (OEDIT)',
        url: 'https://oedit.colorado.gov/advanced-industries-accelerator-programs',
        description: 'Official state portal for Advanced Industries Accelerator grants.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve Colorado funding match',
      title: 'See which Colorado technology-funding routes fit your startup',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=colorado-tech-programs&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
    relatedPath: {
      currentPathTitle: "Colorado Tech",
      nextStepTitle: "U.S. Technology Startup Funding Guide",
      nextStepLink: "/usa/technology-startup-grants",
      nextStepDescription: "Compare all federal SBIR/STTR agencies and state matching parameters.",
      stepType: "Comparison"
    },
  },
  '/blog/usda-sbir-agtech-grants': {
    route: '/blog/usda-sbir-agtech-grants',
    seoTitle: 'USDA SBIR AgTech Grants ($650K Non-Dilutive) — 2026 Open Intakes',
    seoDescription: 'Secure up to $650,000 Phase I & II USDA SBIR grants for agriculture technology, robotics & food R&D. Check eligibility in 2 minutes.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-06-11',
    programStatus: 'Opportunity-specific',
    statusSummary: 'USDA NIFA opens the SBIR/STTR phase I solicitation annually (typically mid-summer), followed by phase II invitations for successful awardees.',
    decisionSummary: 'Agtech, food safety, and forestry innovators should align their R&D with USDA topic areas and prepare their Phase I proposals for the annual fall deadline.',
    shortAnswerQuestion: 'How Much Funding Can AgTech Startups Get from USDA SBIR in 2026?',
    shortAnswer: 'AgTech startups can receive up to $175,000 for Phase I feasibility research (8 months) and up to $650,000 for Phase II commercialization (24 months) from the USDA NIFA SBIR program. Eligible applicants must be U.S. small businesses under 500 employees solving critical agricultural, food science, or forestry challenges.',
    verificationNotes: [
      'Phase I grants are up to $125,000 with a 8-month duration; Phase II up to $450,000 over 24 months.',
      'Unlike other SBIR programs, USDA strongly encourages agricultural and rural community benefits.',
      'Applications must be submitted via Grants.gov and require SAM.gov registration.',
    ],
    officialSources: [
      {
        name: 'USDA NIFA SBIR Program',
        url: 'https://nifa.usda.gov/grants/programs/small-business-innovation-research-program',
        description: 'Official portal for USDA AgTech and food sciences R&D funding.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve AgTech funding match',
      title: 'See which USDA and AgTech funding routes fit your R&D',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=usda-sbir-agtech-grants&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
  },
  '/usa/kentucky': {
    route: '/usa/kentucky',
    seoTitle: 'Kentucky Business Grants & Funding: 2026 State Match Guide',
    seoDescription: 'Qualify for Kentucky business grants, discretionary state incentives, and federal SBIR state matching grants. Compare funding limits and SBA loan programs.',
    expectedIntent: 'medium',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Kentucky offers discretionary business incentives, SBIR matching grants, small business tax credits, and workforce training incentives.',
    decisionSummary: 'Stack Kentucky state incentives (like the SBIR match or upskilling funds) with federal capital to maximize business extension.',
    shortAnswerQuestion: 'What funding programs exist for Kentucky startups?',
    shortAnswer: 'Kentucky business options include state-backed SBIR matching grants (up to $100K for Phase I, $150K for Phase II), the Kentucky Small Business Tax Credit (up to $25K), and workforce development training incentives.',
    verificationNotes: [
      'Kentucky Cabinet for Economic Development oversees the state\'s discretionary incentive packages.',
      'Kentucky offers one of the most generous state SBIR matching programs in the country.',
      'State tax credits require job creation and capital investment verification.',
    ],
    officialSources: [
      {
        name: 'Kentucky Cabinet for Economic Development',
        url: 'https://ced.ky.gov/',
        description: 'Official state portal for business incentives and tax credits.',
      },
    ],
    cta: {
      eyebrow: 'Kentucky business growth',
      title: 'Analyze Kentucky State Incentives Stack',
      description: 'Check if your technology or general business expansion qualifies for the state SBIR match or upskilling credits.',
      buttonText: 'Kentucky Business Growth Checklist',
      href: '/portfolio?focus=tech-startup',
      supportingPoints: ['State SBIR match eligibility', 'Small business tax credits', 'Cabinet incentive parameters'],
    },
    relatedPath: {
      currentPathTitle: "Kentucky Guide",
      nextStepTitle: "U.S. Technology Startup Funding Guide",
      nextStepLink: "/usa/technology-startup-grants",
      nextStepDescription: "Compare all federal SBIR/STTR agencies and state matching parameters.",
      stepType: "Comparison"
    },
  },
  '/blog/women-entrepreneurship-strategy-canada': {
    route: '/blog/women-entrepreneurship-strategy-canada',
    seoTitle: '$50K–$100K WES Grants for Women Founders in Canada (2026)',
    seoDescription: 'Apply for Canada\'s Women Entrepreneurship Strategy (WES) funding, zero-equity project grants & BDC loans. Check eligibility in 2 minutes.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Canada\'s WES provides support through national ecosystems, a dedicated microloan fund, and BDC venture capital initiatives.',
    decisionSummary: 'Ensure your business is majority female-owned (51%+) to access WES microloans up to $50K, ecosystem grants, or specialized BDC equity capital.',
    shortAnswerQuestion: 'What funding is available to women entrepreneurs in Canada in 2026?',
    shortAnswer: 'Women-owned businesses in Canada can evaluate Women Entrepreneurship Strategy lending partners, ecosystem organizations, federal and provincial programs, and commercial financing routes. Eligibility and application channels vary, and some WES funding supports delivery organizations rather than providing direct business grants.',
    verificationNotes: [
      'WES programs require 51%+ ownership and control by one or more women.',
      'WES Loan Fund microloans are low-interest and do not require corporate collateral.',
      'Ecosystem funds are typically awarded to support organizations rather than direct business grants.',
    ],
    officialSources: [
      {
        name: 'Innovation, Science and Economic Development Canada (ISED)',
        url: 'https://ised-isde.canada.ca/site/women-entrepreneurship-strategy/en',
        description: 'Official federal portal for the WES program.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve women-founder funding match',
      title: 'See which Canadian funding routes fit your business',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=women-entrepreneurship-strategy-canada&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
    relatedPath: {
      currentPathTitle: "WES Canada Guide",
      nextStepTitle: "Canada Startup Funding Guide",
      nextStepLink: "/blog/canada-startup-funding-grants-guide",
      nextStepDescription: "Compare wider federal and provincial startup grants and loans.",
      stepType: "Comparison"
    },
  },
  '/blog/atlantic-small-business-grants-guide': {
    route: '/blog/atlantic-small-business-grants-guide',
    seoTitle: 'Atlantic Canada Business Grants: 2026 Funding Guide',
    seoDescription: 'Explore business grants, hiring subsidies, and regional expansion funding available in Nova Scotia, New Brunswick, PEI, and NL.',
    expectedIntent: 'medium',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Atlantic Canada regional funding is coordinated primarily by the Atlantic Canada Opportunities Agency (ACOA) alongside provincial partners.',
    decisionSummary: 'Target ACOA interest-free repayable contributions for business scaling and provincial hiring grants to build local capacity.',
    shortAnswerQuestion: 'What is the main source of business grants in Atlantic Canada?',
    shortAnswer: 'The primary driver is the Atlantic Canada Opportunities Agency (ACOA), which offers interest-free repayable and non-repayable contributions for business expansion, innovation, and export. Provincial bodies like Nova Scotia Business Inc. and Opportunities NB offer localized tax credits and hiring incentives.',
    verificationNotes: [
      'ACOA funding is typically repayable for commercial projects but interest-free.',
      'Provincial hiring subsidies can cover up to 50% of employee salaries.',
      'Special funding pools exist for rural development and tourism modernization.',
    ],
    officialSources: [
      {
        name: 'Atlantic Canada Opportunities Agency (ACOA)',
        url: 'https://www.canada.ca/en/atlantic-canada-opportunities.html',
        description: 'Official directory for Atlantic regional economic development programs.',
      },
    ],
    cta: {
      eyebrow: 'Atlantic Canada funding',
      title: 'Analyze Your Atlantic Canada Stacking Strategy',
      description: 'Verify how provincial payroll rebates and regional ACOA interest-free expansion loans stack for your business.',
      buttonText: 'Atlantic Stacking Checker',
      href: '/portfolio?focus=atlantic',
      supportingPoints: ['ACOA program fit check', 'Provincial wage subsidy stack', 'Repayable vs non-repayable review'],
    },
    relatedPath: {
      currentPathTitle: "Atlantic SME Guide",
      nextStepTitle: "Canada Startup Funding Guide",
      nextStepLink: "/blog/canada-startup-funding-grants-guide",
      nextStepDescription: "Compare wider federal and provincial startup grants and loans.",
      stepType: "Comparison"
    },
  },
  '/guides/irap-innovation-application-guide': {
    route: '/guides/irap-innovation-application-guide',
    seoTitle: 'Canada IRAP Innovation Application Guide: Win Salary Subsidies',
    seoDescription: 'Discover how to build a winning proposal for NRC IRAP funding in 2026. Learn ITA engagement strategies, salary reimbursement caps, and co-funding rules.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Research required before applying',
    statusSummary: 'NRC IRAP operates through direct engagement with an Industrial Technology Advisor (ITA) who reviews eligibility and project plans.',
    decisionSummary: 'Prepare a technical brief detailing your innovation, technical uncertainty, and key salary costs before calling the NRC to request an ITA.',
    shortAnswerQuestion: 'How do Canadian tech startups apply for IRAP grants?',
    shortAnswer: 'Incorporated Canadian businesses with fewer than 500 employees must call the NRC at 1-877-994-4727 to be assigned an Industrial Technology Advisor (ITA). If the ITA finds your project Scoped and Eligible, they will invite you to submit a proposal to cover 60-80% of technical salaries.',
    verificationNotes: [
      'IRAP does not accept open online applications; ITA referral is mandatory.',
      'SMEs must have sufficient matching capital to pay the remaining wage share and overhead.',
      'Eligible costs are paid on a monthly reimbursement basis against verified timesheets.',
    ],
    officialSources: [
      {
        name: 'NRC Industrial Research Assistance Program',
        url: 'https://nrc.canada.ca/en/support-technology-innovation/industrial-research-assistance-program',
        description: 'Official government portal for IRAP advisors and projects.',
      },
    ],
    cta: {
      eyebrow: 'IRAP application guide',
      title: 'Analyze Your ITA Pitch Readiness',
      description: 'Prepare your project brief and technical documentation to successfully secure an Industrial Technology Advisor assignment.',
      buttonText: 'Start IRAP Readiness Assessment',
      href: '/portfolio?focus=irap',
      supportingPoints: ['ITA pitch deck checklist', 'Eligible salary cost review', 'SR&ED tax credit compatibility'],
    },
    relatedPath: {
      currentPathTitle: "IRAP Guide",
      nextStepTitle: "Canada IRAP Grants 2026 Guide",
      nextStepLink: "/blog/canada-irap-grants-2026",
      nextStepDescription: "Read the detailed Industrial Research Assistance Program breakdown.",
      stepType: "Program Guide"
    },
  },
  '/guides/apply-strategic-innovation-fund': {
    route: '/guides/apply-strategic-innovation-fund',
    seoTitle: 'Strategic Innovation Fund Guide: Apply for $10M+',
    seoDescription: 'Detailed guide on applying for the Strategic Innovation Fund (SIF). Learn the step-by-step process to secure $10M+ for large R&D projects.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Opportunity-specific',
    statusSummary: 'SIF accepts applications under five different streams, with Streams 1-3 operating on a rolling basis, and Stream 4-5 on competitive calls.',
    decisionSummary: 'Evaluate SIF only if your project has a minimum budget of $20M (seeking $10M+). Secure substantial private matching capital and prepare a detailed statement of interest.',
    shortAnswerQuestion: 'Who is eligible for SIF funding in Canada?',
    shortAnswer: 'The Strategic Innovation Fund (SIF) is built for large-scale industrial projects with a minimum cost of $20 million. It supports high-impact R&D, industrial scaling, and business attraction in key sectors like manufacturing, aerospace, and clean tech.',
    verificationNotes: [
      'Requires a minimum project cost of $20 million, seeking at least $10 million in funding.',
      'Funding is provided as a mix of interest-free repayable and non-repayable contributions.',
      'Two-stage application process: Statement of Interest (SOI) followed by a full proposal invitation.',
    ],
    officialSources: [
      {
        name: 'Innovation, Science and Economic Development Canada (ISED) SIF',
        url: 'https://ised-isde.canada.ca/site/strategic-innovation-fund/en',
        description: 'Official portal for the Strategic Innovation Fund.',
      },
    ],
    cta: {
      eyebrow: 'Strategic Innovation Fund',
      title: 'Analyze Your SIF Project Readiness',
      description: 'Check if your high-impact industrial R&D, scaling, or business attraction project satisfies SIF Stream 1-5 requirements and the $20M minimum project cost rule.',
      buttonText: 'SIF Project Cost & Readiness Check',
      href: '/portfolio?focus=canada',
      supportingPoints: ['SIF stream alignment check', 'Project cost eligibility review', 'Statement of Interest prep'],
    },
    relatedPath: {
      currentPathTitle: "SIF Application Guide",
      nextStepTitle: "Canada Startup Funding Guide",
      nextStepLink: "/blog/canada-startup-funding-grants-guide",
      nextStepDescription: "Compare wider federal and provincial startup grants and loans.",
      stepType: "Comparison"
    },
  },
  '/blog/doe-sbir-clean-energy-grants': {
    route: '/blog/doe-sbir-clean-energy-grants',
    seoTitle: 'DOE SBIR Clean Energy Grants 2026: Get Up to $1.6M Non-Dilutive',
    seoDescription: 'Learn how to qualify for Department of Energy SBIR grants in 2026. Compare Phase I ($200K) and Phase II ($1.6M) funding for carbon capture, solar, and grid tech.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Opportunity-specific',
    statusSummary: 'DOE releases SBIR/STTR topics on a fixed annual cycle (typically July/August), with standard application deadlines in October and February.',
    decisionSummary: 'Founders developing solar, wind, battery, grid, or carbon capture solutions must match their project to a specific DOE subtopic and submit a Letter of Intent.',
    shortAnswerQuestion: 'How much funding does the DOE SBIR program provide?',
    shortAnswer: 'The DOE SBIR/STTR program provides Phase I grants of up to $200,000 for feasibility studies (6-12 months) and Phase II grants of up to $1,650,000 (totaling up to $1.85M) for prototype development. Funding is non-dilutive and reserved for novel clean energy tech.',
    verificationNotes: [
      'Letter of Intent (LOI) is a mandatory precursor to full proposal submission.',
      'DOE uses a strict topic-matching mechanism; unsolicited topics are not reviewed.',
      'TABA funding (up to $6,500 Phase I, $50,000 Phase II) is available for business development.',
    ],
    officialSources: [
      {
        name: 'Department of Energy SBIR/STTR Programs',
        url: 'https://science.osti.gov/sbir',
        description: 'Official portal for DOE clean energy R&D funding.',
      },
    ],
    cta: {
      eyebrow: 'DOE Clean Energy grants',
      title: 'Analyze Your Clean Tech Project Fit',
      description: 'Review if your carbon capture, solar, wind, or battery storage project aligns with active DOE subtopics.',
      buttonText: 'Compare Clean Energy SBIR Topics',
      href: '/portfolio?focus=tech-startup',
      supportingPoints: ['DOE subtopic matching check', 'LOI submission readiness', 'TABA funding guidelines'],
    },
    relatedPath: {
      currentPathTitle: "DOE Clean Energy Guide",
      nextStepTitle: "U.S. Technology Startup Funding Guide",
      nextStepLink: "/usa/technology-startup-grants",
      nextStepDescription: "Compare all federal SBIR/STTR agencies and state matching parameters.",
      stepType: "Comparison"
    },
  },
  '/blog/healthcare-grants-2026': {
    route: '/blog/healthcare-grants-2026',
    seoTitle: 'Healthcare & Life Sciences Grants in Canada (Up to $10M) — 2026 Funding Guide',
    seoDescription: 'Access up to $10M in non-dilutive healthcare funding via CIHR, NRC-IRAP, SIF & SR&ED tax credits. Check eligibility in 2 minutes.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Canadian healthcare and biotech startups can leverage federal grants (IRAP, CIHR), provincial programs, and R&D tax credits.',
    decisionSummary: 'Determine whether your project is clinical R&D, digital health software, or medical device commercialization to target the right grants.',
    shortAnswerQuestion: 'How Much Funding Can Canadian Healthcare & MedTech Startups Get in 2026?',
    shortAnswer: 'Canadian healthcare and biotech startups can secure up to $500,000 in non-repayable NRC-IRAP funding for technical development, stack up to 70% in refundable SR&ED tax credits on eligible R&D salaries, and access CIHR partnership grants up to $1M+ with academic research hospitals.',
    verificationNotes: [
      'Biotech and medical devices typically qualify for highest SR&ED recovery rates.',
      'CIHR grants focus on academic collaborations; IRAP supports commercial SMEs.',
      'Clinical trials must meet Health Canada regulatory approvals alongside funding conditions.',
    ],
    officialSources: [
      {
        name: 'Canadian Institutes of Health Research (CIHR)',
        url: 'https://cihr-irsc.gc.ca/',
        description: 'Official government portal for Canadian health research grants.',
      },
    ],
    cta: {
      eyebrow: 'Self-serve healthcare funding match',
      title: 'See which Canadian health-funding routes fit your project',
      description: 'Get a personalized Funding Match Report with matched programs, requirements, estimated ranges, and priority order. Instant digital delivery—no call required.',
      buttonText: 'Get My $19 Match Report',
      href: '/api/growth-os/onsite-click?surface=blog&context=healthcare-grants-2026&offer=match-report&experiment=focused-v2',
      supportingPoints: ['Matched programs', 'Eligibility requirements', 'Priority application order'],
    },
    relatedPath: {
      currentPathTitle: "Healthcare Grants",
      nextStepTitle: "NIH SBIR/STTR Biotech Guide",
      nextStepLink: "/blog/nih-sbir-biotech-grants",
      nextStepDescription: "Learn how to qualify and apply for NIH biotech funding up to $2.09M.",
      stepType: "Program Guide"
    },
  },
  '/blog/quebec-business-grants-2026': {
    route: '/blog/quebec-business-grants-2026',
    seoTitle: 'Quebec Business Grants 2026: Funding Programs & Tax Credits',
    seoDescription: 'Explore Quebec grants, ESSOR funding, Investissement Québec programs, and R&D tax credits for growing businesses.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Quebec provides extensive economic support through the ESSOR program, Investissement Québec loans, and sector-specific tax credits.',
    decisionSummary: 'Target the ESSOR program for innovation or expansion capital and combine it with Investissement Québec financing packages.',
    shortAnswerQuestion: 'What are the primary business grants available in Quebec?',
    shortAnswer: 'The main avenues are the ESSOR program (supporting innovation, productivity, and international growth), Investissement Québec (providing loans and equity), and R&D tax credits (which can recover a significant portion of local payroll).',
    verificationNotes: [
      'ESSOR program covers up to 50% of eligible project costs for technology adoption or business expansion.',
      'Investissement Québec requires a complete financial model showing local job retention.',
      'Quebec business tax credits (like scientific research or e-business credits) stack with federal incentives.',
    ],
    officialSources: [
      {
        name: 'Ministère de l\'Économie, de l\'Innovation et de l\'Énergie du Québec',
        url: 'https://www.quebec.ca/entreprises-et-travailleurs-independants/obtenir-financement/essor',
        description: 'Official portal for ESSOR and provincial innovation grants.',
      },
    ],
    cta: {
      eyebrow: 'Quebec business grants',
      title: 'Analyze Your Quebec ESSOR Stacking Match',
      description: 'Check if your digital transformation project or capital expansion meets Investissement Québec ESSOR guidelines (max 75% stacking limit).',
      buttonText: 'ESSOR Stacking Screener',
      href: '/portfolio?focus=quebec',
      supportingPoints: ['ESSOR eligibility check', 'Provincial tax credit stack', 'Regional funding match'],
    },
    relatedPath: {
      currentPathTitle: "Quebec Business Grants",
      nextStepTitle: "Canada Startup Funding Guide",
      nextStepLink: "/blog/canada-startup-funding-grants-guide",
      nextStepDescription: "Compare wider federal and provincial startup grants and loans.",
      stepType: "Comparison"
    },
  },
  '/blog/ontario-small-business-grants-guide': {
  "route": "/blog/ontario-small-business-grants-guide",
  "seoTitle": "Ontario Small Business Grants & Funding (2026 Intakes)",
  "seoDescription": "Discover active Ontario small business grants, tax credits, and wage subsidies. Research TechCred, regional growth funds, and Starter Company Plus.",
  "expectedIntent": "high",
  "reviewedBy": "Funding Analyst",
  "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
  "lastVerified": "2026-06-28",
  "programStatus": "Multiple active programs",
  "statusSummary": "Rolling Intake & Active Provincial Subsidies",
  "decisionSummary": "Ontario offers a robust stack of provincial incentives. Avoid chasing sunset COVID-era programs; focus on TechCred for upskilling, SDF for labor training, and OITC/ORDTC for R&D.",
  "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for Ontario?",
  "shortAnswer": "A DIY approach is free, but many applications are rejected due to misaligned project scopes or applying to sunset programs. Guided planning helps align your project with active budgets, prepare financial files, and stack provincial and federal programs without double-dipping.",
  "verificationNotes": [
    "Exclusion Check: Unincorporated sole proprietorships and businesses outside Ontario are ineligible.",
    "Lifecycle Timeline: TechCred approval takes 4-6 weeks; capital expansion projects (EODF/SWODF) require 12-16 weeks.",
    "Typical preparation: Collect docs (2-5 days), Application prep (1-3 weeks), Decision timeline (8-16 weeks)."
  ],
  "officialSources": [
    {
      "name": "Ontario Ministry of Economic Development",
      "url": "https://www.ontario.ca/page/ministry-economic-development-job-creation-trade",
      "description": "Official portal for provincial business incentives. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
    }
  ],
  "cta": {
    "eyebrow": "Ontario Funding Strategy",
    "title": "Build Your Ontario Non-Dilutive Funding Stack",
    "description": "Model your provincial grant eligibility and stackable tax credits in seconds.",
    "buttonText": "Evaluate Ontario Eligibility",
    "href": "/calculator",
    "supportingPoints": [
      "TechCred upskilling match",
      "Regional grant criteria",
      "Filing lifecycle projection"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for Ontario provincial funding?",
      "answer": "Unincorporated sole proprietorships, lifestyle businesses with no payroll or R&D spending, and companies based outside of Ontario do not qualify for the majority of these programs."
    },
    {
      "question": "Can Ontario grants be stacked with federal R&D credits?",
      "answer": "Yes. You can stack provincial hiring grants with federal programs like SR&ED or IRAP, provided you account for the cost-sharing rules correctly."
    }
  ]
},
  '/blog/irap-industrial-research-assistance-program-innovation': {
    "route": "/blog/irap-industrial-research-assistance-program-innovation",
    "seoTitle": "IRAP Innovation Funding 2026: Get Up to $500K for R&D",
    "seoDescription": "Complete guide to NRC IRAP innovation funding. Learn how to qualify, navigate the ITA intake process, and claim R&D wage subsidies.",
    "expectedIntent": "high",
    "reviewedBy": "Funding Analyst",
    "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
    "lastVerified": "2026-06-28",
    "programStatus": "Open or rolling",
    "statusSummary": "Active ITA Intake & Rolling Proposal Submissions",
    "decisionSummary": "IRAP is a relationship-based R&D grant administered by the National Research Council. You must pitch a high-risk technical project directly to an assigned ITA to receive proposal invites.",
    "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for IRAP?",
    "shortAnswer": "Because IRAP is relationship-driven, a poor first impression with your ITA can end your application. Guided planning structures your project brief to clearly highlight technical risk and commercial scalability.",
    "verificationNotes": [
      "Exclusion: Companies with no technical payroll, no technological risk, or over 500 employees should not apply.",
      "Lifecycle Timeline: ITA matching takes 2-4 weeks; full proposal review and approval takes 4-8 weeks.",
      "Typical preparation: Collect docs (2-5 days), Application prep (1-3 weeks), Decision timeline (4-8 weeks)."
    ],
    "officialSources": [
      {
        "name": "NRC Industrial Research Assistance Program",
        "url": "https://nrc.canada.ca/en/support-technology-innovation/industrial-research-assistance-program",
        "description": "Official government portal for IRAP advisors and projects. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
      }
    ],
    "cta": {
      "eyebrow": "IRAP Pitch Strategy",
      "title": "Assess Your IRAP Project Readiness",
      "description": "Structure your technical research plan and prepare your project brief for ITA review.",
      "buttonText": "Evaluate IRAP Eligibility",
      "href": "/calculator",
      "supportingPoints": [
        "ITA pitch deck checklist",
        "Eligible salary cost review",
        "SR&ED compatibility"
      ]
    },
    "faq": [
      {
        "question": "Who should NOT apply for IRAP?",
        "answer": "SMEs conducting routine software engineering (e.g., standard web development), companies without Canadian-incorporated entities, or those lacking capital to match the co-funding requirements."
      }
    ],
    "interactiveTool": "trl"
  },
  '/blog/irap-industrial-research-assistance-program': {
  "route": "/blog/irap-industrial-research-assistance-program",
  "seoTitle": "NRC IRAP Funding Guide 2026: Get Up to $500K Tech Grants",
  "seoDescription": "Learn how to qualify for NRC IRAP salary subsidies. Discover eligibility, ITA relationship steps, and how to stack with SR&ED.",
  "expectedIntent": "high",
  "reviewedBy": "Funding Analyst",
  "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
  "lastVerified": "2026-06-28",
  "programStatus": "Open or rolling",
  "statusSummary": "Active ITA Intake & Rolling Proposal Submissions",
  "decisionSummary": "IRAP is a relationship-based R&D grant administered by the National Research Council. You must pitch a high-risk technical project directly to an assigned ITA to receive proposal invites.",
  "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for IRAP?",
  "shortAnswer": "Because IRAP is relationship-driven, a poor first impression with your ITA can end your application. Guided planning structures your project brief to clearly highlight technical risk and commercial scalability.",
  "verificationNotes": [
    "Exclusion: Companies with no technical payroll, no technological risk, or over 500 employees should not apply.",
    "Lifecycle Timeline: ITA matching takes 2-4 weeks; full proposal review and approval takes 4-8 weeks.",
    "Typical preparation: Collect docs (2-5 days), Application prep (1-3 weeks), Decision timeline (4-8 weeks)."
  ],
  "officialSources": [
    {
      "name": "NRC Industrial Research Assistance Program",
      "url": "https://nrc.canada.ca/en/support-technology-innovation/industrial-research-assistance-program",
      "description": "Official government portal for IRAP advisors and projects. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
    }
  ],
  "cta": {
    "eyebrow": "IRAP Pitch Strategy",
    "title": "Assess Your IRAP Project Readiness",
    "description": "Structure your technical research plan and prepare your project brief for ITA review.",
    "buttonText": "Evaluate IRAP Eligibility",
    "href": "/calculator",
    "supportingPoints": [
      "ITA pitch deck checklist",
      "Eligible salary cost review",
      "SR&ED compatibility"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for IRAP?",
      "answer": "SMEs conducting routine software engineering (e.g., standard web development), companies without Canadian-incorporated entities, or those lacking capital to match the co-funding requirements."
    }
  ]
},
  '/blog/sred-tax-credits-2026': {
  "route": "/blog/sred-tax-credits-2026",
  "seoTitle": "SR&ED Tax Credits Canada 2026: Maximize Your R&D Refund",
  "seoDescription": "Maximize your 2026 SR&ED tax credit recovery: 35% refundable CCPC rate (up to $6M spend limit), 55% proxy overhead, provincial credits like Ontario OITC & Quebec CRIC, and audit defense.",
  "expectedIntent": "high",
  "reviewedBy": "Ashwani K.",
  "reviewerRole": "Authoritative Practitioner Review | FSI Digital",
  "lastVerified": "2026-07-01",
  "programStatus": "Open or rolling",
  "statusSummary": "Active Annual T2 Filing & 18-Month Statutory Claim Window",
  "decisionSummary": "SR&ED is Canada's largest non-dilutive R&D incentive, returning 35% refundable federal credits for qualifying CCPCs up to the expanded $6M annual expenditure limit alongside provincial R&D top-ups.",
  "shortAnswerQuestion": "How much can Canadian startups and manufacturers recover through SR&ED in 2026?",
  "shortAnswer": "Qualifying Canadian-Controlled Private Corporations (CCPCs) recover a 35% refundable federal Investment Tax Credit on up to $6 million of annual eligible R&D expenditures (for tax years starting on or after Dec 16, 2024; max $2.1M cash refund), plus a 55% Prescribed Proxy Amount for overhead and provincial stacks (Ontario 8% OITC + 3.5% ORDTC, BC 10%, Quebec 30% CRIC up to $1M). All claims face a strict 18-month post-fiscal-year-end deadline.",
  "verificationNotes": [
    "Exclusion: Foreign-performed engineering work, offshore contractors, routine software configuration, and sole proprietorships lacking incorporated tax status are ineligible for the CCPC refundable credit.",
    "Proxy Rate Check: CRA's Prescribed Proxy Amount multiplier is 55% of eligible SR&ED T4 salaries—not historical 65%/60% rates from pre-2014 tax years.",
    "Hard Cutoff: Form T661 and Schedule T2SCH31 must reach CRA within 18 months after fiscal year-end with zero extensions; routine filing at 6 months with your T2 speeds refund turnaround."
  ],
  "officialSources": [
    {
      "name": "CRA SR&ED Tax Incentive Program",
      "url": "https://www.canada.ca/en/revenue-agency/services/scientific-research-experimental-development-tax-incentive-program.html",
      "description": "Official CRA guidelines, Form T661 instructions, and eligibility policy documents. Prepared independently by FSI Digital."
    }
  ],
  "cta": {
    "eyebrow": "SR&ED & IRAP Strategy",
    "title": "Calculate Your Expected R&D Refund Stack",
    "description": "Model Canadian T4 salaries, Canadian subcontractors, IRAP grant deductions, and provincial tax credit stacking before T2 filing.",
    "buttonText": "Run SR&ED Refund Calculator",
    "href": "/calculator",
    "supportingPoints": [
      "55% Proxy overhead math",
      "CCPC $6M limit & taxable capital check",
      "18-month deadline compliance"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for SR&ED?",
      "answer": "Companies conducting routine commercial engineering (such as configuring standard SaaS/ERP tools or building boilerplate websites), businesses delegating R&D to offshore contractors outside Canada, and teams without dated, contemporaneous records of systematic experimentation."
    },
    {
      "question": "Did the CCPC expenditure limit really double from $3M to $6M?",
      "answer": "Yes. Federal modernization legislation (enacted for taxation years beginning on or after December 16, 2024) raised the annual CCPC enhanced expenditure limit for the 35% refundable credit from $3 million to $6 million and expanded the taxable-capital phase-out window to $15M–$75M."
    }
  ]
},
  '/blog/csbfp-canada-small-business-financing-program-government-grants': {
  "route": "/blog/csbfp-canada-small-business-financing-program-government-grants",
  "seoTitle": "CSBFP Canada Small Business Financing Program 2026: Loans Guide",
  "seoDescription": "Complete guide to CSBFP loans. Get up to $1.15M in government-backed financing for equipment, leaseholds, and working capital.",
  "expectedIntent": "high",
  "reviewedBy": "Funding Analyst",
  "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
  "lastVerified": "2026-06-28",
  "programStatus": "Open or rolling",
  "statusSummary": "Active Bank Intake & Government Guarantees",
  "decisionSummary": "The CSBFP provides government-backed bank loans up to $1.15M ($150K for working capital). Banks administer the loans under federal guarantee.",
  "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for CSBFP?",
  "shortAnswer": "While banks issue CSBFP loans, they evaluate applicants strictly on commercial viability and government compliance. Guided planning builds a lender-ready business case to guarantee approval.",
  "verificationNotes": [
    "Exclusion: Farming businesses and non-commercial entities do not qualify under CSBFP guidelines.",
    "Lifecycle Timeline: Bank underwriting and registration takes 4-8 weeks.",
    "Typical preparation: Collect docs (2-5 days), Application prep (1-3 weeks), Decision timeline (4-8 weeks)."
  ],
  "officialSources": [
    {
      "name": "ISED Canada Small Business Financing Program",
      "url": "https://ised-isde.canada.ca/site/canada-small-business-financing-program/en",
      "description": "Official program overview. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
    }
  ],
  "cta": {
    "eyebrow": "CSBFP Loan Strategy",
    "title": "Check Your CSBFP Capital Eligibility",
    "description": "Find out if you qualify for government-backed financing to fund equipment, leaseholds, or software.",
    "buttonText": "Start Free Assessment",
    "href": "/calculator",
    "supportingPoints": [
      "Asset type eligibility check",
      "Maximum loan limits",
      "Interest rate primer"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for CSBFP?",
      "answer": "Agricultural businesses (which have separate USDA/FCC routes), non-profit organizations, and companies seeking to refinance existing commercial debt."
    }
  ]
},
  '/blog/women-entrepreneurship-loan-fund-canada': {
  "route": "/blog/women-entrepreneurship-loan-fund-canada",
  "seoTitle": "Women Entrepreneurship Loan Fund (WELF) Canada 2026: Get Up to $50K",
  "seoDescription": "Apply for the WELF microloan program. Learn about the 51% majority women-ownership rule, low-interest microfinancing, and stacking with startup grants.",
  "expectedIntent": "high",
  "reviewedBy": "Funding Analyst",
  "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
  "lastVerified": "2026-06-28",
  "programStatus": "Open or rolling",
  "statusSummary": "Active Microloan Intake & Partner Networks",
  "decisionSummary": "WELF microloans provide up to $50,000 in low-interest financing with no personal collateral requirements for Canadian startups and SMEs majority-owned (51%+) by women.",
  "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for WELF?",
  "shortAnswer": "Intermediary delivery organizations handle WELF loan intakes. Guided planning helps align your business plan and cash flow projections with the intermediaries evaluation criteria to ensure quick approval.",
  "verificationNotes": [
    "Exclusion: Businesses not majority-owned (51%+) and actively managed by women do not qualify.",
    "Lifecycle Timeline: Intermediary screening and disbursement takes 4-8 weeks.",
    "Typical preparation: Collect docs (2-5 days), Application prep (1-3 weeks), Decision timeline (4-8 weeks)."
  ],
  "officialSources": [
    {
      "name": "ISED Women Entrepreneurship Strategy",
      "url": "https://ised-isde.canada.ca/site/women-entrepreneurship-strategy/en",
      "description": "Official WES guidelines. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
    }
  ],
  "cta": {
    "eyebrow": "WELF microloan",
    "title": "Find Stackable Women Business Grants",
    "description": "See if your women-owned business qualifies for microloans, mentoring, and stackable non-repayable grants.",
    "buttonText": "Check Eligibility Now",
    "href": "/calculator",
    "supportingPoints": [
      "WES ownership verification",
      "Microloan partner match",
      "Upskilling grant compatibility"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for WELF?",
      "answer": "Companies that lack a registered Canadian corporation, businesses with under 51% female ownership, or organizations unable to provide basic business plans."
    }
  ]
},
  '/blog/canada-agriculture-agrifood-grants-guide': {
  "route": "/blog/canada-agriculture-agrifood-grants-guide",
  "seoTitle": "Canada Agriculture & Agri-Food Grants 2026: $2.3B+ Guide",
  "seoDescription": "Apply for AAFC programs and AgriInnovate cost-shares. Build sustainable crop systems, access clean tech funding, and claim carbon offsets.",
  "expectedIntent": "medium",
  "reviewedBy": "Funding Analyst",
  "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
  "lastVerified": "2026-06-28",
  "programStatus": "Multiple active programs",
  "statusSummary": "Open AgriInnovate & Sustainable CAP Intakes",
  "decisionSummary": "Canadian agricultural operations can access federal AgriInnovate grants, cost-share programs under the Sustainable CAP, and agricultural clean technology funds.",
  "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for Agriculture?",
  "shortAnswer": "Agricultural grants have strict sustainability rules and environmental baseline requirements. Guided planning structures your project proposals to meet these compliance thresholds.",
  "verificationNotes": [
    "Exclusion: Hobby farms, non-registered operations, and projects with no sustainable transition are ineligible.",
    "Lifecycle Timeline: AgriInnovate expressions of interest take 6-10 weeks; CAP grants take 4-8 weeks.",
    "Typical preparation: Collect logs (2-5 days), Application prep (1-3 weeks), Decision timeline (8-16 weeks)."
  ],
  "officialSources": [
    {
      "name": "Agriculture and Agri-Food Canada (AAFC) Programs",
      "url": "https://agriculture.canada.ca/en/programs",
      "description": "Official directory of AAFC grants and cost-shares. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
    }
  ],
  "cta": {
    "eyebrow": "Agri Innovation Strategy",
    "title": "Analyze Your Agri-Funding Eligibility",
    "description": "See if your farming operation qualifies for AgriInnovate, CAP cost-shares, or clean tech funding.",
    "buttonText": "Evaluate Agriculture Grants",
    "href": "/calculator",
    "supportingPoints": [
      "AgriInnovate project sizing",
      "Sustainable CAP cost shares",
      "Clean tech adoption grants"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for agricultural grants?",
      "answer": "Unregistered hobby farms, projects that increase environmental emissions, and operations without matching capital."
    }
  ]
},
  '/blog/canada-regional-economic-development-grants-guide': {
  "route": "/blog/canada-regional-economic-development-grants-guide",
  "seoTitle": "Canada Regional Development Grants 2026: $2.8B Community Funding",
  "seoDescription": "Complete guide to RDA funding streams (FedDev, PacifiCan, PrairiesCan, ACOA). Find interest-free interest repayable contributions.",
  "expectedIntent": "medium",
  "reviewedBy": "Funding Analyst",
  "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
  "lastVerified": "2026-06-28",
  "programStatus": "Multiple active programs",
  "statusSummary": "Rolling RDA Business Scale-up Intakes",
  "decisionSummary": "Regional Development Agencies (RDAs) provide interest-free repayable contributions for business scale-up, automation, and clean tech adoption.",
  "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for RDAs?",
  "shortAnswer": "RDA applications require massive project dossiers, detailed financial models, and regional job creation evidence. Guided planning compiles these materials to guarantee interest-free capital approval.",
  "verificationNotes": [
    "Exclusion: Pre-revenue startups or businesses with no regional job creation plan are ineligible.",
    "Lifecycle Timeline: RDA full proposal review and funding decisions take 12-20 weeks.",
    "Typical preparation: Collect metrics (2-5 days), Application prep (2-3 weeks), Decision timeline (12-20 weeks)."
  ],
  "officialSources": [
    {
      "name": "Regional Development Agencies of Canada",
      "url": "https://www.canada.ca/en/secretariat-regional-development-agencies.html",
      "description": "Official directory. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
    }
  ],
  "cta": {
    "eyebrow": "RDA Scaling Strategy",
    "title": "Check Your Regional Scale-up Eligibility",
    "description": "See if your community expansion, automation, or clean tech project qualifies for interest-free loans.",
    "buttonText": "Evaluate Regional Grants",
    "href": "/calculator",
    "supportingPoints": [
      "FedDev/CED/PacifiCan alignment",
      "Interest-free repayable terms",
      "Job creation threshold match"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for RDA funding?",
      "answer": "Pre-revenue startups (under 3 years operating), retail businesses with no regional expansion, and businesses without audited financial histories."
    }
  ]
},
  '/blog/saskatchewan-small-business-grants-guide': {
  "route": "/blog/saskatchewan-small-business-grants-guide",
  "seoTitle": "Saskatchewan Small Business Grants 2026: $425M+ Growth Funding",
  "seoDescription": "Access Saskatchewan small business grants, tax incentives, and capital programs. Learn about ProductTech, wage subsidies, and regional support.",
  "expectedIntent": "medium",
  "reviewedBy": "Funding Analyst",
  "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
  "lastVerified": "2026-06-28",
  "programStatus": "Multiple active programs",
  "statusSummary": "Active Saskatchewan Tech & Growth Incentives",
  "decisionSummary": "Saskatchewan offers targeted support through the Saskatchewan Technology Startup Incentive (STSI), local upskilling grants, and capital cost-shares.",
  "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for Saskatchewan?",
  "shortAnswer": "Navigating provincial tax incentives (like STSI) requires strict investor accreditation and project scoping. Guided planning manages the application cycle for tax offsets and employee training subsidies.",
  "verificationNotes": [
    "Exclusion: Unincorporated businesses or those located outside Saskatchewan do not qualify.",
    "Lifecycle Timeline: STSI certifications take 2-4 weeks; Job Grants take 3-6 weeks.",
    "Typical preparation: Collect docs (2-5 days), Application prep (1-2 weeks), Decision timeline (4-8 weeks)."
  ],
  "officialSources": [
    {
      "name": "Saskatchewan Ministry of Trade and Export Development",
      "url": "https://www.saskatchewan.ca/government/government-structure/ministries/trade-and-export-development",
      "description": "Official portal. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
    }
  ],
  "cta": {
    "eyebrow": "Saskatchewan Funding Strategy",
    "title": "Analyze Saskatchewan Startup Incentives",
    "description": "See if your tech startup qualifies for the 45% angel tax credit or employee wage subsidies.",
    "buttonText": "Evaluate Saskatchewan Grants",
    "href": "/calculator",
    "supportingPoints": [
      "STSI angel tax credit alignment",
      "Canada-Saskatchewan Job Grant match",
      "Capital cost share programs"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for Saskatchewan business grants?",
      "answer": "Sole proprietors with no employees, organizations based in other provinces, and companies conducting routine operations with no growth projections."
    }
  ]
},
  '/blog/irap-industrial-research-assistance-program-government-grants': {
  "route": "/blog/irap-industrial-research-assistance-program-government-grants",
  "seoTitle": "IRAP Industrial Research Assistance Program Canada 2026 Guide",
  "seoDescription": "Learn how to qualify for NRC IRAP funding. Access salary subsidies, build ITA relationships, and stack with provincial R&D tax credits.",
  "expectedIntent": "high",
  "reviewedBy": "Funding Analyst",
  "reviewerRole": "Analyst Reviewed | Funding Intelligence Team",
  "lastVerified": "2026-06-28",
  "programStatus": "Open or rolling",
  "statusSummary": "Active ITA Intake & Rolling Proposal Submissions",
  "decisionSummary": "IRAP is Canada's premier technology development grant, reimbursing up to 80% of technical salaries for high-risk research projects.",
  "shortAnswerQuestion": "Why Companies Choose Guided Funding Planning for IRAP?",
  "shortAnswer": "Because IRAP is relationship-driven, a poor first impression with your ITA can end your application. Guided planning structures your project brief to clearly highlight technical risk and commercial scalability.",
  "verificationNotes": [
    "Exclusion: Companies with no technical payroll, no technological risk, or over 500 employees should not apply.",
    "Lifecycle Timeline: ITA matching takes 2-4 weeks; full proposal review and approval takes 4-8 weeks.",
    "Typical preparation: Collect docs (2-5 days), Application prep (1-3 weeks), Decision timeline (4-8 weeks)."
  ],
  "officialSources": [
    {
      "name": "NRC Industrial Research Assistance Program",
      "url": "https://nrc.canada.ca/en/support-technology-innovation/industrial-research-assistance-program",
      "description": "Official government portal for IRAP advisors and projects. This guide is independently prepared by FSI Digital and is not affiliated with any government agency."
    }
  ],
  "cta": {
    "eyebrow": "IRAP Pitch Strategy",
    "title": "Assess Your IRAP Project Readiness",
    "description": "Structure your technical research plan and prepare your project brief for ITA review.",
    "buttonText": "Evaluate IRAP Eligibility",
    "href": "/calculator",
    "supportingPoints": [
      "ITA pitch deck checklist",
      "Eligible salary cost review",
      "SR&ED compatibility"
    ]
  },
  "faq": [
    {
      "question": "Who should NOT apply for IRAP?",
      "answer": "SMEs conducting routine software engineering (e.g., standard web development), companies without Canadian-incorporated entities, or those lacking capital to match the co-funding requirements."
    }
  ]
},
  '/usa/minnesota': {
    route: '/usa/minnesota',
    seoTitle: '$10K–$2M Minnesota Small Business Grants (2026 Guide) — 8 Open Programs',
    seoDescription: 'Apply for Minnesota business grants: Job Creation Fund ($2M), Minnesota Investment Fund ($500K), and Launch MN ($35K). Check eligibility in 2 min.',
    expectedIntent: 'high',
    reviewedBy: REVIEWED_BY,
    reviewerRole: REVIEWER_ROLE,
    lastVerified: '2026-09-27',
    programStatus: 'Multiple active programs',
    statusSummary: 'Minnesota DEED manages a portfolio of state-backed grants, seed matching funds, and local development loans. These can often be stacked with federal SBIR/SBA programs.',
    decisionSummary: 'Minnesota companies should check DEED active windows and match programs based on stacking rules rather than applying for individual opportunities in isolation.',
    shortAnswerQuestion: 'What small business grants are available in Minnesota for 2026?',
    shortAnswer: 'Minnesota businesses can access up to $2,000,000 through the DEED Job Creation Fund, $500,000 in forgivable loans via the Minnesota Investment Fund (MIF), and up to $35,000 in pre-seed matching grants through Launch Minnesota. Tech startups also qualify for the 25% Angel Tax Credit.',
    verificationNotes: [
      'Minnesota Launch Grants match up to $35,000 for startup funding.',
      'SBA-backed local loans require physical presence within Minnesota.',
      'Always check the active application windows at MN DEED official portal.'
    ],
    officialSources: [
      {
        name: 'Minnesota Department of Employment and Economic Development (DEED)',
        url: 'https://mn.gov/deed/business/financing-business/',
        description: 'Official directory of Minnesota business financing and state grant resources.'
      },
      {
        name: 'Launch Minnesota',
        url: 'https://mn.gov/deed/business/financing-business/launch-mn/',
        description: 'State organization providing pre-seed matching grants up to $35,000 for technology startups.'
      }
    ],
    cta: {
      eyebrow: 'Minnesota Stacking Strategy',
      title: 'Analyze Minnesota DEED Pre-Screener Options',
      description: 'Check if your startup qualifies for Launch Minnesota matching grants or regional financing programs.',
      buttonText: 'Minnesota DEED Pre-Screener',
      href: '/portfolio?focus=tech-startup',
      supportingPoints: ['Launch MN matching limits', 'Minnesota DEED eligible cost divisions', 'Federal SBIR match schedules']
    },
    relatedPath: {
      currentPathTitle: "Minnesota Guide",
      nextStepTitle: "U.S. Technology Startup Funding Guide",
      nextStepLink: "/usa/technology-startup-grants",
      nextStepDescription: "Compare all federal SBIR/STTR agencies and state matching parameters.",
      stepType: "Comparison"
    },
    faq: [
      {
        question: "What is Launch Minnesota?",
        answer: "Launch Minnesota is a state initiative offering pre-seed business development grants of up to $35,000 to qualified Minnesota-based technology startups."
      },
      {
        question: "Can I stack federal SBIR with Minnesota state grants?",
        answer: "Yes. Launch Minnesota provides matching grants of up to $100,000 for Minnesota companies that have recently won federal SBIR or STTR Phase I awards."
      }
    ]
  },
  '/blog/canada-digital-ai-innovation-grants': {
    route: '/blog/canada-digital-ai-innovation-grants',
    seoTitle: 'Canada Digital & AI Innovation Grants 2026: Scale AI & BDC Alternatives',
    seoDescription: 'Access active Canadian digital transformation & AI grants. Compare Scale AI, NRC-IRAP, BDC LIFT, and post-CDAP financing parameters.',
    expectedIntent: 'high',
    reviewedBy: 'Funding Analyst',
    reviewerRole: 'Analyst Reviewed | Funding Intelligence Team',
    lastVerified: '2026-07-10',
    programStatus: 'Multiple active programs',
    statusSummary: 'Scale AI and NRC-IRAP Active; Both Federal CDAP Streams Closed',
    decisionSummary: 'Scale AI offers up to 50% matching co-investment for eligible AI supply-chain projects. With both federal CDAP grant streams closed, digital/AI adopters combine NRC-IRAP, SR&ED, and BDC LIFT/Technology loans.',
    shortAnswerQuestion: 'How can Canadian companies fund AI and digital adoption?',
    shortAnswer: 'SMEs can leverage Scale AI matching funds or NRC-IRAP contributions for proprietary AI development, while non-R&D software adoption shifts to BDC LIFT, BDC Technology Financing, and CSBFP loans (both federal CDAP grant streams closed to new applicants).',
    verificationNotes: [
      'Scale AI projects require collaboration with Canadian academic or industry consortium partners.',
      'Both federal CDAP streams (Boost Your Business Technology, closed Feb 19, 2024, and Grow Your Business Online) are closed to new applications.'
    ],
    officialSources: [
      {
        name: 'Scale AI Supercluster Portal',
        url: 'https://www.scaleai.ca/',
        description: 'Canada\'s artificial intelligence supercluster matching fund portal.'
      },
      {
        name: 'BDC CDAP Closure & LIFT Guidance',
        url: 'https://www.bdc.ca/en/special-support/cdap',
        description: 'Official BDC guidance confirming CDAP closure and active BDC technology alternatives.'
      }
    ],
    cta: {
      eyebrow: 'AI & Digital Stacking',
      title: 'Check AI Grant Eligibility',
      description: 'See if your technology roadmap qualifies for Scale AI co-investment, NRC-IRAP, or BDC financing.',
      buttonText: 'Evaluate Digital Grants',
      href: '/calculator',
      supportingPoints: ['Scale AI cost-share parameters', 'BDC LIFT & CSBFP financing (post-CDAP)', 'SR&ED R&D credit matching']
    },
    faq: [
      {
        question: "Is CDAP still accepting applications in 2026?",
        answer: "No. Both CDAP streams (Boost Your Business Technology, closed Feb 19, 2024, and Grow Your Business Online) are closed to new applicants. Pre-approved Boost holders finishing within contract deadlines may use existing BDC portal instructions; new applicants should consider BDC LIFT or CSBFP."
      }
    ],
    interactiveTool: "trl"
  },
  '/blog/canada-agri-food-technology-innovation-grants': {
    route: '/blog/canada-agri-food-technology-innovation-grants',
    seoTitle: 'Canada Agri-Food Tech Grants 2026: Sustainable CAP Guide',
    seoDescription: 'Access Canadian agricultural innovation grants. Learn about Sustainable CAP cost-share limits (up to 50% matching) and FCC financing.',
    expectedIntent: 'high',
    reviewedBy: 'Funding Analyst',
    reviewerRole: 'Analyst Reviewed | Funding Intelligence Team',
    lastVerified: '2026-07-12',
    programStatus: 'Multiple active programs',
    statusSummary: 'Sustainable CAP & AgriInnovate Intakes Open',
    decisionSummary: 'Agricultural innovation is funded via the federal AgriInnovate program (up to $5M interest-free loans) and provincial Sustainable CAP cost-share grants (35-50% matching).',
    shortAnswerQuestion: 'What agritech and agriculture grants are active in Canada?',
    shortAnswer: 'Canadian agriculture tech startups can access the federal AgriInnovate program for up to 50% matching ($10M cap) on commercializing new food automation systems, stacked with provincial Sustainable CAP grants for facilities or water conservation.',
    verificationNotes: [
      'Pre-revenue startups without matching commercial debt are generally excluded from AgriInnovate.',
      'Sustainable CAP programs require proof of environmental benefits or yield improvements.'
    ],
    officialSources: [
      {
        name: 'Agriculture and Agri-Food Canada',
        url: 'https://agriculture.canada.ca/',
        description: 'Official portal for federal AgriInnovate and Sustainable CAP programs.'
      }
    ],
    cta: {
      eyebrow: 'AgriTech Funding Stack',
      title: 'Analyze Agritech Grant Match Limits',
      description: 'Find out if your farming technology or food processing facility aligns with Sustainable CAP parameters.',
      buttonText: 'Evaluate AgriTech Grants',
      href: '/calculator',
      supportingPoints: ['AgriInnovate loan terms', 'Sustainable CAP cost-share limits', 'FCC venture debt alternatives']
    },
    faq: [
      {
        question: "Are vertical indoor farms eligible for agricultural grants?",
        answer: "Yes, vertical growing systems that prove significant water reduction or carbon offset metrics are highly competitive under Sustainable CAP streams."
      }
    ],
    interactiveTool: "checklist"
  },
  '/blog/canada-clean-technology-innovation-grants': {
    route: '/blog/canada-clean-technology-innovation-grants',
    seoTitle: 'Canada Clean Tech Grants 2026: Decarbonization Funding Guide',
    seoDescription: 'Complete guide to Canadian green energy & clean-tech grants. Compare SDTC, SIF Stream 5, and provincial carbon offset incentives.',
    expectedIntent: 'high',
    reviewedBy: 'Funding Analyst',
    reviewerRole: 'Analyst Reviewed | Funding Intelligence Team',
    lastVerified: '2026-07-15',
    programStatus: 'Open or rolling',
    statusSummary: 'Federal Green Funds & Net-Zero Matching Active',
    decisionSummary: 'Clean technology projects can access federal funding via the Strategic Innovation Fund (SIF) Stream 5, packed with provincial clean energy cost-shares and green building tax incentives.',
    shortAnswerQuestion: 'How can clean-tech companies fund green energy R&D?',
    shortAnswer: 'Startups building clean technologies or carbon-mitigation systems can stack federal SIF Stream 5 options with provincial carbon tax rebates, leveraging clean energy incentives to offset up to 75% of capital expenses.',
    verificationNotes: [
      'Standard environmental upgrades (e.g. basic solar panels) without R&D innovation do not qualify for SIF Stream 5.',
      'Total government assistance (stacking limit) is capped at 75% of total project costs.'
    ],
    officialSources: [
      {
        name: 'Strategic Innovation Fund (SIF)',
        url: 'https://www.canada.ca/en/innovation-science-economic-development/programs/strategic-innovation-fund.html',
        description: 'Official directory of SIF funding streams for net-zero and clean tech.'
      }
    ],
    cta: {
      eyebrow: 'Clean Tech Stacking',
      title: 'Assess Net-Zero Project Funding',
      description: 'Determine if your green technology project is eligible for federal SIF or provincial utility rebates.',
      buttonText: 'Clean Tech Pre-Screener',
      href: '/calculator',
      supportingPoints: ['SIF Stream 5 Net-Zero parameters', 'Provincial green cost-shares', 'Utility rebate limits']
    },
    faq: [
      {
        question: "Can I combine clean tech grants with standard utility rebates?",
        answer: "Yes. In most cases, municipal energy rebates can be stacked on top of provincial/federal clean-tech grants up to the 75% co-funding cap."
      }
    ],
    interactiveTool: "stacking"
  },
  '/blog/alberta-innovation-grants': {
    route: '/blog/alberta-innovation-grants',
    seoTitle: 'Alberta Business Grants & Tech Incentives (2026 Guide)',
    seoDescription: 'Find active Alberta government grants and startup incentives including the Alberta Innovates Venture Development Grant (replacing closed Vouchers), PrairiesCan, and wage subsidies.',
    expectedIntent: 'medium',
    reviewedBy: 'Funding Analyst',
    reviewerRole: 'Analyst Reviewed | Funding Intelligence Team',
    lastVerified: '2026-07-14',
    programStatus: 'Multiple active programs',
    statusSummary: 'Alberta Innovates Venture Development Grant & PrairiesCan Active (Legacy Vouchers Closed May 29, 2026)',
    decisionSummary: 'Alberta tech SMEs should pursue the consolidated Alberta Innovates Venture Development Grant (up to $150K, replacing closed Micro-Voucher, Voucher, and Digital Traction streams on May 29, 2026), stacked with PrairiesCan.',
    shortAnswerQuestion: 'What small business grants are available in Alberta?',
    shortAnswer: 'Following Alberta Innovates\' May 29, 2026 consolidation that closed legacy Micro-Voucher and Voucher streams, startups pursue the consolidated Venture Development Grant (up to $150K) alongside Canada-Alberta Job Grants and federal PrairiesCan funding.',
    verificationNotes: [
      'Alberta Innovates formally closed Micro-Voucher, Voucher, Digital Traction, and Product Demonstration intakes effective May 29, 2026, consolidating into the Venture Development Grant.',
      'SMEs must maintain active corporate registration in Alberta.'
    ],
    officialSources: [
      {
        name: 'Alberta Innovates',
        url: 'https://albertainnovates.ca/',
        description: 'Official provincial portal for the Venture Development Grant and active streams.'
      },
      {
        name: 'Prairies Economic Development Canada (PrairiesCan)',
        url: 'https://www.canada.ca/en/prairies-economic-development.html',
        description: 'Federal economic agency serving Alberta businesses.'
      }
    ],
    cta: {
      eyebrow: 'Alberta Growth Strategy',
      title: 'Analyze Alberta Grant Match Limits',
      description: 'Check your eligibility for the Alberta Innovates Venture Development Grant or PrairiesCan business funding.',
      buttonText: 'Evaluate Alberta Grants',
      href: '/calculator',
      supportingPoints: ['Venture Development Grant criteria', 'Canada-Alberta Job Grant rules', 'PrairiesCan scaling limits']
    },
    faq: [
      {
        question: "Are Alberta Innovates Innovation Vouchers still open?",
        answer: "No. Effective May 29, 2026, Alberta Innovates closed its legacy Micro-Voucher ($10K) and Innovation Voucher ($100K) streams and consolidated commercialization funding into the Venture Development Grant (up to $150,000)."
      }
    ],
    interactiveTool: "checklist"
  },
  '/blog/bc-small-business-grants-guide': {
    route: '/blog/bc-small-business-grants-guide',
    seoTitle: 'BC Small Business Grants 2026: Provincial & PacifiCan Guide',
    seoDescription: 'Access British Columbia business grants, tech vouchers, and PacifiCan loans. Compare Innovate BC Ignite and local hiring subsidies.',
    expectedIntent: 'medium',
    reviewedBy: 'Funding Analyst',
    reviewerRole: 'Analyst Reviewed | Funding Intelligence Team',
    lastVerified: '2026-07-12',
    programStatus: 'Open or rolling',
    statusSummary: 'Innovate BC & PacifiCan Funding Available',
    decisionSummary: 'BC companies can stack Innovate BC Ignite matching grants ($300K) with federal PacifiCan interest-free business scale-up financing.',
    shortAnswerQuestion: 'What business grants are available in British Columbia?',
    shortAnswer: 'BC startups can apply for Innovate BC Ignite grants for collaborative R&D ($300K cap) or use the BC Employer Training Grant to cover 80% of employee training expenses.',
    verificationNotes: [
      'BC Ignite requires a partnership with a BC university or research institution.',
      'PacifiCan programs require commercial traction and gross revenues.'
    ],
    officialSources: [
      {
        name: 'Innovate BC Portal',
        url: 'https://innovatebc.ca/',
        description: 'Official provincial organization funding BC innovation.'
      },
      {
        name: 'PacifiCan Economic Agency',
        url: 'https://www.canada.ca/en/pacific-economic-development.html',
        description: 'Federal scaling agency for British Columbia businesses.'
      }
    ],
    cta: {
      eyebrow: 'BC Funding Strategy',
      title: 'Evaluate BC Tech Vouchers',
      description: 'Determine if your BC-based startup qualifies for Ignite funding or PacifiCan scale-up loans.',
      buttonText: 'Evaluate BC Grants',
      href: '/calculator',
      supportingPoints: ['Innovate BC Ignite requirements', 'BC Employer Training Grant limits', 'PacifiCan scaling criteria']
    },
    faq: [
      {
        question: "What is the BC Employer Training Grant?",
        answer: "A provincial grant reimbursing up to 80% of training costs, up to $10,000 per employee, to help businesses upskill their local workforce."
      }
    ],
    interactiveTool: "checklist"
  }
};

function getRedirectedCtaHref(route: string, currentHref: string): string {
  const r = route.toLowerCase();

  // 1. High Ticket R&D / Enterprise routes -> route to strategy session /audit with custom focus
  if (r.includes('nih-sbir')) {
    return '/audit?focus=nih-sbir';
  }
  if (r.includes('nsf-sbir')) {
    return '/audit?focus=nsf-sbir';
  }
  if (r.includes('nasa-sbir')) {
    return '/audit?focus=nasa-sbir';
  }
  if (r.includes('dod-sbir')) {
    return '/audit?focus=dod-sbir';
  }
  if (r.includes('doe-sbir')) {
    return '/audit?focus=tech-startup'; // general tech startup or /audit
  }
  if (r.includes('usda-sbir')) {
    return '/audit?focus=tech-startup';
  }
  if (r.includes('irap')) {
    return '/audit?focus=irap';
  }
  if (r.includes('strategic-innovation-fund')) {
    return '/audit?focus=irap';
  }

  // 2. USA regional/state guides -> route to toolkit
  if (r.includes('/usa/') || r.includes('colorado')) {
    return '/products/toolkit';
  }

  // 3. Special target segments
  if (r.includes('women-entrepreneur')) {
    return '/audit?focus=women-entrepreneur';
  }
  if (r.includes('quebec')) {
    return '/audit?focus=quebec';
  }

  // 4. Canada regional / General guides -> route to Match Report
  return '/products/funding-match-report';
}

export function getPriorityResearchProfile(route: string): PriorityResearchProfile | null {
  const profile = profiles[route];
  if (!profile) return null;
  return {
    ...profile,
    cta: {
      ...profile.cta,
      href: getRedirectedCtaHref(route, profile.cta.href),
    },
  };
}

export function getPriorityResearchProfiles(): PriorityResearchProfile[] {
  return Object.keys(profiles).map((route) => getPriorityResearchProfile(route)!);
}
