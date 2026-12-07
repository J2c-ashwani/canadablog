export interface Guide {
  id: string
  title: string
  slug: string
  description: string
  category: 'USA' | 'Canada' | 'General'
  tags: string[]
  readTime: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  featured: boolean
  highlights: string[]
  lastUpdated: string
  // Added for AdSense/Page logic compliance
  categories?: string[]
  region?: string
  // Added for Quality Enrichment (Phase 5)
  metrics?: {
    label: string
    value: string
    description: string
    color: string
    iconName?: string // We will use string mapping in the component to avoid massive icon imports here if needed, or just standard icon mapping
  }[]
  expertTip?: {
    title: string
    content: string
    type: 'tip' | 'warning' | 'success'
  }
  content?: string // HTML content for the guide body
  // E-E-A-T "Short Answer" Strategy Fields (Phase 9)
  shortAnswer?: string;
  jumpLinks?: { title: string; id: string }[];
  eligibleCheck?: boolean;
  inlineCTA?: {
    title?: string;
    description: string;
    buttonText?: string;
    buttonLink?: string;
  };
  relatedLinks?: {
    href: string;
    title: string;
    description: string;
  }[];
}

export const guidesDatabase: Guide[] = [
  // USA Federal Guides
  {
    id: 'sba-application-process',
    title: 'SBA Grant Application Process: Complete Step-by-Step Guide',
    slug: 'sba-application-process',
    description: 'Master the SBA application process with our comprehensive guide. Learn requirements, document preparation, common mistakes, and insider tips for success.',
    category: 'USA',
    tags: ['SBA', 'Federal Grants', 'Small Business', 'Application Process'],
    readTime: '15 min',
    difficulty: 'Intermediate',
    featured: true,
    highlights: [
      'Step-by-step application walkthrough',
      'Required documents checklist',
      'Common mistakes to avoid',
      'Timeline and deadlines'
    ],
    relatedLinks: [
    { title: "Don", href: "/guides/apply-sbir-grants", description: "Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs...." },
    { title: "8(a) Program is a Game-Changer", href: "/guides/sba-growth-accelerator-fund-guide", description: "Guide to applying for SBA funding supporting business accelerators and incubators...." },
    { title: "Target ", href: "/guides/apply-alberta-business-grants", description: "Complete guide to Alberta provincial business funding and economic development programs...." }
  ],
  lastUpdated: '2025-10-14',
    metrics: [
      { label: 'Time', value: '30-90 Days', description: 'Approval timeline', color: 'text-blue-600', iconName: 'Clock' },
      { label: 'Credit', value: '640+', description: 'Min. Score (Preferred)', color: 'text-green-600', iconName: 'TrendingUp' },
      { label: 'Down Pmt', value: '10-20%', description: 'Equity injection', color: 'text-purple-600', iconName: 'PieChart' },
      { label: 'Guarantee', value: '75-85%', description: 'SBA backing', color: 'text-orange-600', iconName: 'Shield' }
    ],
    expertTip: {
      title: "The 'Credit Elsewhere' Test",
      type: 'warning',
      content: "The SBA will ONLY fund you if you <strong>cannot</strong> get a loan elsewhere on reasonable terms. You must prove you were rejected or couldn't get a standard bank loan first."
    },
    shortAnswer: "The SBA application takes 30-90 days. You need a 640+ credit score, 10-20% down payment, and proof you can't get a conventional loan. Start at SBA.gov/lender-match to find an approved lender.",
    jumpLinks: [
      { title: 'Requirements', id: 'requirements' },
      { title: 'Documents', id: 'documents' },
      { title: 'Timeline', id: 'timeline' },
      { title: 'Mistakes', id: 'mistakes' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need help with your SBA application? Our funding specialists guide you through every step.",
    }
  },
  {
    id: 'apply-federal-grants',
    title: 'How to Apply for USA Federal Grants',
    slug: 'apply-federal-grants',
    description: 'Complete step-by-step guide for navigating the US federal grant application process including Grants.gov registration and submission.',
    category: 'USA',
    tags: ['Federal Grants', 'USA', 'Government Funding'],
    readTime: '12 min',
    difficulty: 'Beginner',
    featured: true,
    highlights: [
      'Federal grant registration process',
      'Grants.gov navigation',
      'SAM.gov setup guide'
    ],
    relatedLinks: [
    { title: "Don", href: "/guides/apply-sbir-grants", description: "Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs...." },
    { title: "Regulatory Pathway Critical", href: "/guides/canada-aerospace-defence-funding-guide", description: "Access specialized funding for aerospace and defence industry projects...." },
    { title: "Technological Uncertainty is Key", href: "/guides/apply-women-entrepreneurship-strategy", description: "Comprehensive guide to accessing WES funding and resources for women entrepreneurs in Canada...." }
  ],
  lastUpdated: '2025-10-01',
    metrics: [
      { label: 'Platform', value: 'Grants.gov', description: 'Sole official source', color: 'text-blue-600', iconName: 'Globe' },
      { label: 'ID Required', value: 'UEI', description: 'Unique Entity ID (SAM)', color: 'text-green-600', iconName: 'Shield' },
      { label: 'Cost', value: 'Free', description: 'Never pay to apply', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Database', value: 'CFDA', description: 'Catalog of Federal Assist.', color: 'text-purple-600', iconName: 'BookOpen' }
    ],
    expertTip: {
      title: "Beware of 'Free Money' Scams",
      type: 'warning',
      content: "The US Government does not give 'free money' for personal debt or starting a business without strings attached. Real federal grants are for specific projects (Health, Science, Education). If someone asks for a fee to apply, it is a scam."
    },
    shortAnswer: "How to Apply for USA Federal Grants — Complete step-by-step guide for navigating the US federal grant application process including Grants.gov registration an",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }
  },
  {
    id: 'apply-sba-loans',
    title: 'SBA Loan Application Guide',
    slug: 'apply-sba-loans',
    description: 'Learn how to successfully apply for SBA loans including 7(a), 504, and microloan programs.',
    category: 'USA',
    tags: ['SBA', 'Loans', 'Small Business'],
    readTime: '14 min',
    difficulty: 'Intermediate',
    featured: true,
    highlights: [
      'SBA loan program comparison',
      'Eligibility requirements',
      'Document preparation guide'
    ],
    relatedLinks: [
    { title: "Know Your RDA", href: "/guides/apply-indigenous-rural-business-funding", description: "Specialized funding programs for Indigenous and rural businesses in Canada...." },
    { title: "Alberta Innovates is your First Stop", href: "/guides/apply-agriculture-agri-food-canada", description: "How to access federal funding for agriculture, agribusiness, and food processing...." },
    { title: "Call First, Apply Later", href: "/guides/irap-innovation-application-guide", description: "Strategic guide for accessing IRAP innovation funding and technical advisory services...." }
  ],
  lastUpdated: '2025-09-28',
    metrics: [
      { label: '7(a) Max', value: '$5M', description: 'General purpose', color: 'text-blue-600', iconName: 'DollarSign' },
      { label: '504 Max', value: '$5.5M', description: 'Real estate/equipment', color: 'text-green-600', iconName: 'Building' },
      { label: 'Microloan', value: '$50K', description: 'Small startups', color: 'text-purple-600', iconName: 'Zap' },
      { label: 'Guarantee', value: '75-90%', description: 'SBA backing', color: 'text-orange-600', iconName: 'Shield' }
    ],
    expertTip: {
      title: "Pick the Right SBA Program",
      type: 'tip',
      content: "Most people apply for 7(a) when they should use 504. If you need <strong>real estate or long-term equipment</strong> (10+ years), the 504 program offers better rates and longer terms."
    },
    shortAnswer: "SBA 7(a) loans go up to $5M with terms to 25 years, 504 loans up to $5.5M for real estate/equipment, and Microloans up to $50K. Start at SBA.gov/lender-match — you apply through an approved lender, not directly through the SBA.",
    jumpLinks: [
      { title: 'Loans', id: 'loans' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'Application', id: 'application' }, { title: 'FAQ', id: 'faq' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Not sure which SBA program fits? Our funding specialists match you to the right opportunity.",
    }
  },
  {
    id: 'sbir-research-grants-guide',
    title: 'How to Apply for SBIR Research Grants',
    slug: 'sbir-research-grants-guide',
    description: 'Complete guide to applying for Small Business Innovation Research (SBIR) Phase I & II grants.',
    category: 'USA',
    relatedLinks: [
    { title: "STTR Needs a Research Partner", href: "/guides/apply-small-business-grants", description: "General guide for applying to federal small business grant programs and competitions...." },
    { title: "The ITA Relationship is Key", href: "/guides/sred-application-guide", description: "How to claim Scientific Research & Experimental Development tax credits in Canada...." },
    { title: "Defence Contracts = Long Sales Cycle", href: "/guides/canada-manufacturing-funding-guide", description: "Funding programs for manufacturing modernization, automation, and expansion...." }
  ],
  lastUpdated: '2025-01-20',
    readTime: '15 min read',
    tags: ['SBIR', 'Research', 'Innovation', 'Technology'],
    difficulty: 'Advanced',
    featured: true,
    metrics: [
      { label: 'Funding', value: '$50K - $1.7M', description: 'Phase I & II Combined', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Success Rate', value: '15-50%', description: 'Per Phase', color: 'text-blue-600', iconName: 'TrendingUp' },
      { label: 'Timeline', value: '6-9 Months', description: 'Application to Award', color: 'text-orange-600', iconName: 'Clock' },
      { label: 'Equity', value: '0%', description: 'Non-dilutive', color: 'text-purple-600', iconName: 'PieChart' }
    ],
    expertTip: {
      title: "Don't Miss the SAM.gov Deadline",
      type: 'warning',
      content: "Register on SAM.gov at least 4 weeks before you plan to submit. It's free, but processing times can be slow, and it is the #1 reason startups miss the submission window."
    },
    highlights: [
      'SBIR Phase I & II process',
      'Technical proposal writing',
      'Commercialization planning'
    ],
    shortAnswer: "How to Apply for SBIR Research Grants — Complete guide to applying for Small Business Innovation Research (SBIR) Phase I & II grants.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Our SBIR specialists help tech startups secure non-dilutive R&D funding with proven proposal strategies.",
    }
  },
  {
    id: 'apply-sbir-grants',
    title: 'How to Apply for SBIR/STTR Grants',
    slug: 'apply-sbir-grants',
    description: 'Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs.',
    category: 'USA',
    tags: ['SBIR', 'STTR', 'Research', 'Technology'],
    readTime: '16 min',
    difficulty: 'Advanced',
    featured: false,
    highlights: [
      'SBIR vs STTR differences',
      'Proposal requirements',
      'Budget preparation'
    ],
    relatedLinks: [
    { title: "BDC Women Loan Advantages", href: "/guides/canada-digital-ai-funding-guide", description: "Funding opportunities for digital transformation and AI development projects...." },
    { title: "Provincial Manufacturing Grants", href: "/guides/canada-agri-food-funding-guide", description: "Complete funding guide for agriculture and food processing businesses...." },
    { title: "Know Your RDA", href: "/guides/apply-indigenous-rural-business-funding", description: "Specialized funding programs for Indigenous and rural businesses in Canada...." }
  ],
  lastUpdated: '2025-09-20',
    metrics: [
      { label: 'Phase I', value: '$150-250K', description: 'Feasibility', color: 'text-blue-600', iconName: 'Zap' },
      { label: 'Phase II', value: '$1-1.5M', description: 'Development', color: 'text-green-600', iconName: 'Rocket' },
      { label: 'STTR', value: 'Requires', description: 'Research partner', color: 'text-purple-600', iconName: 'Users' },
      { label: 'Rate', value: '<15%', description: 'Success rate', color: 'text-red-600', iconName: 'Target' }
    ],
    expertTip: {
      title: "STTR Needs a Research Partner",
      type: 'warning',
      content: "SBIR is for solo companies. <strong>STTR requires a partnership</strong> with a university or research institution. Don't apply to STTR unless you already have that MOU signed."
    },
    shortAnswer: "How to Apply for SBIR/STTR Grants — Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Our SBIR specialists help tech startups secure non-dilutive R&D funding with proven proposal strategies.",
    }
  },
  {
    id: 'apply-small-business-grants',
    title: 'Small Business Grants Application Guide',
    slug: 'apply-small-business-grants',
    description: 'General guide for applying to federal small business grant programs and competitions.',
    category: 'USA',
    tags: ['Small Business', 'Grants', 'Federal'],
    readTime: '10 min',
    difficulty: 'Beginner',
    featured: false,
    highlights: [
      'Finding grant opportunities',
      'Basic eligibility criteria',
      'Application best practices'
    ],
    relatedLinks: [
    { title: "Don", href: "/guides/apply-sbir-grants", description: "Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs...." },
    { title: "WES is an Ecosystem, Not a Program", href: "/guides/women-entrepreneurship-fund-guide", description: "How to apply for direct funding through the Women Entrepreneurship Fund...." },
    { title: "Federal Grants Are Project-Based", href: "/guides/apply-minority-grants", description: "How to access grants and funding specifically for minority-owned businesses in the USA...." }
  ],
  lastUpdated: '2025-10-05',
    metrics: [
      { label: 'Grants.gov', value: '1000+', description: 'Active opportunities', color: 'text-blue-600', iconName: 'Search' },
      { label: 'Avg Award', value: '$50-500K', description: 'Typical range', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Success', value: '10-30%', description: 'Approval rate', color: 'text-orange-600', iconName: 'TrendingUp' },
      { label: 'Time', value: '3-12 mo', description: 'Application to award', color: 'text-purple-600', iconName: 'Clock' }
    ],
    expertTip: {
      title: "Federal Grants Are Project-Based",
      type: 'warning',
      content: "The federal government does NOT give grants for 'starting a business' or 'paying off debt.' Federal grants fund <strong>specific projects</strong> (R&D, community programs, education). Check eligibility carefully."
    },
    shortAnswer: "Search Grants.gov for 1000+ active federal grant opportunities ($50K-$500K typical). Federal grants fund specific projects, not general business expenses. Approval takes 3-12 months with a 10-30% success rate.",
    jumpLinks: [
      { title: 'Find Grants', id: 'find-grants' },
      { title: 'Eligibility', id: 'eligibility' },
      { title: 'Application', id: 'application' },
      { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Overwhelmed by Grants.gov? Our team pre-qualifies opportunities for your business type and handles the application process.",
    }
  },
  {
    id: 'apply-minority-grants',
    title: 'Minority Business Grants Application Guide',
    slug: 'apply-minority-grants',
    description: 'How to access grants and funding specifically for minority-owned businesses in the USA.',
    category: 'USA',
    tags: ['Minority Business', 'Diversity', 'Federal'],
    readTime: '12 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Minority business certification',
      'MBDA programs',
      'Set-aside opportunities'
    ],
    relatedLinks: [
    { title: "Target ", href: "/guides/apply-alberta-business-grants", description: "Complete guide to Alberta provincial business funding and economic development programs...." },
    { title: "Provincial Manufacturing Grants", href: "/guides/canada-agri-food-funding-guide", description: "Complete funding guide for agriculture and food processing businesses...." },
    { title: "EDC + CanExport Stack", href: "/guides/nserc-research-grants-guide", description: "How to apply for Natural Sciences and Engineering Research Council grants...." }
  ],
  lastUpdated: '2025-09-18',
    metrics: [
      { label: 'MBDA', value: 'Free', description: 'Business centers', color: 'text-green-600', iconName: 'Building' },
      { label: '8(a)', value: '9 Years', description: 'Program duration', color: 'text-blue-600', iconName: 'Clock' },
      { label: 'Set-Aside', value: '5%', description: 'Federal contracting goal', color: 'text-purple-600', iconName: 'Target' },
      { label: 'Certification', value: 'Required', description: 'MBE/DBE status', color: 'text-orange-600', iconName: 'Award' }
    ],
    expertTip: {
      title: "8(a) Program is a Game-Changer",
      type: 'success',
      content: "The SBA 8(a) Business Development Program provides <strong>9 years of sole-source federal contracts</strong> and mentorship. It's competitive to get in, but worth the effort for minority entrepreneurs."
    },
    shortAnswer: "The SBA 8(a) Business Development Program provides 9 years of contracting preferences, mentorship, and technical assistance. MBE certification also unlocks MBDA grants, HUBZone preferences, and state-level minority set-aside contracts worth billions annually.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }
  },
  {
    id: 'sba-growth-accelerator-fund-guide',
    title: 'SBA Growth Accelerator Fund Application Guide',
    slug: 'sba-growth-accelerator-fund-guide',
    description: 'Guide to applying for SBA funding supporting business accelerators and incubators.',
    category: 'USA',
    tags: ['SBA', 'Accelerator', 'Incubator'],
    readTime: '11 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Accelerator eligibility',
      'Program requirements',
      'Impact measurement'
    ],
    relatedLinks: [
    { title: "SDTC Environmental Impact", href: "/guides/canada-digital-ai-funding-guide", description: "Funding opportunities for digital transformation and AI development projects...." },
    { title: "Technological Uncertainty is Key", href: "/guides/apply-women-entrepreneurship-strategy", description: "Comprehensive guide to accessing WES funding and resources for women entrepreneurs in Canada...." },
    { title: "Federal Grants Are Project-Based", href: "/guides/apply-minority-grants", description: "How to access grants and funding specifically for minority-owned businesses in the USA...." }
  ],
  lastUpdated: '2025-09-15',
    metrics: [
      { label: 'Prize', value: '$50K-200K', description: 'Cash prizes', color: 'text-green-600', iconName: 'Award' },
      { label: 'Focus', value: 'STEM/R&D', description: 'Underserved groups', color: 'text-blue-600', iconName: 'Users' },
      { label: 'Equity', value: '0%', description: 'It\'s a prize', color: 'text-purple-600', iconName: 'PieChart' },
      { label: 'Tracks', value: '2 Stages', description: 'Stage 1 & 2', color: 'text-orange-600', iconName: 'Rocket' }
    ],
    expertTip: {
      title: "Verify Eligibility First",
      type: 'warning',
      content: "This is for <strong>organizations supporting startups</strong>, not startups themselves. Accelerators, incubators, and non-profits are the applicants."
    },
    shortAnswer: "The SBA Growth Accelerator Fund Competition awards $50,000 prizes to accelerators and incubators serving underrepresented entrepreneurs. Winners receive cash plus technical assistance — no equity taken, no matching funds required.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Not sure which SBA program fits? Our funding specialists match you to the right opportunity.",
    }
  },
  {
    id: 'federal-grants-application-tips',
    title: 'Federal Grant Application Tips & Best Practices',
    slug: 'federal-grants-application-tips',
    description: 'Expert tips and strategies for writing winning federal grant applications.',
    category: 'USA',
    tags: ['Federal', 'Grant Writing', 'Tips'],
    readTime: '13 min',
    difficulty: 'Intermediate',
    featured: true,
    highlights: [
      'Writing persuasive proposals',
      'Budget justification strategies',
      'Review criteria understanding'
    ],
    relatedLinks: [
    { title: "Industry Partnerships Boost Success", href: "/guides/apply-regional-development-agencies", description: "Access funding through Canada\\..." },
    { title: "Call First, Apply Later", href: "/guides/irap-innovation-application-guide", description: "Strategic guide for accessing IRAP innovation funding and technical advisory services...." },
    { title: "The ITA Relationship is Key", href: "/guides/sred-application-guide", description: "How to claim Scientific Research & Experimental Development tax credits in Canada...." }
  ],
  lastUpdated: '2025-10-08',
    metrics: [
      { label: 'Rejection', value: 'Generic', description: 'Most common reason', color: 'text-red-600', iconName: 'AlertTriangle' },
      { label: 'Format', value: 'Strict', description: 'Follow font/margin rules', color: 'text-blue-600', iconName: 'CheckCircle' },
      { label: 'Budget', value: 'Real', description: 'Justify every dollar', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Review', value: 'Peers', description: 'Scored by experts', color: 'text-purple-600', iconName: 'Users' }
    ],
    expertTip: {
      title: "Answer the 'So What?'",
      type: 'tip',
      content: "Don't just describe <em>what</em> you will do. Explain <em>why it matters</em>. If your project succeeds, who benefits? How does the taxpayer get a return on investment?"
    },
    shortAnswer: "Federal Grant Application Tips & Best Practices — Expert tips and strategies for writing winning federal grant applications.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }
  },
  {
    id: 'apply-doe-clean-energy-grants',
    title: 'Department of Energy Clean Energy Grants Guide',
    slug: 'apply-doe-clean-energy-grants',
    description: 'How to apply for DOE funding for clean energy and sustainability projects.',
    category: 'USA',
    tags: ['DOE', 'Clean Energy', 'Sustainability'],
    readTime: '14 min',
    difficulty: 'Advanced',
    featured: false,
    highlights: [
      'DOE funding programs',
      'Technical proposal requirements',
      'Energy impact metrics'
    ],
    relatedLinks: [
    { title: "STTR Needs a Research Partner", href: "/guides/apply-small-business-grants", description: "General guide for applying to federal small business grant programs and competitions...." },
    { title: "WES is an Ecosystem, Not a Program", href: "/guides/women-entrepreneurship-fund-guide", description: "How to apply for direct funding through the Women Entrepreneurship Fund...." },
    { title: "Focus on Economic Impact", href: "/guides/women-entrepreneurship-loan-fund-guide", description: "Access low-interest loans through the Women Entrepreneurship Loan Fund program...." }
  ],
  lastUpdated: '2025-09-12',
    metrics: [
      { label: 'Funding', value: '$100M+', description: 'Clean energy pool', color: 'text-green-600', iconName: 'Leaf' },
      { label: 'Focus', value: 'CleanTech', description: 'Renewable energy', color: 'text-blue-600', iconName: 'Zap' },
      { label: 'Type', value: 'R&D', description: 'Research projects', color: 'text-purple-600', iconName: 'Lightbulb' },
      { label: 'Timeline', value: 'Rolling', description: 'Various deadlines', color: 'text-orange-600', iconName: 'Clock' }
    ],
    expertTip: {
      title: "DOE Favors National Labs Partnerships",
      type: 'tip',
      content: "DOE grants have <strong>higher success rates</strong> when you partner with a National Laboratory (like Argonne, NREL, or Sandia). They provide technical expertise and credibility."
    },
    shortAnswer: "The DOE distributes $30B+ annually for clean energy R&D. ARPA-E funds high-risk breakthrough projects ($500K-$10M), while the Loan Programs Office offers loan guarantees up to $40B for commercial-scale deployment of proven technologies.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Our clean tech funding specialists help you access the right environmental and energy grant programs.",
    }
  },
  {
    id: 'california-loan-guarantee-guide',
    title: 'California Small Business Loan Guarantee Program Guide (IBank SBLGP & CalCAP)',
    slug: 'california-loan-guarantee-guide',
    description: 'Authoritative 2026 guide to California IBank Small Business Loan Guarantee Program (loans up to $20M, up to 80% / $5M state guarantee) and CalCAP SSBCI Collateral Support.',
    category: 'USA',
    tags: ['California', 'IBank SBLGP', 'CalCAP SSBCI', 'Loan Guarantee'],
    readTime: '12 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'IBank SBLGP: Up to 80% guarantee (max $5M on $20M loans)',
      'CalCAP / SSBCI Collateral Support up to $20M transactions',
      'Financial Development Corporation (FDC) lender workflow'
    ],
    relatedLinks: [
      { title: "SBA 7(a) & 504 Loan Guide", href: "/guides/apply-sba-loans", description: "Compare California state guarantees against SBA 7(a) working capital and CDC/504 real-estate financing." },
      { title: "US Small Business Grants Strategy", href: "/guides/apply-small-business-grants", description: "Pair bankable guaranteed debt with non-dilutive federal and state grant programs." },
      { title: "Federal Grants Application Process", href: "/guides/apply-federal-grants", description: "Complete walkthrough for SAM.gov UEI validation and Grants.gov Workspace submissions." },
      { title: "California Clean Energy Funding", href: "/programs/ca-clean-energy", description: "Explore CEC CalSEED, FPIP, CARB HVIP vouchers, and IBank Climate Catalyst financing." }
    ],
    lastUpdated: '2026-07-01',
    metrics: [
      { label: 'Max Guarantee', value: 'Up to $5M', description: 'Up to 80% loss coverage', color: 'text-green-600', iconName: 'Shield' },
      { label: 'Max Loan Size', value: 'Up to $20M', description: 'SBLGP & CalCAP SSBCI cap', color: 'text-blue-600', iconName: 'DollarSign' },
      { label: 'Delivery Channel', value: 'Regional FDCs', description: 'Nonprofit guarantee corp partners', color: 'text-purple-600', iconName: 'Award' },
      { label: 'Jurisdiction', value: 'California', description: 'Approved partner lenders', color: 'text-orange-600', iconName: 'MapPin' }
    ],
    expertTip: {
      title: "Apply Through Your Bank or CDFI—Not Directly to IBank",
      type: 'tip',
      content: "Business owners do <strong>not</strong> submit applications directly to California IBank in Sacramento. You apply to a participating commercial bank or mission-driven CDFI, which underwrites your deal and partners with a regional Financial Development Corporation (FDC) to attach the state guarantee."
    },
    shortAnswer: "The California Infrastructure and Economic Development Bank (IBank) Small Business Loan Guarantee Program (SBLGP) backs bank and CDFI loans of up to $20 million with a state guarantee of up to 80% of the lender's principal exposure (capped at $5 million in guarantee coverage), supplemented by CPCFA's CalCAP Collateral Support program under federal SSBCI funding.",
    jumpLinks: [
      { title: 'Program Caps', id: 'loans' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'FDC Application Workflow', id: 'application' }, { title: 'FAQ', id: 'faq' }
    ],
    content: `
      <div class="not-prose bg-slate-900 text-white rounded-2xl p-6 mb-8">
        <p class="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">Practitioner Credit Guide • Reviewed by Ashwani K.</p>
        <p class="text-slate-200 text-base leading-7">When California banks decline a viable expansion because of short operating history, thin collateral margins, or leasehold-heavy capital budgets, business owners rarely fail because of cash-flow math—they fail on bank collateral ratios. California solves that gap through two distinct state-backed credit enhancement engines: <strong>IBank's Small Business Loan Guarantee Program (SBLGP)</strong> and the State Treasurer's <strong>CalCAP / SSBCI Collateral Support Program</strong>.</p>
      </div>

      <h2 id="loans">1. Understanding California SBLGP vs. CalCAP SSBCI Limits</h2>
      <p>Outdated blog summaries still quote legacy $1.25M or $2.5M loan ceilings from earlier program cycles. Under current California Small Business Finance Center and federal State Small Business Credit Initiative (SSBCI) rules, participating lenders operate with significantly broader capacity:</p>
      <ul>
        <li><strong>IBank Small Business Loan Guarantee Program (SBLGP):</strong> Supports total loans or lines of credit up to <strong>$20 million</strong>. IBank guarantees up to <strong>80% of eligible principal loss</strong> up to a maximum state guarantee of <strong>$5 million per borrower</strong>, typically running up to a 7-year guarantee term (even on longer-amortized commercial facilities).</li>
        <li><strong>CalCAP for Small Business (Loan Loss Reserve):</strong> Administered by the California Pollution Control Financing Authority (CPCFA), CalCAP creates a pledged pooled cash reserve with the lender for enrolled loans, ideal for smaller working-capital, equipment, or clean-fleet financing tiers.</li>
        <li><strong>CalCAP / SSBCI Collateral Support Program:</strong> Instead of promising post-default reimbursement later, Collateral Support deposits actual pledged state cash with the participating lender at loan closing (supporting transaction sizes scaling up to <strong>$20 million</strong>), directly filling appraisal shortfalls on equipment, real estate, or contract receivables.</li>
        <li><strong>Jump Start MicroLoan Program:</strong> Companion CDFI-delivered technical assistance and guarantees ranging from <strong>$500 to $10,000</strong> tailored specifically for underserved, women-owned, veteran, and low-to-moderate income California founders establishing first commercial credit.</li>
      </ul>

      <h2 id="eligibility">2. Strict Statutory Eligibility &amp; Geographic Qualification</h2>
      <p>Both SBLGP and CalCAP target productive operating businesses creating or retaining California payroll—not passive investment shelters:</p>
      <ul>
        <li><strong>SBA Small Business Definition &amp; Headcount:</strong> Generally up to 750 employees for state-funded guarantee tracks (and up to 500–750 employees depending on specific SSBCI tranche rules), operated for profit (nonprofits may qualify under specialized SBLGP carve-outs) in good standing with the California Secretary of State and Franchise Tax Board.</li>
        <li><strong>California Nexus Requirement:</strong> Business operations, jobs funded, and primary collateral assets must generate direct economic impact inside California.</li>
        <li><strong>Credit Turndown or Enhancement Need:</strong> The participating lender documents why conventional unenhanced credit would not be approved on comparable terms without the state guarantee or collateral deposit—for instance, tenant improvements with low liquidation value, seasonal agricultural concentration, or post-launch revenue under two full tax years.</li>
        <li><strong>Ineligible Activities:</strong> Passive real estate holding for speculation, pyramid schemes, adult entertainment, predatory lending, gambling, and purely lobbying organizations are excluded under state and Treasury SSBCI rules.</li>
      </ul>

      <h2 id="application">3. How the Financial Development Corporation (FDC) Workflow Works</h2>
      <p>A common tactical mistake is emailing IBank in Sacramento hoping for direct underwriting. SBLGP runs through certified nonprofit <strong>Financial Development Corporations (FDCs)</strong> embedded statewide across California's regions (Bay Area, Los Angeles / Southern California, Central Valley, Inland Empire, Sacramento, San Diego, and Rural/Coastal networks). Execute the process in this order:</p>
      <ol>
        <li><strong>Confirm a Participating CDFI or Community Bank First:</strong> Not every national branch officer is enrolled in SBLGP or CalCAP. Approach mission-driven California CDFIs (such as Pacific Coast Regional, TMC Financing, CDC Small Business Finance, Main Street Launch, Working Solutions, or Valley Small Business Development Corp.) or enrolled regional commercial banks.</li>
        <li><strong>Assemble a Bank-Grade Credit File Before Intake:</strong> Bring two years of corporate and personal tax returns (or projections + signed contracts for startups under 24 months), current interim P&amp;L and balance sheet within 90 days, an itemized Use of Funds quote, Personal Financial Statements (PFS) for 20%+ owners, and a brief narrative explaining job retention or California expansion impact.</li>
        <li><strong>Joint Lender + FDC Guarantee Issuance:</strong> Once your lender's internal credit committee approves the deal <em>contingent</em> on the state guarantee, the loan officer submits the guarantee request to the regional FDC (often turning around credit-enhanced approvals in 2–4 weeks), executes fee disclosures, and funds closing.</li>
      </ol>

      <h3>Cost vs. SBA 7(a): Choosing the Right Guarantee Engine</h3>
      <p>Unlike SBA 7(a) loans capped at $5 million maximum total loan size—which carry mandatory federal guarantee fees tied to loan maturity and require extensive franchise/affiliation documentation—California SBLGP lets participating banks insure loans up to $20 million (up to $5M guaranteed exposure) with competitive FDC administrative guarantee fees, faster regional turnaround, and the flexibility to wrap working-capital lines of credit alongside equipment purchases. However, borrowers seeking 10- to 25-year owner-occupied commercial real estate amortization often achieve lower monthly debt service by pairing an <a href="/guides/apply-sba-loans">SBA 504 CDC debenture</a> with California CalCAP Collateral Support where secondary bridging is needed.</p>

      <h2 id="faq">4. Common Practitioner Mistakes That Stall California Loan Closings</h2>
      <ul>
        <li><strong>Letting Secretary of State or FTB Filings Lapse:</strong> An \"FTB Suspended\" entity notice freezes guarantee issuance at closing regardless of strong cash flow. Pull a fresh Statement of Information before submitting.</li>
        <li><strong>Underestimating Environmental Clearance for Real Estate Deals:</strong> Gas stations, auto shops, dry cleaners, and older light-industrial parcels require Phase I Environmental Site Assessments prior to FDC sign-off.</li>
        <li><strong>Unclear Use of Funds Mixing Personal Refinancing:</strong> SSBCI-funded guarantees prohibit bailing out unrelated unperfected insider debt or funding speculative equity buyouts without productive job/capacity justification.</li>
      </ul>

      <h3>5. Document Vault Before Calling a California FDC Partner</h3>
      <p>Prepare one unified PDF binder before booking your first lender consultation so FDC review clears inside two to three weeks instead of dragging across quarters:</p>
      <ul>
        <li><strong>Corporate Good Standing Packet:</strong> California Articles of Organization/Incorporation, active Statement of Information, EIN confirmation (CP 575), Bylaws or Operating Agreement listing every 20%+ member, and active city business tax certificate.</li>
        <li><strong>Financial &amp; Tax Alignment:</strong> Three years of federal and California Form 100/568 corporate returns (where operating), YTD Profit &amp; Loss and Balance Sheet dated within 60 days, and Personal Financial Statements (SBA Form 413 style) plus three years personal 1040 returns for 20%+ owners.</li>
        <li><strong>Use-of-Funds Proof &amp; Job Narrative:</strong> Vendor pro-forma invoices for machinery/leasehold buildouts, commercial lease draft (confirming landlord consent for UCC filings), and a 1-page California jobs retained/created schedule tied to your regional Economic Development priority.</li>
      </ul>
    `,
    eligibleCheck: true,
    inlineCTA: {
      description: "Compare California SBLGP/CalCAP partner debt with non-dilutive state clean-energy, training, and R&D grants.",
      buttonText: "Check California Eligibility",
      buttonLink: "/calculator"
    }
  },

  // Canada Federal Guides
  {
    id: 'apply-strategic-innovation-fund',
    title: 'Strategic Innovation Fund Application Guide',
    slug: 'apply-strategic-innovation-fund',
    description: 'How to apply for large-scale innovation funding through Canada\'s Strategic Innovation Fund.',
    category: 'Canada',
    tags: ['SIF', 'Innovation', 'Large Projects'],
    readTime: '20 min',
    difficulty: 'Advanced',
    featured: true,
    highlights: [
      'Multi-million dollar funding',
      'Project eligibility criteria',
      'Partnership requirements'
    ],
    relatedLinks: [
    { title: "Answer the ", href: "/guides/apply-doe-clean-energy-grants", description: "How to apply for DOE funding for clean energy and sustainability projects...." },
    { title: "Verify Eligibility First", href: "/guides/federal-grants-application-tips", description: "Expert tips and strategies for writing winning federal grant applications...." },
    { title: "It", href: "/guides/canada-cleantech-funding-guide", description: "Access clean technology funding programs across federal and provincial levels...." }
  ],
  lastUpdated: '2025-09-20',
    metrics: [
      { label: 'Min Project', value: '$10 Million', description: 'Target project size', color: 'text-blue-600', iconName: 'Target' },
      { label: 'Funding Type', value: 'Contribution', description: 'Repayable & Non-repay', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Duration', value: 'Multi-year', description: 'Long-term partnership', color: 'text-purple-600', iconName: 'Clock' },
      { label: 'Sectors', value: 'All Industrial', description: 'Technology focus', color: 'text-orange-600', iconName: 'Factory' }
    ],
    expertTip: {
      title: "SIF is for 'Market Movers'",
      type: 'warning',
      content: "The Strategic Innovation Fund (SIF) is not for early-stage startups. It is designed for massive projects that create hundreds of jobs. If you are requesting less than $10M, look at <strong>IRAP</strong> or <strong>Regional Agencies</strong> instead."
    },
    shortAnswer: "SIF provides repayable and non-repayable contributions for large-scale projects over $10M. It prioritizes AI, clean tech, and biomanufacturing. Applications require a 3-year business plan and proof of economic benefit — approval takes 6-12 months.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }
  },
  {
    id: 'apply-irap-grants',
    title: 'How to Apply for IRAP Innovation Grants',
    slug: 'apply-irap-grants',
    description: 'Complete guide to applying for Industrial Research Assistance Program funding in Canada.',
    category: 'Canada',
    tags: ['IRAP', 'Innovation', 'Technology'],
    readTime: '14 min',
    difficulty: 'Intermediate',
    featured: true,
    highlights: [
      'IRAP eligibility requirements',
      'Application process timeline',
      'Advisory services access'
    ],
    relatedLinks: [
    { title: "Pick the Right SBA Program", href: "/guides/sbir-research-grants-guide", description: "Complete guide to applying for Small Business Innovation Research (SBIR) Phase I & II grants...." },
    { title: "SBA Grant Application Process: Complete Step-by-Step Guide", href: "/guides/sba-application-process", description: "Master the SBA application process with our comprehensive guide. Learn requirements, document preparation, common mistak..." },
    { title: "Alberta Innovates is your First Stop", href: "/guides/apply-agriculture-agri-food-canada", description: "How to access federal funding for agriculture, agribusiness, and food processing...." }
  ],
  lastUpdated: '2025-10-05',
    metrics: [
      { label: 'Salary Coverage', value: 'Up to 80%', description: 'For technical staff', color: 'text-green-600', iconName: 'Users' },
      { label: 'Project Cap', value: '$150k - $500k', description: 'Typical first project', color: 'text-blue-600', iconName: 'PieChart' },
      { label: 'Speed', value: 'Fast', description: 'Monthly approvals', color: 'text-yellow-600', iconName: 'Zap' },
      { label: 'Equity', value: '0%', description: 'Non-dilutive grant', color: 'text-purple-600', iconName: 'Shield' }
    ],
    expertTip: {
      title: "The 'ITA' Factor",
      type: 'tip',
      content: "You cannot apply for IRAP through a portal. You must be 'invited' by an Industrial Technology Advisor (ITA). Your first step is not filling a form, but calling IRAP (1-877-994-4727) to request a consultation."
    },
    shortAnswer: "IRAP covers up to 80% of technical staff salaries ($150K-$500K typical first project). You cannot apply online — call 1-877-994-4727 and request an ITA consultation. Monthly approval cycles make it one of Canada's fastest innovation grants.",
    jumpLinks: [
      { title: 'Eligibility', id: 'eligibility' },
      { title: 'Process', id: 'process' },
      { title: 'ITA Consult', id: 'ita-consultation' },
      { title: 'Advisory', id: 'advisory-services' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      title: "Get IRAP Ready",
      description: "We prepare your project documentation and connect you with the right ITA for your technology area.",
    }
  },
  {
    id: 'apply-irap-government-grants',
    title: 'IRAP Government Grants Application Process',
    slug: 'apply-irap-government-grants',
    description: 'Detailed walkthrough of applying for IRAP government funding for innovation projects.',
    category: 'Canada',
    tags: ['IRAP', 'Government Grants', 'Innovation'],
    readTime: '15 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Program overview',
      'Funding amounts',
      'Success criteria'
    ],
    relatedLinks: [
    { title: "Industry Partnerships Boost Success", href: "/guides/apply-regional-development-agencies", description: "Access funding through Canada\\..." },
    { title: "SDTC Environmental Impact", href: "/guides/canada-digital-ai-funding-guide", description: "Funding opportunities for digital transformation and AI development projects...." },
    { title: "Don", href: "/guides/apply-sbir-grants", description: "Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs...." }
  ],
  lastUpdated: '2025-09-30',
    metrics: [
      { label: 'NRC', value: 'IRAP', description: 'Federal program', color: 'text-blue-600', iconName: 'Flag' },
      { label: 'Coverage', value: 'Up to 80%', description: 'Salary support', color: 'text-green-600', iconName: 'Users' },
      { label: 'Type', value: 'Grant', description: 'Non-repayable', color: 'text-purple-600', iconName: 'DollarSign' },
      { label: 'Speed', value: 'Fast', description: 'Monthly intake', color: 'text-orange-600', iconName: 'Zap' }
    ],
    expertTip: {
      title: "Call First, Apply Later",
      type: 'tip',
      content: "IRAP doesn't have an online application. You must <strong>call 1-877-994-4727</strong> to request an Industrial Technology Advisor (ITA) consultation. They decide if you're eligible BEFORE you prepare anything."
    },
    shortAnswer: "IRAP provides non-repayable contributions covering up to 80% of eligible labour costs for R&D projects. You cannot apply online — contact an Industrial Technology Advisor at 1-877-994-4727 to start the process. Approval cycles run monthly.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need help with your IRAP application? Our specialists connect you with the right ITA and prepare your proposal.",
    }
  },
  {
    id: 'irap-innovation-application-guide',
    title: 'IRAP Innovation Funding Application Guide',
    slug: 'irap-innovation-application-guide',
    description: 'Strategic guide for accessing IRAP innovation funding and technical advisory services.',
    category: 'Canada',
    tags: ['IRAP', 'Innovation', 'Technical Support'],
    readTime: '13 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Innovation project criteria',
      'Technical advisory benefits',
      'Funding allocation process'
    ],
    relatedLinks: [
    { title: "Industry Partnerships Boost Success", href: "/guides/apply-regional-development-agencies", description: "Access funding through Canada\\..." },
    { title: "The ", href: "/guides/apply-federal-grants", description: "Complete step-by-step guide for navigating the US federal grant application process including Grants.gov registration an..." },
    { title: "Provincial Manufacturing Grants", href: "/guides/canada-agri-food-funding-guide", description: "Complete funding guide for agriculture and food processing businesses...." }
  ],
  lastUpdated: '2025-09-25',
    metrics: [
      { label: 'Contribution', value: '80%', description: 'Salaries covered', color: 'text-green-600', iconName: 'Users' },
      { label: 'Contractors', value: '50%', description: 'Costs covered', color: 'text-blue-600', iconName: 'FileText' },
      { label: 'Project', value: '$50K-500K', description: 'Typical range', color: 'text-purple-600', iconName: 'DollarSign' },
      { label: 'Advisory', value: 'Free', description: 'ITA support', color: 'text-orange-600', iconName: 'Lightbulb' }
    ],
    expertTip: {
      title: "The ITA Relationship is Key",
      type: 'tip',
      content: "You cannot apply online blindly. <strong>You must engage an Industrial Technology Advisor (ITA)</strong> first. They invite you to apply. Cold applications don't exist."
    },
    shortAnswer: "IRAP's Innovation Assistance Program funds technical projects from $50K to $10M. Your assigned ITA will help scope the project, define milestones, and build your application — their involvement significantly increases approval rates.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need help with your IRAP application? Our specialists connect you with the right ITA and prepare your proposal.",
    }
  },
  {
    id: 'sred-application-guide',
    title: 'SR&ED Tax Credit Application Guide',
    slug: 'sred-application-guide',
    description: 'How to claim Scientific Research & Experimental Development tax credits in Canada.',
    category: 'Canada',
    tags: ['SR&ED', 'Tax Credit', 'R&D'],
    readTime: '16 min',
    difficulty: 'Advanced',
    featured: true,
    highlights: [
      'Eligible R&D activities',
      'Documentation requirements',
      'Claim calculation'
    ],
    relatedLinks: [
    { title: "The Mentor is the Key", href: "/guides/bdc-women-entrepreneurs-financing-guide", description: "Access Business Development Bank of Canada financing specifically for women-owned businesses...." },
    { title: "SBA Grant Application Process: Complete Step-by-Step Guide", href: "/guides/sba-application-process", description: "Master the SBA application process with our comprehensive guide. Learn requirements, document preparation, common mistak..." },
    { title: "STTR Needs a Research Partner", href: "/guides/apply-small-business-grants", description: "General guide for applying to federal small business grant programs and competitions...." }
  ],
  lastUpdated: '2025-10-01',
    metrics: [
      { label: 'Tax Credit', value: '35%', description: 'For CCPCs', color: 'text-green-600', iconName: 'PieChart' },
      { label: 'Refundable', value: 'Yes', description: 'Cash back for small biz', color: 'text-blue-600', iconName: 'DollarSign' },
      { label: 'Deadline', value: '18 Months', description: 'After fiscal year end', color: 'text-red-600', iconName: 'Clock' },
      { label: 'Success Rate', value: 'Audit Risk', description: 'Requires technical docs', color: 'text-orange-600', iconName: 'AlertTriangle' }
    ],
    expertTip: {
      title: "Technological Uncertainty is Key",
      type: 'warning',
      content: "SR&ED is not for 'standard engineering' or 'bug fixing'. To qualify, you must prove you faced a technological uncertainty that standard practice could not resolve. Document your failures—they are your proof!"
    },
    shortAnswer: "SR&ED gives CCPCs a 35% refundable tax credit on eligible R&D. You must file within 18 months of your fiscal year end. The key requirement is proving 'technological uncertainty' — document your failures, they are your strongest evidence.",
    jumpLinks: [
      { title: 'Eligible Work', id: 'eligible-activities' },
      { title: 'Documentation', id: 'documentation' },
      { title: 'Claim Process', id: 'claim-process' },
      { title: 'Audit Risk', id: 'audit-preparation' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      title: "Protect Your SR&ED Claim",
      description: "Our certified SR&ED consultants prepare audit-proof documentation and maximize your claim value.",
    }
  },


  {
    id: 'apply-women-entrepreneurship-strategy',
    title: 'Women Entrepreneurship Strategy Application Guide',
    slug: 'apply-women-entrepreneurship-strategy',
    description: 'Comprehensive guide to accessing WES funding and resources for women entrepreneurs in Canada.',
    category: 'Canada',
    tags: ['Women Entrepreneurs', 'WES', 'Funding'],
    readTime: '12 min',
    difficulty: 'Beginner',
    featured: true,
    highlights: [
      'WES ecosystem overview',
      'Funding programs breakdown',
      'Mentorship opportunities'
    ],
    relatedLinks: [
    { title: "Federal Grants Are Project-Based", href: "/guides/apply-minority-grants", description: "How to access grants and funding specifically for minority-owned businesses in the USA...." },
    { title: "CSBFP Doesn", href: "/guides/apply-csbfp-government-financing", description: "Step-by-step guide to applying for CSBFP government-backed financing...." },
    { title: "SBA Grant Application Process: Complete Step-by-Step Guide", href: "/guides/sba-application-process", description: "Master the SBA application process with our comprehensive guide. Learn requirements, document preparation, common mistak..." }
  ],
  lastUpdated: '2025-10-10',
    metrics: [
      { label: 'Total', value: '$6B', description: 'WES Ecosystem', color: 'text-pink-600', iconName: 'DollarSign' },
      { label: 'Programs', value: '15+', description: 'Federal initiatives', color: 'text-blue-600', iconName: 'Award' },
      { label: 'Focus', value: 'Women', description: 'Female entrepreneurs', color: 'text-pink-600', iconName: 'Users' },
      { label: 'Type', value: 'Multiple', description: 'Grants/loans/support', color: 'text-purple-600', iconName: 'Zap' }
    ],
    expertTip: {
      title: "WES is an Ecosystem, Not a Program",
      type: 'success',
      content: "Women Entrepreneurship Strategy isn't one application. It's <strong>15+ coordinated programs</strong> (grants, loans, mentorship). Stack multiple WES programs for maximum benefit."
    },
    shortAnswer: "WES is a $6B ecosystem of 15+ programs — not a single application. Start with the Women Entrepreneurship Loan Fund (up to $100K), then stack mentorship, export support, and regional grants simultaneously.",
    jumpLinks: [
      { title: 'Overview', id: 'wes-overview' },
      { title: 'Programs', id: 'funding-programs' },
      { title: 'How to Apply', id: 'how-to-apply' },
      { title: 'Mentorship', id: 'mentorship' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Women-owned business in Canada? Let our WES specialists build your multi-program funding strategy.",
    }
  },
  {
    id: 'women-entrepreneurship-fund-guide',
    title: 'Women Entrepreneurship Fund Application Guide',
    slug: 'women-entrepreneurship-fund-guide',
    description: 'How to apply for direct funding through the Women Entrepreneurship Fund.',
    category: 'Canada',
    tags: ['Women', 'Funding', 'Business Growth'],
    readTime: '10 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Fund eligibility',
      'Application requirements',
      'Funding amounts'
    ],
    relatedLinks: [
    { title: "SIF is for ", href: "/guides/apply-irap-grants", description: "Complete guide to applying for Industrial Research Assistance Program funding in Canada...." },
    { title: "Alberta Innovates is your First Stop", href: "/guides/apply-agriculture-agri-food-canada", description: "How to access federal funding for agriculture, agribusiness, and food processing...." },
    { title: "8(a) Program is a Game-Changer", href: "/guides/sba-growth-accelerator-fund-guide", description: "Guide to applying for SBA funding supporting business accelerators and incubators...." }
  ],
  lastUpdated: '2025-09-22',
    shortAnswer: " — key highlights include Funding: $100K and Success Rate: 20-30%. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Funding', value: '$100K', description: 'Non-repayable Grant', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Success Rate', value: '20-30%', description: 'Highly Competitive', color: 'text-blue-600', iconName: 'TrendingUp' },
      { label: 'Timeline', value: '4-6 Months', description: 'Review Period', color: 'text-orange-600', iconName: 'Clock' },
      { label: 'Equity', value: '0%', description: 'Non-dilutive', color: 'text-purple-600', iconName: 'PieChart' }
    ],
    expertTip: {
      title: "Focus on Economic Impact",
      type: 'tip',
      content: "The government prioritizes applications that demonstrate clear **job creation** and economic benefit. Don't just explain how the money helps *you*; explain how it helps the *economy*."
    },
    content: `
      <h2>Overview of the Women Entrepreneurship Fund</h2>
      <p>The <strong>Women Entrepreneurship Fund (WEF)</strong> is a flagship initiative under Canada’s Women Entrepreneurship Strategy (WES), designed to help women-owned and women-led businesses grow and reach new markets. Unlike loans, this funding is a <strong>non-repayable contribution (grant)</strong>, making it highly competitive and sought after.</p>
      <p>The fund directly supports projects that help women entrepreneurs scale their businesses, expand into international markets, and adopt new technologies. It is administered by Innovation, Science and Economic Development Canada (ISED).</p>

      <h3>Funding Amount and Terms</h3>
      <ul>
        <li><strong>Maximum Grant:</strong> Up to $100,000 per project.</li>
        <li><strong>Cost Sharing:</strong> The grant typically covers up to 90% of eligible costs for non-profits and up to 50-75% for for-profit businesses (depending on the specific intake stream).</li>
        <li><strong>Project Duration:</strong> Projects usually must be completed within 12 months.</li>
      </ul>

      <h2>Eligibility Requirements</h2>
      <p>To qualify for the Women Entrepreneurship Fund, your business must meet the following strict criteria:</p>
      <ul>
        <li><strong>Ownership:</strong> The business must be <strong>majority owned (more than 50%)</strong> and controlled by women.</li>
        <li><strong>Leadership:</strong> The business must be led by women (e.g., CEO, President).</li>
        <li><strong>Status:</strong> Must be a for-profit company or a non-profit organization supporting women entrepreneurs.</li>
        <li><strong>Location:</strong> Must be incorporated and operating in Canada.</li>
        <li><strong>History:</strong> Startups are generally eligible, but established businesses with 2+ years of operation and revenue generation are often prioritized for growth funding.</li>
        <li><strong>Employees:</strong> Typically requires fewer than 500 employees (SME status).</li>
      </ul>

      <h3>Eligible Activities</h3>
      <p>Funding is provided for specific projects, not general operating costs. Eligible activities include:</p>
      <ul>
        <li><strong>Marketing & Strategy:</strong> Developing marketing plans, rebranding, or attending international trade shows.</li>
        <li><strong>Technology Adoption:</strong> upgrading software, implementing CRM systems, or digital transformation.</li>
        <li><strong>Productivity Improvements:</strong> Purchasing equipment or machinery to increase efficiency.</li>
        <li><strong>International Expansion:</strong> Activities related to entering new global markets.</li>
      </ul>

      <h2>Application Process</h2>
      <p>The application process for the WEF is rigorous. Here is a step-by-step guide to applying:</p>
      <ol>
        <li><strong>Check for Open Intakes:</strong> The WEF operates on a "Call for Proposals" basis. Funding is not always open. Monitor the <a href="https://ised-isde.canada.ca/site/women-entrepreneurship-strategy/en/women-entrepreneurship-fund" target="_blank" rel="noopener noreferrer">ISED website</a> regularly.</li>
        <li><strong>Prepare Your Business Plan:</strong> You need a robust business plan that clearly outlines your growth strategy, financial projections, and how the funding will achieve specific outcomes (e.g., X% revenue growth, Y new jobs).</li>
        <li><strong>Secure Matching Funds:</strong> Proof of your portion of the project funding (e.g., bank statements, loan approval) is often required at the time of application.</li>
        <li><strong>Submit via ISED Portal:</strong> Applications are submitted digitally through the ISED online portal. Ensure all documents are uploaded correctly.</li>
      </ol>

      <h2>Evaluation Criteria</h2>
      <p>Applications are assessed based on:</p>
      <ul>
        <li><strong>Innovation:</strong> Does the project introduce a new product, service, or process?</li>
        <li><strong>Market Potential:</strong> Is there a clear demand for the growth plan?</li>
        <li><strong>Team Capacity:</strong> Does the management team have the experience to execute the project?</li>
        <li><strong>Economic Benefit:</strong> Will the project create jobs in Canada?</li>
      </ul>

      <h2>Success Tips</h2>
      <p>Since the program is highly competitive, ensure your application stands out by quantifying your results. Instead of saying "we will grow sales," say "we project a <strong>$250,000 increase in export revenue</strong> within 18 months." Highlight your commitment to diversity and inclusion, as this aligns with the fund's core mission.</p>
    `
  },
  {
    id: 'women-entrepreneurship-loan-fund-guide',
    title: 'Women Entrepreneurship Loan Fund (WELF) & WEGF Co-Lending Guide Canada',
    slug: 'women-entrepreneurship-loan-fund-guide',
    description: 'Complete Canadian guide to the WEOC Women Entrepreneurship Loan Fund (up to $50,000 term loans) and Women Entrepreneur Growth Financing (up to $200,000 combined with BDC).',
    category: 'Canada',
    tags: ['Women Founders', 'WEOC WELF', 'BDC WEGF', 'Loans'],
    readTime: '11 min',
    difficulty: 'Beginner',
    featured: false,
    highlights: [
      'Up to $50,000 via WEOC National Loan Program (max Prime + 4%)',
      'Up to $200,000 combined via WEGF ($50K WEOC + $150K BDC)',
      'Delivered via regional Women\'s Enterprise Organizations across Canada'
    ],
    relatedLinks: [
      { title: "BDC Women Entrepreneurs Financing", href: "/guides/bdc-women-entrepreneurs-financing-guide", description: "Compare BDC direct growth loans, Thrive Venture Fund, and co-lending structures for Canadian women founders." },
      { title: "Women Entrepreneurship Fund (WES)", href: "/guides/women-entrepreneurship-fund-guide", description: "Navigate federal Women Entrepreneurship Strategy ecosystem partners, non-repayable supports, and provincial streams." },
      { title: "EDC Women in Trade Financing", href: "/guides/edc-women-trade-export-financing-guide", description: "Pair working capital guarantees and export risk coverage once selling beyond Canada." },
      { title: "CSBFP Small Business Financing", href: "/guides/apply-csbfp-loans", description: "Borrow up to $1.15M via charter banks for leasehold upgrades, equipment, and up to $150K intangibles." }
    ],
    lastUpdated: '2026-07-01',
    metrics: [
      { label: 'WEOC WELF Max', value: '$50,000', description: 'Up to 5-year term loan', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Combined WEGF', value: 'Up to $200K', description: '$50K WEOC + $150K BDC', color: 'text-blue-600', iconName: 'Handshake' },
      { label: 'Rate Ceiling', value: 'Max Prime + 4%', description: 'Fixed term rate option', color: 'text-purple-600', iconName: 'Smile' },
      { label: 'Revenue Cap', value: '<$2M Annual', description: '>50% women / non-binary owned', color: 'text-orange-600', iconName: 'Users' }
    ],
    expertTip: {
      title: "Work With Your Regional WEOC Delivery Partner Before Submitting",
      type: 'tip',
      content: "Federal WELF funds are delivered regionally through partners such as <strong>WeBC</strong> (BC), <strong>Alberta Women Entrepreneurs (AWE)</strong>, <strong>WeMB</strong> (Manitoba), <strong>PARO Centre</strong>, <strong>NWO Innovation Centre</strong>, and national WEOC intake. Pre-screening cash flows with your regional advisor cuts underwriting revisions sharply."
    },
    shortAnswer: "The WEOC National Loan Program—backed by Canada's federal Women Entrepreneurship Loan Fund (WELF)—provides term loans of up to $50,000 (up to 5 years, capped at Prime + 4%) for businesses over 50% owned and led by women or non-binary founders under $2M annual revenue. Businesses scaling past $50,000 can layer Women Entrepreneur Growth Financing (WEGF) with BDC for up to $150,000 extra ($200,000 total).",
    jumpLinks: [
      { title: 'Loan Structure', id: 'loans' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'Application Process', id: 'application' }, { title: 'FAQ', id: 'faq' }
    ],
    content: `
      <div class="not-prose bg-slate-900 text-white rounded-2xl p-6 mb-8">
        <p class="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">Canadian Practitioner Guide • Reviewed by Ashwani K.</p>
        <p class="text-slate-200 text-base leading-7">Too many web summaries conflate WEOC's $50,000 microloan ceiling with $100,000–$150,000 bank loans or point women founders toward closed CDAP links. Here is the clean structural breakdown of how the <strong>Women Entrepreneurship Loan Fund (WELF)</strong>, <strong>WEOC National Loan Program</strong>, and <strong>BDC Women Entrepreneur Growth Financing (WEGF)</strong> actually work in 2026.</p>
      </div>

      <h2 id="loans">1. Two-Tier Funding Architecture: $50K WELF vs. $200K Combined WEGF</h2>
      <p>The federal Women Entrepreneurship Strategy capitalized partner organizations—led nationally by Women's Enterprise Organizations of Canada (WEOC) alongside Northumberland CFDC (DELIA), Coralus, NACCA (Indigenous women), and Evol (Quebec)—so founders lacking traditional bank collateral can access transparent fixed-rate capital:</p>
      <ul>
        <li><strong>WEOC National Loan Program (WELF Core Tier):</strong> Term loans of <strong>up to $50,000</strong> repaid over terms of up to 5 years. Interest rates are fixed at execution (capped at <strong>Prime + 4%</strong>), with typical loan administration fees up to 2% (capped at $1,000). Eligible uses explicitly include working capital, initial inventory, website/e-commerce builds, equipment, software licenses, leasehold improvements, and professional services.</li>
        <li><strong>Women Entrepreneur Growth Financing (WEGF — Combined with BDC):</strong> For businesses outgrowing a $50,000 microloan that are still short of charter-bank covenant ratios, WEOC and BDC co-lend by stacking a WEOC loan (up to <strong>$50,000</strong>) with complementary BDC financing (up to <strong>$150,000</strong>)—unlocking <strong>up to $200,000 combined</strong> under one coordinated advisory track.</li>
        <li><strong>Ecosystem Companion Funds:</strong> Depending on your founder background and province, specialized WES streams operate alongside WEOC: **NACCA** delivers culturally grounded loans and non-repayable contributions for Indigenous women founders, **Evol** operates impact-linked loans across Quebec, and regional CFDC/Community Futures offices run parallel local small-business facilities.</li>
      </ul>

      <h2 id="eligibility">2. Strict Ownership, Control &amp; Revenue Eligibility Rules</h2>
      <p>Committees scrutinize corporate minute books and operational control closely to protect mandate integrity:</p>
      <ul>
        <li><strong>Ownership &amp; Day-to-Day Control:</strong> Must be <strong>over 50% owned</strong> (majority equity/voting shares) and actively managed/controlled by women or non-binary entrepreneurs. Silent nominal share transfers to a spouse without signing authority and operational control do not qualify.</li>
        <li><strong>Revenue &amp; Size Thresholds:</strong> Typically <strong>under $2 million in gross annual revenue</strong> for the WEOC National Loan Program, operating legally as a sole proprietorship, partnership, or incorporated for-profit entity residing in Canada (Canadian citizen or permanent resident age 18/19+ depending on province).</li>
        <li><strong>Two-Year Viability Case:</strong> Applicants must prepare a practical business plan backed by <strong>month-by-month 24-month cash-flow projections</strong> proving net operating cash flow comfortably covers monthly debt service plus reasonable founder draw.</li>
        <li><strong>Acceptable Personal Credit Context:</strong> While mission lenders evaluate applicants declined by Schedule I banks and do not require spotless 800-score prime histories or hard real-estate liens under $50,000, active undischarged bankruptcies or unresolved CRA GST/HST arrears remain immediate holds until cleared.</li>
      </ul>

      <h2 id="application">3. Step-by-Step Regional Partner Application &amp; Approval Timeline</h2>
      <ol>
        <li><strong>Route Through Your Provincial WEO Partner:</strong> Connect first with your territorial/provincial partner—such as <strong>WeBC</strong> (British Columbia), <strong>Alberta Women Entrepreneurs (AWE)</strong>, <strong>WESK</strong> (Saskatchewan), <strong>WeMB</strong> (Manitoba), <strong>PARO Centre for Women's Enterprise</strong> or **Delphinium** / WEOC direct in Ontario, **CWE** in Atlantic Canada, or **Evol** in Quebec—before creating duplicate portals.</li>
        <li><strong>Stress-Test Your Cash Flow Sensitivity Model:</strong> Committee underwriters consistently flag two fatal spreadsheets errors: assuming 100% Day-1 customer capacity utilization and omitting CRA payroll remittances / inventory replenishment lag from Month 1–6 working capital. Build conservative ramp assumptions and show how the loan explicitly increases gross margin or unit output.</li>
        <li><strong>Combine Training Grants for Team Onboarding:</strong> Because loan dollars still have to be repaid, never spend WELF principal on staff digital or leadership training that could be subsidized 50%–83% via non-repayable provincial job grants (COJG, WorkBC ETG, CAJG, or Services Québec MFOR). Stack non-repayable training subsidies first and reserve WEOC/BDC capital strictly for revenue-generating working capital, inventory, or equipment.</li>
      </ol>

      <h2 id="faq">4. Critical Disqualifiers &amp; Capital Layering Mistakes</h2>
      <ul>
        <li><strong>Expecting WELF to Act as a Non-Repayable Grant:</strong> WELF/WEOC provides repayable term loans with fixed monthly amortization—treat borrowed funds strictly as ROI-generating debt, not free grant cash.</li>
        <li><strong>Refinancing High-Interest Merchant Cash Advances (MCAs) Without Growth Thesis:</strong> Regional loan committees resist funding pure debt consolidation unless restructured margins create unambiguous positive cash flow.</li>
        <li><strong>Overlooking Companion CSBFP Options for Heavy Equipment:</strong> If you require $250,000+ for bakery ovens, salon buildouts, or manufacturing assets, pair or compare CSBFP bank financing up to $1.15M via <a href="/guides/apply-csbfp-loans">our CSBFP guide</a> rather than stretching microloan cash too thin.</li>
      </ul>

      <h3>5. Regional WEOC Partner Routing &amp; Pre-Application Checklist</h3>
      <p>Before booking intake with your regional loan partner—<strong>WeBC</strong> in British Columbia, <strong>Alberta Women Entrepreneurs (AWE)</strong>, <strong>WESK</strong> in Saskatchewan, <strong>WeMB</strong> in Manitoba, <strong>PARO Centre</strong> / regional delivery in Ontario, <strong>CWE</strong> in Atlantic Canada, or <strong>Evol</strong> across Quebec—assemble four verification items:</p>
      <ul>
        <li><strong>Share Register Verification:</strong> Corporate share register or partnership agreement clearly showing &gt;50% voting ownership and active signing authority held by women or non-binary founders.</li>
        <li><strong>24-Month Cash Flow Spread With Assumptions:</strong> Seasonality-adjusted monthly revenue ramp, COGS/inventory replenishment lead time, GST/HST remittance reserves, and exact debt-service coverage ratios above 1.25x post-ramp.</li>
        <li><strong>Clean CRA Business Account Printout:</strong> Confirm zero overdue HST, corporate T2, or source-deduction payroll arrears on My Business Account before credit underwriting begins.</li>
        <li><strong>Non-Repayable Training Pairings Identified:</strong> Separate any third-party staff upskilling invoices onto COJG / WorkBC ETG / CAJG / MFOR grants before finalizing borrowed principal amounts.</li>
      </ul>
    `,
    eligibleCheck: true,
    inlineCTA: {
      description: "See whether WEOC WELF, BDC WEGF, provincial grants, or CSBFP fits your exact revenue stage and province.",
      buttonText: "Run Women Founder Match",
      buttonLink: "/calculator"
    }
  },
  {
    id: 'apply-youth-entrepreneurship-funding',
    title: 'Youth Entrepreneurship Funding Guide Canada (Futurpreneur Up to $75K + BDC)',
    slug: 'apply-youth-entrepreneurship-funding',
    description: 'Updated 2026 Canadian guide to Futurpreneur startup financing (up to $75,000 combined: $25K Futurpreneur + $50K BDC), ages 18–39, 2-year mentorship, and specialized streams.',
    category: 'Canada',
    tags: ['Youth Founders', 'Futurpreneur', 'BDC', 'Startup Financing'],
    readTime: '12 min',
    difficulty: 'Beginner',
    featured: false,
    highlights: [
      'Up to $75,000 collateral-free startup loans ($25K Core + $50K BDC)',
      'Canadian founders aged 18 to 39 launching, buying, or side-hustling',
      'Mandatory 2 years of 1:1 matched executive mentorship'
    ],
    relatedLinks: [
      { title: "CSBFP Small Business Financing", href: "/guides/apply-csbfp-loans", description: "Compare collateral-free youth capital against charter-bank CSBFP loans up to $1.15M for heavy buildouts." },
      { title: "NRC-IRAP Innovation Funding", href: "/guides/apply-irap-grants", description: "Pair young-founder R&D payroll subsidies with Futurpreneur once your incorporated startup builds novel tech." },
      { title: "Regional Development Agencies", href: "/guides/apply-regional-development-agencies", description: "Locate Youth / Next-Gen regional innovation programs across ACOA, FedDev, PacifiCan, PrairiesCan, and CED." },
      { title: "Women Entrepreneurship Loan Fund", href: "/guides/women-entrepreneurship-loan-fund-guide", description: "Combine youth options with WEOC WELF ($50K) and BDC WEGF for qualifying women founders." }
    ],
    lastUpdated: '2026-07-01',
    metrics: [
      { label: 'Max Startup Loan', value: 'Up to $75K', description: '$25K Futurpreneur + $50K BDC', color: 'text-blue-600', iconName: 'DollarSign' },
      { label: 'Age Window', value: '18 – 39', description: 'Canadian citizens & PRs', color: 'text-green-600', iconName: 'User' },
      { label: 'Mentorship', value: '24 Months', description: '1:1 matched mentor included', color: 'text-purple-600', iconName: 'Users' },
      { label: 'Collateral', value: 'None', description: 'Unsecured character-based underwriting', color: 'text-orange-600', iconName: 'ThumbsUp' }
    ],
    expertTip: {
      title: "Coachability & Cash-Flow Hygiene Matter More Than Shiny Pitch Decks",
      type: 'success',
      content: "Futurpreneur increased its combined cap from $60K to <strong>up to $75,000 ($25K core + $50K BDC)</strong>. Approvals hinge on a realistic 24-month cash flow plus your genuine willingness to meet your volunteer business mentor two hours a month for two years."
    },
    shortAnswer: "Futurpreneur Canada provides entrepreneurs aged 18–39 up to $75,000 in collateral-free startup financing—comprising up to $25,000 directly from Futurpreneur plus up to $50,000 in BDC co-financing—paired with 24 months of 1:1 executive mentorship. Specialized Black Entrepreneur Startup and Indigenous Entrepreneur Startup streams also operate under the framework.",
    jumpLinks: [
      { title: 'Updated $75K Structure', id: 'overview' }, { title: 'Eligibility & Specialized Streams', id: 'eligibility' }, { title: 'How to Apply & Stack', id: 'how-to-apply' }, { title: 'Approval Tips', id: 'tips' }
    ],
    content: `
      <div class="not-prose bg-slate-900 text-white rounded-2xl p-6 mb-8">
        <p class="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">Canadian Practitioner Guide • Reviewed by Ashwani K.</p>
        <p class="text-slate-200 text-base leading-7">For founders aged 18 to 39 across Canada, <strong>Futurpreneur Canada</strong> remains the single most accessible bridge over the commercial banking \"two-year financial statement catch-22.\" Traditional charter banks demand personal home equity or two profitable corporate tax years before advancing $50,000+; Futurpreneur replaces hard collateral with character underwriting, structured 24-month cash-flow modeling, and two mandatory years of 1:1 executive mentorship.</p>
      </div>

      <h2 id="overview">1. What Changed: Up to $75,000 Combined Capital (Core + BDC)</h2>
      <p>Outdated guides still quote Futurpreneur's older $60,000 ceiling ($20K + $40K BDC). Under its expanded national structure, eligible applicants aged 18–39 can apply for up to <strong>$75,000 in collateral-free term loans</strong> without giving up a single percentage point of equity:</p>
      <ul>
        <li><strong>Core Startup Loan ($5,000 to $25,000 direct from Futurpreneur):</strong> Structured over a 5-year term with interest-only payment flexibility during the initial launch year in standard tracks so early marketing and inventory don't suffocate Month 2 cash flow.</li>
        <li><strong>BDC Co-Financing (Up to $50,000 Additional Term Loan):</strong> Once Futurpreneur approves your core application, the Business Development Bank of Canada (BDC) co-lends up to twice Futurpreneur's commitment (up to $50,000 extra) under aligned onboarding—bringing total combined startup capital to <strong>$75,000</strong>.</li>
        <li><strong>Micro-Loan &amp; Side Hustle Options:</strong> Founders launching part-time businesses alongside day employment—or buying an existing profitable Canadian business rather than building from scratch—qualify under dedicated Side Hustle (smaller entry capital) and Business Acquisition tracks rather than standard full-time-only hurdles.</li>
      </ul>

      <h2 id="eligibility">2. Age, Citizenship, Full-Time &amp; Credit Requirements + Specialized Streams</h2>
      <p>Verify every gatekeeper requirement before drafting 20 pages of financials:</p>
      <ul>
        <li><strong>Age &amp; Status:</strong> Between <strong>18 and 39 years old</strong> at application submission, Canadian citizen or permanent resident living in Canada. (Wait: for multi-partner companies, check whether majority ownership meets the age rule—co-founders over 39 can hold minority shares provided eligible youth founders hold required control.)</li>
        <li><strong>Business Stage:</strong> Pre-launch up to <strong>24 months of full-time commercial operations</strong> (having incorporation papers over 24 months ago without full-time revenue may still qualify—verify launch date with a regional business development manager). Side-hustle exceptions allow transition paths before quitting day employment.</li>
        <li><strong>Clean Personal Standing &amp; Character Credit Check:</strong> Futurpreneur tolerates thin or new credit files better than retail banks, <strong>provided there are no active undischarged bankruptcies, consumer proposals, or defaulted collections showing avoidance</strong>. Small paid collections with written explanation letters rarely block approval if current cash flow works.</li>
        <li><strong>Specialized National Streams:</strong> Dedicated culturally tailored onboarding, specialized business plan support, and community-matched mentors run continuously through Futurpreneur's <strong>Black Entrepreneur Startup Program (BESP)</strong> (also connecting to FACE ecosystem capital up to $250K!) and <strong>Indigenous Entrepreneur Startup Program (IESP)</strong>.</li>
        <li><strong>Ineligible Industries:</strong> Pure speculative real estate investing, pure commission-only MLM reselling, cannabis retail/cultivation where prohibited under lending covenants, and charitable non-profits (use for-profit corporate structures) fall outside core lending eligibility.</li>
      </ul>

      <h2 id="how-to-apply">3. Four-Step Application Execution &amp; Stacking Grants Safely</h2>
      <ol>
        <li><strong>Lock a Local Community Partner or Regional Manager Early:</strong> Futurpreneur works alongside local delivery organizations across every province—Small Business Centres in Ontario, Community Futures offices in BC/Prairies/Atlantic, PME MTL or SADC in Quebec. Call a regional officer before finalizing your business plan so they confirm exact stream fit.</li>
        <li><strong>Build Realistic Cash Flows Using Futurpreneur's Template:</strong> Underwriters review two things immediately: customer validation evidence (signed LOIs, pilot sales, competitor price benchmarks, not wishful top-down "1% of a $10B market" spreadsheets) and realistic 24-month monthly expense schedules covering inventory lag, CRA HST/GST remittances, and personal living survival outside the business.</li>
        <li><strong>Pass the Character Interview &amp; Mentor Matching:</strong> Every approved borrower gets hand-matched with an experienced volunteer mentor for 24 months (minimum ~2 hours/month contact). Treat the interview seriously—founders who resist critical feedback during the screen fail underwriting even with tidy spreadsheets.</li>
        <li><strong>Layer Provincial Wage Subsidies &amp; Tech Grants First:</strong> Never waste repayable $75K loan principal paying full salary for student hires or staff digital training when <strong>Canada Summer Jobs</strong>, <strong>Mitacs</strong>, **Student Work Placement Program (SWPP — 50%–70% wage subsidies)**, or provincial job grants (<a href="/blog/digital-transformation-2026">COJG, WorkBC ETG, CAJG</a>) pay non-repayable cash toward those hires. Also pair youth technology startups with <a href="/guides/apply-irap-grants">NRC-IRAP advisory funding</a> as soon as you generate initial revenue and T4 R&amp;D payroll.</li>
      </ol>

      <h2 id="tips">4. Four Approval Traps That Reject Otherwise Solid Young Founders</h2>
      <ul>
        <li><strong>Forgetting the 24-Month Operating Cap:</strong> Waiting until Year 3 of active commercial sales disqualifies standard Futurpreneur entry—apply while under 24 months of full-time trading.</li>
        <li><strong>Leaving Zero Personal Financial Runway:</strong> If your Year 1 cash flow demands drawing $6,000/month owner salary starting in Month 1 before sales ramp, underwriters will cut or decline the deal. Show external savings, spouse income, or transitional cash reserves covering personal overhead during ramp months.</li>
        <li><strong>Vague Use-of-Funds Line Items:</strong> Writing "$35,000 marketing" fails review. Break costs down into specific equipment quotes, trade-show deposits, website build milestones, and initial SKUs.</li>
        <li><strong>Submitting Stale Applications Built Around Closed Programs:</strong> Make sure projections do not count on retired programs like the $15,000 CDAP boost (closed in Feb 2024)—model open provincial job grants, Futurpreneur/BDC $75K, or CSBFP equipment loans honestly.</li>
      </ul>

      <h3>5. Pre-Submission Package Checklist (Underwriting + BDC Co-Lending)</h3>
      <p>Organizing these five files before calling your regional Futurpreneur Business Development Manager shaves weeks off credit and BDC review:</p>
      <ul>
        <li><strong>Futurpreneur Cash Flow Template (24 Months):</strong> Completed Excel workbook separating Startup Costs, Working Capital Buffer, Owner Draw Assumptions, and Year 1–2 Monthly Operating Projections.</li>
        <li><strong>Customer Validation Proof:</strong> Signed pre-orders, pilot letters of intent (LOIs), marketplace waitlist conversions, or initial T2/sole-proprietor sales invoices proving paying market demand beyond family and friends.</li>
        <li><strong>Written Credit Explanations:</strong> Proactive 1-paragraph context letters for any past resolved collection item or temporary credit utilization spike, paired with current Equifax/TransUnion pull.</li>
        <li><strong>Itemized Quote &amp; Match Breakdown:</strong> Vendor quotes supporting the full $25K Futurpreneur + $50K BDC request alongside any personal capital or founder-time contribution.</li>
      </ul>
    `,
    eligibleCheck: true,
    inlineCTA: {
      description: "Check Futurpreneur $75K eligibility alongside provincial youth wage subsidies, CSBFP, and BDC co-lending options.",
      buttonText: "Run Youth Founder Calculator",
      buttonLink: "/calculator"
    }
  },
  {
    id: 'bdc-women-entrepreneurs-financing-guide',
    title: 'BDC Women Entrepreneurs Financing Guide',
    slug: 'bdc-women-entrepreneurs-financing-guide',
    description: 'Access Business Development Bank of Canada financing specifically for women-owned businesses.',
    category: 'Canada',
    tags: ['BDC', 'Women', 'Financing'],
    readTime: '10 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'BDC loan products',
      'Women-specific programs',
      'Advisory services'
    ],
    relatedLinks: [
    { title: "Indigenous Set-Asides Have Priority", href: "/guides/apply-ontario-business-grants", description: "Complete guide to accessing provincial business grants and incentives in Ontario...." },
    { title: "Technological Uncertainty is Key", href: "/guides/apply-women-entrepreneurship-strategy", description: "Comprehensive guide to accessing WES funding and resources for women entrepreneurs in Canada...." },
    { title: "CSBFP Doesn", href: "/guides/apply-csbfp-government-financing", description: "Step-by-step guide to applying for CSBFP government-backed financing...." }
  ],
  lastUpdated: '2025-09-10',
    metrics: [
      { label: 'BDC', value: 'Loans', description: 'Federal bank', color: 'text-blue-600', iconName: 'Building' },
      { label: 'Women', value: 'Priority', description: 'Female entrepreneurs', color: 'text-pink-600', iconName: 'Users' },
      { label: 'Type', value: 'Financing', description: 'Loans + advisory', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Support', value: 'Holistic', description: 'Capital + mentorship', color: 'text-purple-600', iconName: 'Award' }
    ],
    expertTip: {
      title: "BDC Women Loan Advantages",
      type: 'success',
      content: "BDC's Women Entrepreneurship Program offers <strong>flexible terms and mentorship</strong> not available in traditional banking, plus can be stacked with government grants."
    },
    shortAnswer: "BDC offers women-only financing from $100K to $5M with flexible repayment terms and reduced rates. Beyond capital, their Growth Driver program provides free strategic advisory and their Women in Tech Venture Fund invests in women-led tech companies.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Women-owned business? Our funding specialists help you access the right grants, loans, and support programs.",
    }
  },
  {
    id: 'canada-digital-ai-funding-guide',
    title: 'Canada Digital & AI Funding Guide',
    slug: 'canada-digital-ai-funding-guide',
    description: 'Funding opportunities for digital transformation and AI development projects.',
    category: 'Canada',
    tags: ['Digital', 'AI', 'Technology'],
    readTime: '14 min',
    difficulty: 'Advanced',
    featured: false,
    highlights: [
      'AI research funding',
      'Digital adoption programs',
      'Tech commercialization'
    ],
    relatedLinks: [
    { title: "CSBFP & BDC Tech Financing (Post-CDAP)", href: "/guides/csbfp-application-kit", description: "Canada Small Business Financing Program and BDC options for software and equipment upgrades...." },
    { title: "STTR Needs a Research Partner", href: "/guides/apply-small-business-grants", description: "General guide for applying to federal small business grant programs and competitions...." },
    { title: "CSBFP Doesn", href: "/guides/apply-csbfp-government-financing", description: "Step-by-step guide to applying for CSBFP government-backed financing...." },
    { title: "Explore NRC-IRAP & R&D Tax Credits", href: "/guides/canada-life-sciences-funding-guide", description: "Comprehensive funding guide for biotech, medical devices, and life sciences companies...." },
    { title: "EDC + CanExport Stack", href: "/guides/nserc-research-grants-guide", description: "How to apply for Natural Sciences and Engineering Research Council grants...." },
    { title: "The ", href: "/guides/apply-irap-government-grants", description: "Detailed walkthrough of applying for IRAP government funding for innovation projects...." }
  ],
  lastUpdated: '2025-09-10',
    metrics: [
      { label: 'CSBFP Loan', value: '$150,000', description: 'Software & Intangibles', color: 'text-blue-600', iconName: 'Zap' },
      { label: 'Status', value: 'Closed', description: 'Federal CDAP Streams', color: 'text-slate-600', iconName: 'Users' },
      { label: 'Scale AI', value: '50%', description: 'Project reimbursement', color: 'text-purple-600', iconName: 'PieChart' },
      { label: 'BDC Tech', value: 'Term', description: 'Commercial Loan Options', color: 'text-orange-600', iconName: 'DollarSign' }
    ],
    expertTip: {
      title: "Post-CDAP Tech Financing Strategy",
      type: 'tip',
      content: "Federal CDAP grant and 0% loan streams are closed to new applicants. Use <strong>CSBFP intangible financing</strong> (up to $150K) or <strong>BDC LIFT</strong> for commercial software rollouts, paired with provincial employer training grants."
    },
    shortAnswer: "Note: Federal CDAP streams (Boost $15K & Grow Your Business Online) are closed to new applicants. Active Canadian SMEs combine CSBFP ($150K intangibles) and BDC technology loans for commercial software alongside Scale AI or NRC-IRAP for custom AI R&D.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }
  },
  {
    id: 'edc-women-trade-export-financing-guide',
    title: 'EDC Women Trade & Export Financing Guide',
    slug: 'edc-women-trade-export-financing-guide',
    description: 'Export Development Canada financing and support for women exporters.',
    category: 'Canada',
    tags: ['EDC', 'Export', 'Women', 'Trade'],
    readTime: '12 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Export financing options',
      'Trade insurance',
      'Market expansion support'
    ],
    relatedLinks: [
    { title: "Apply via Partners", href: "/guides/apply-youth-entrepreneurship-funding", description: "How young entrepreneurs can access government funding programs in Canada...." },
    { title: "Provincial Manufacturing Grants", href: "/guides/canada-agri-food-funding-guide", description: "Complete funding guide for agriculture and food processing businesses...." },
    { title: "Indigenous Set-Asides Have Priority", href: "/guides/apply-ontario-business-grants", description: "Complete guide to accessing provincial business grants and incentives in Ontario...." }
  ],
  lastUpdated: '2025-09-05',
    metrics: [
      { label: 'EDC', value: 'Crown Corp', description: 'Federal export bank', color: 'text-blue-600', iconName: 'Flag' },
      { label: 'Focus', value: 'Trade', description: 'International sales', color: 'text-green-600', iconName: 'Globe' },
      { label: 'Women', value: 'Priority', description: 'Female exporters', color: 'text-pink-600', iconName: 'Users' },
      { label: 'Service', value: 'Insurance', description: 'Risk protection', color: 'text-purple-600', iconName: 'Shield' }
    ],
    expertTip: {
      title: "EDC + CanExport Stack",
      type: 'success',
      content: "Women exporters can combine <strong>CanExport grants (up to $75K) with EDC financing</strong> for comprehensive international expansion support."
    },
    shortAnswer: "EDC's Women in Trade program offers export financing, insurance, and bonding specifically for women-led exporters. Their Export Guarantee Program covers up to 90% of export losses, reducing the financial risk of entering international markets.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Women-owned business? Our funding specialists help you access the right grants, loans, and support programs.",
    }
  },
  {
    id: 'nserc-research-grants-guide',
    title: 'NSERC Research Grants Application Guide',
    slug: 'nserc-research-grants-guide',
    description: 'How to apply for Natural Sciences and Engineering Research Council grants.',
    category: 'Canada',
    tags: ['NSERC', 'Research', 'Academic', 'Science'],
    readTime: '17 min',
    difficulty: 'Advanced',
    featured: false,
    highlights: [
      'Research eligibility',
      'Grant types',
      'Proposal requirements'
    ],
    relatedLinks: [
    { title: "Investissement Québec is King", href: "/guides/apply-british-columbia-grants", description: "Access provincial funding programs and incentives in British Columbia...." },
    { title: "Indigenous Set-Asides Have Priority", href: "/guides/apply-ontario-business-grants", description: "Complete guide to accessing provincial business grants and incentives in Ontario...." },
    { title: "CSBFP Doesn", href: "/guides/apply-csbfp-government-financing", description: "Step-by-step guide to applying for CSBFP government-backed financing...." }
  ],
  lastUpdated: '2025-08-30',
    metrics: [
      { label: 'Value', value: '$20K-1M+', description: 'Varies by grant', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Duration', value: '1-5 Years', description: 'Multi-year funding', color: 'text-blue-600', iconName: 'Clock' },
      { label: 'Focus', value: 'NSE', description: 'Natural Sciences/Eng', color: 'text-purple-600', iconName: 'Zap' },
      { label: 'Partners', value: 'Industry', description: 'Alliance grants', color: 'text-orange-600', iconName: 'Handshake' }
    ],
    expertTip: {
      title: "Industry Partnerships Boost Success",
      type: 'tip',
      content: "Alliance grants require a <strong>private sector partner</strong>. Bringing cash/in-kind contributions from industry significantly increases your approval odds."
    },
    shortAnswer: "NSERC Discovery Grants fund 5-year research programs ($30K-$50K/year) in natural sciences and engineering. Engage Grants ($25K, 6-month) fund industry-academic partnerships. Alliance Grants co-fund larger collaborative R&D projects with private sector partners.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }
  },
  {
    id: 'apply-regional-development-agencies',
    title: 'Regional Development Agencies Funding Guide',
    slug: 'apply-regional-development-agencies',
    description: 'Access funding through Canada\'s six Regional Development Agencies.',
    category: 'Canada',
    tags: ['Regional', 'Economic Development', 'Federal'],
    readTime: '14 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'RDA overview',
      'Regional programs',
      'Application processes'
    ],
    relatedLinks: [
    { title: "Beware of ", href: "/guides/apply-sba-loans", description: "Learn how to successfully apply for SBA loans including 7(a), 504, and microloan programs...." },
    { title: "Explore NRC-IRAP & R&D Tax Credits", href: "/guides/canada-life-sciences-funding-guide", description: "Comprehensive funding guide for biotech, medical devices, and life sciences companies...." },
    { title: "Answer the ", href: "/guides/apply-doe-clean-energy-grants", description: "How to apply for DOE funding for clean energy and sustainability projects...." }
  ],
  lastUpdated: '2025-09-01',
    metrics: [
      { label: 'Agencies', value: '6 RDAs', description: 'Regional coverage', color: 'text-blue-600', iconName: 'MapPin' },
      { label: 'Funding', value: 'Varies', description: 'By region/program', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Focus', value: 'Regional', description: 'Economic development', color: 'text-purple-600', iconName: 'TrendingUp' },
      { label: 'Type', value: 'Mixed', description: 'Grants & loans', color: 'text-orange-600', iconName: 'Award' }
    ],
    expertTip: {
      title: "Know Your RDA",
      type: 'tip',
      content: "Each region has its own RDA: <strong>WD (West), PrairiesCan, FedDev Ontario, FedDev Southern Ontario, CED Quebec, ACOA (Atlantic)</strong>. Apply to YOUR regional agency, not all six."
    },
    shortAnswer: "Canada's 7 Regional Development Agencies (FedDev Ontario, PacifiCan, PrairiesCan, CED Quebec, ACOA, FedNor, CanNor) each offer region-specific grants and zero-interest loans. Contact your local agency first — they have dedicated advisors who help shape applications.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }
  },
  {
    id: 'apply-indigenous-rural-business-funding',
    title: 'Indigenous & Rural Business Funding Guide',
    slug: 'apply-indigenous-rural-business-funding',
    description: 'Specialized funding programs for Indigenous and rural businesses in Canada.',
    category: 'Canada',
    tags: ['Indigenous', 'Rural', 'Community Development'],
    readTime: '13 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Indigenous-specific programs',
      'Rural business support',
      'Community economic development'
    ],
    relatedLinks: [
    { title: "CA Guarantee vs SBA", href: "/guides/apply-strategic-innovation-fund", description: "How to apply for large-scale innovation funding through Canada\\..." },
    { title: "Don", href: "/guides/apply-sbir-grants", description: "Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs...." },
    { title: "Focus on ", href: "/guides/apply-quebec-business-grants", description: "Navigate Quebec\\..." }
  ],
  lastUpdated: '2025-08-28',
    metrics: [
      { label: 'IAND', value: 'Priority', description: 'Indigenous programs', color: 'text-red-600', iconName: 'Users' },
      { label: 'Rural', value: 'USDA/NRC', description: 'Federal support', color: 'text-green-600', iconName: 'Leaf' },
      { label: 'Community', value: 'Focus', description: 'Economic development', color: 'text-blue-600', iconName: 'Home' },
      { label: 'Support', value: 'Enhanced', description: 'Advisory services', color: 'text-purple-600', iconName: 'Award' }
    ],
    expertTip: {
      title: "Indigenous Set-Asides Have Priority",
      type: 'success',
      content: "Many federal programs have <strong>dedicated Indigenous set-asides</strong> with less competition. IAND programs also provide culturally relevant business support unavailable elsewhere."
    },
    shortAnswer: "The Aboriginal Business and Entrepreneurship Development (ABED) program provides non-repayable contributions up to $99,999. The Indigenous Growth Fund offers loans up to $250K. Rural businesses can additionally access CERP and regional agency funding for infrastructure and market access.",
    jumpLinks: [
      { title: 'Overview', id: 'overview' }, { title: 'Eligibility', id: 'eligibility' }, { title: 'How to Apply', id: 'how-to-apply' }, { title: 'Tips', id: 'tips' }
    ],
    eligibleCheck: true,
    inlineCTA: {
      description: "Need expert help with your grant application? Our funding specialists guide you through every step.",
    }
  },

  // Canada Provincial Guides
  {
    id: 'apply-ontario-business-grants',
    title: 'Ontario Business Grants Application Guide',
    slug: 'apply-ontario-business-grants',
    description: 'Complete guide to accessing provincial business grants and incentives in Ontario.',
    category: 'Canada',
    tags: ['Ontario', 'Provincial', 'Business Grants'],
    readTime: '12 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Ontario programs overview',
      'Regional incentives',
      'Application timelines'
    ],
    relatedLinks: [
    { title: "It", href: "/guides/canada-cleantech-funding-guide", description: "Access clean technology funding programs across federal and provincial levels...." },
    { title: "Target ", href: "/guides/apply-alberta-business-grants", description: "Complete guide to Alberta provincial business funding and economic development programs...." },
    { title: "SBA Grant Application Process: Complete Step-by-Step Guide", href: "/guides/sba-application-process", description: "Master the SBA application process with our comprehensive guide. Learn requirements, document preparation, common mistak..." }
  ],
  lastUpdated: '2025-09-12',
    shortAnswer: " — key highlights include Grant: $2,500 and Training: 100% Free. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Grant', value: '$2,500', description: 'Digital Main St.', color: 'text-blue-600', iconName: 'Globe' },
      { label: 'Training', value: '100% Free', description: 'Skills Development', color: 'text-green-600', iconName: 'BookOpen' },
      { label: 'Region', value: 'Ontario Wide', description: 'All Municipalities', color: 'text-purple-600', iconName: 'MapPin' },
      { label: 'Type', value: 'Voucher', description: 'Service payment', color: 'text-orange-600', iconName: 'Zap' }
    ],
    expertTip: {
      title: "Focus on 'SWODF' and 'EODF'",
      type: 'tip',
      content: "Outside of Toronto? The <strong>Southwestern (SWODF)</strong> and <strong>Eastern (EODF)</strong> Ontario Development Funds are the real heavy hitters for manufacturing and expansion projects over $500k."
    }
  },
  {
    id: 'apply-quebec-business-grants',
    title: 'Quebec Business Grants Application Guide',
    slug: 'apply-quebec-business-grants',
    description: 'Navigate Quebec\'s unique business funding ecosystem and provincial programs.',
    category: 'Canada',
    tags: ['Quebec', 'Provincial', 'Business Grants'],
    readTime: '13 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Quebec programs',
      'Investissement Québec',
      'Language requirements'
    ],
    relatedLinks: [
    { title: "Don", href: "/guides/apply-sbir-grants", description: "Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs...." },
    { title: "Call First, Apply Later", href: "/guides/irap-innovation-application-guide", description: "Strategic guide for accessing IRAP innovation funding and technical advisory services...." },
    { title: "Verify Eligibility First", href: "/guides/federal-grants-application-tips", description: "Expert tips and strategies for writing winning federal grant applications...." }
  ],
  lastUpdated: '2025-09-08',
    shortAnswer: " — key highlights include Loan: $50k+ and Credit: 30%. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Loan', value: '$50k+', description: 'Impulsion PME', color: 'text-blue-600', iconName: 'DollarSign' },
      { label: 'Credit', value: '30%', description: 'CDAE Tax Credit', color: 'text-green-600', iconName: 'PieChart' },
      { label: 'Focus', value: 'Tech & AI', description: 'Montreal Hub', color: 'text-purple-600', iconName: 'Cpu' },
      { label: 'Language', value: 'French', description: 'Required for docs', color: 'text-red-600', iconName: 'FileText' }
    ],
    expertTip: {
      title: "Investissement Québec is King",
      type: 'success',
      content: "In Quebec, <strong>Investissement Québec (IQ)</strong> is the central hub. Unlike other provinces with fragmented agencies, IQ handles loans, equity, and grants under one roof. Start there."
    }
  },
  {
    id: 'apply-british-columbia-grants',
    title: 'British Columbia Business Grants Guide',
    slug: 'apply-british-columbia-grants',
    description: 'Access provincial funding programs and incentives in British Columbia.',
    category: 'Canada',
    tags: ['British Columbia', 'BC', 'Provincial'],
    readTime: '11 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'BC programs',
      'Tech sector support',
      'Clean energy incentives'
    ],
    relatedLinks: [
    { title: "The Mentor is the Key", href: "/guides/bdc-women-entrepreneurs-financing-guide", description: "Access Business Development Bank of Canada financing specifically for women-owned businesses...." },
    { title: "CSBFP & BDC Tech Financing (Post-CDAP)", href: "/guides/csbfp-application-kit", description: "Canada Small Business Financing Program and BDC options for software and equipment upgrades...." },
    { title: "WES is an Ecosystem, Not a Program", href: "/guides/women-entrepreneurship-fund-guide", description: "How to apply for direct funding through the Women Entrepreneurship Fund...." }
  ],
  lastUpdated: '2025-09-05',
    shortAnswer: " — key highlights include Grant: $10,000 and Tax Credit: 30%. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Grant', value: '$10,000', description: 'Launch Online', color: 'text-blue-600', iconName: 'Globe' },
      { label: 'Tax Credit', value: '30%', description: 'Venture Capital', color: 'text-green-600', iconName: 'TrendingUp' },
      { label: 'Sector', value: 'Clean BC', description: 'Green Energy Focus', color: 'text-green-600', iconName: 'Leaf' },
      { label: 'Region', value: 'BC Wide', description: 'Including Rural', color: 'text-purple-600', iconName: 'MapPin' }
    ],
    expertTip: {
      title: "Target 'Innovate BC'",
      type: 'tip',
      content: "If you are a tech company, <strong>Innovate BC</strong> is your primary target. Their 'Hiring Grant' is one of the easiest ways to get $10,000 funded for a student or co-op hire."
    }
  },
  {
    id: 'apply-alberta-business-grants',
    title: 'Alberta Business Grants Application Guide',
    slug: 'apply-alberta-business-grants',
    description: 'Complete guide to Alberta provincial business funding and economic development programs.',
    category: 'Canada',
    tags: ['Alberta', 'Provincial', 'Economic Development'],
    readTime: '12 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Alberta programs',
      'Innovation grants',
      'Regional support'
    ],
    relatedLinks: [
    { title: "The ", href: "/guides/apply-federal-grants", description: "Complete step-by-step guide for navigating the US federal grant application process including Grants.gov registration an..." },
    { title: "The ITA Relationship is Key", href: "/guides/sred-application-guide", description: "How to claim Scientific Research & Experimental Development tax credits in Canada...." },
    { title: "DOE Favors National Labs Partnerships", href: "/guides/california-loan-guarantee-guide", description: "Complete guide to accessing California state loan guarantees for small businesses...." }
  ],
  lastUpdated: '2025-09-02',
    shortAnswer: " — key highlights include Voucher: $15k - $100k and Clean Tech: $5M+. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Grant', value: 'Up to $150K', description: 'Venture Dev. Grant', color: 'text-blue-600', iconName: 'Zap' },
      { label: 'Clean Tech', value: '$5M+', description: 'ERA Funding', color: 'text-green-600', iconName: 'Leaf' },
      { label: 'Match', value: '25% - 75%', description: 'Investment required', color: 'text-purple-600', iconName: 'PieChart' },
      { label: 'Sector', value: 'Diversified', description: 'Tech, Ag, Energy', color: 'text-orange-600', iconName: 'Target' }
    ],
    expertTip: {
      title: "Alberta Innovates Consolidated into Venture Development Grant",
      type: 'success',
      content: "Effective May 29, 2026, Alberta Innovates closed its legacy Micro-Voucher and Voucher streams and consolidated startup commercialization support into the <strong>Venture Development Grant</strong> (up to $150,000)."
    }
  },
  {
    id: 'apply-agriculture-agri-food-canada',
    title: 'Agriculture & Agri-Food Canada Funding Guide',
    slug: 'apply-agriculture-agri-food-canada',
    description: 'How to access federal funding for agriculture, agribusiness, and food processing.',
    category: 'Canada',
    tags: ['Agriculture', 'Agri-Food', 'Federal'],
    readTime: '15 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'AgriInnovate program',
      'Farm business support',
      'Processing incentives'
    ],
    relatedLinks: [
    { title: "Target ", href: "/guides/apply-alberta-business-grants", description: "Complete guide to Alberta provincial business funding and economic development programs...." },
    { title: "The ITA Relationship is Key", href: "/guides/sred-application-guide", description: "How to claim Scientific Research & Experimental Development tax credits in Canada...." },
    { title: "Focus on ", href: "/guides/apply-quebec-business-grants", description: "Navigate Quebec\\..." }
  ],
  lastUpdated: '2025-08-25',
    shortAnswer: " — key highlights include Funding: $5 Million and Type: Repayable. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Funding', value: '$5 Million', description: 'Max per project', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Type', value: 'Repayable', description: '0% Interest Loan', color: 'text-blue-600', iconName: 'RefreshCw' },
      { label: 'Focus', value: 'Innovation', description: 'New tech adoption', color: 'text-purple-600', iconName: 'Zap' },
      { label: 'Status', value: 'Open', description: 'Continuous Intake', color: 'text-green-600', iconName: 'CheckCircle' }
    ],
    expertTip: {
      title: "It's Not Just for Farmers",
      type: 'tip',
      content: "AgriInnovate is often misunderstood. It is for <strong>commercializing new agricultural technology</strong>. If you are a tech company building sensors for farms, YOU are eligible, not just the farmer."
    }
  },

  // Canada Sector-Specific Guides
  {
    id: 'canada-cleantech-funding-guide',
    title: 'Canada CleanTech Funding Application Guide',
    slug: 'canada-cleantech-funding-guide',
    description: 'Access clean technology funding programs across federal and provincial levels.',
    category: 'Canada',
    tags: ['CleanTech', 'Clean Energy', 'Environment'],
    readTime: '16 min',
    difficulty: 'Advanced',
    featured: false,
    highlights: [
      'CleanTech programs',
      'Environmental innovation',
      'Sustainability funding'
    ],
    relatedLinks: [
    { title: "The ITA Relationship is Key", href: "/guides/sred-application-guide", description: "How to claim Scientific Research & Experimental Development tax credits in Canada...." },
    { title: "STTR Needs a Research Partner", href: "/guides/apply-small-business-grants", description: "General guide for applying to federal small business grant programs and competitions...." },
    { title: "Don", href: "/guides/apply-sbir-grants", description: "Step-by-step application guide for Small Business Innovation Research and Technology Transfer programs...." }
  ],
  lastUpdated: '2025-09-15',
    shortAnswer: " — key highlights include SDTC: $10M and Focus: CleanTech. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'SDTC', value: '$10M', description: 'Max per project', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Focus', value: 'CleanTech', description: 'Environmental tech', color: 'text-green-600', iconName: 'Leaf' },
      { label: 'Stage', value: 'Scale-Up', description: 'Post-prototype', color: 'text-blue-600', iconName: 'TrendingUp' },
      { label: 'Type', value: 'Non-Repay', description: 'Grant funding', color: 'text-purple-600', iconName: 'Award' }
    ],
    expertTip: {
      title: "SDTC Environmental Impact",
      type: 'warning',
      content: "SDTC requires <strong>quantifiable environmental benefits</strong> (GHG reduction, water savings, etc.). Vague sustainability claims won't meet the criteria."
    }
  },
  {
    id: 'canada-digital-ai-funding-guide',
    title: 'Canada Digital & AI Funding Guide',
    slug: 'canada-digital-ai-funding-guide',
    description: 'Funding opportunities for digital transformation and AI development projects.',
    category: 'Canada',
    tags: ['Digital', 'AI', 'Technology'],
    readTime: '14 min',
    difficulty: 'Advanced',
    featured: false,
    highlights: [
      'AI research funding',
      'Digital adoption programs',
      'Tech commercialization'
    ],
    lastUpdated: '2025-09-10',
    shortAnswer: "Note: Federal CDAP grant streams are closed to new applicants; active SMEs pair CSBFP ($150K intangibles) and BDC LIFT with Scale AI co-investment grants.",
    metrics: [
      { label: 'Funding', value: '$2.4B', description: 'AI Strategy', color: 'text-blue-600', iconName: 'Cpu' },
      { label: 'CSBFP', value: '$150K', description: 'Software Intangibles', color: 'text-green-600', iconName: 'Laptop' },
      { label: 'Scale', value: '$20M', description: 'Scale AI', color: 'text-purple-600', iconName: 'TrendingUp' },
      { label: 'Talent', value: '50%', description: 'Wage Sub', color: 'text-indigo-600', iconName: 'Users' }
    ],
    expertTip: {
      title: "Post-CDAP Digital Financing",
      type: 'tip',
      content: "Following the closure of federal CDAP streams, businesses combine <strong>Scale AI</strong> or <strong>NRC-IRAP</strong> for R&amp;D alongside <strong>CSBFP intangible loans</strong> and <strong>BDC LIFT</strong> for commercial tech deployment."
    }
  },
  {
    id: 'canada-life-sciences-funding-guide',
    title: 'Canada Life Sciences Funding Guide',
    slug: 'canada-life-sciences-funding-guide',
    description: 'Comprehensive funding guide for biotech, medical devices, and life sciences companies.',
    category: 'Canada',
    tags: ['Life Sciences', 'Biotech', 'Healthcare'],
    readTime: '17 min',
    difficulty: 'Advanced',
    featured: false,
    highlights: [
      'Biotech funding programs',
      'Clinical trial support',
      'Commercialization funding'
    ],
    relatedLinks: [
    { title: "Indigenous Set-Asides Have Priority", href: "/guides/apply-ontario-business-grants", description: "Complete guide to accessing provincial business grants and incentives in Ontario...." },
    { title: "Alberta Innovates is your First Stop", href: "/guides/apply-agriculture-agri-food-canada", description: "How to access federal funding for agriculture, agribusiness, and food processing...." },
    { title: "The ", href: "/guides/apply-irap-government-grants", description: "Detailed walkthrough of applying for IRAP government funding for innovation projects...." }
  ],
  lastUpdated: '2025-09-05',
    shortAnswer: " — key highlights include Focus: BioTech and Funding: $1M+. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Focus', value: 'BioTech', description: 'Life sciences', color: 'text-purple-600', iconName: 'Zap' },
      { label: 'Funding', value: '$1M+', description: 'R&D projects', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Stage', value: 'Clinical', description: 'Trials supported', color: 'text-blue-600', iconName: 'TrendingUp' },
      { label: 'Type', value: 'Mixed', description: 'Grants + loans', color: 'text-orange-600', iconName: 'Award' }
    ],
    expertTip: {
      title: "Regulatory Pathway Critical",
      type: 'warning',
      content: "Life sciences funding requires <strong>clear regulatory pathway</strong> (FDA/Health Canada). Demonstrate you understand approval process before applying."
    }
  },
  {
    id: 'canada-aerospace-defence-funding-guide',
    title: 'Canada Aerospace & Defence Funding Guide',
    slug: 'canada-aerospace-defence-funding-guide',
    description: 'Access specialized funding for aerospace and defence industry projects.',
    category: 'Canada',
    tags: ['Aerospace', 'Defence', 'Manufacturing'],
    readTime: '15 min',
    difficulty: 'Advanced',
    featured: false,
    highlights: [
      'Sector-specific programs',
      'Defence procurement',
      'Innovation support'
    ],
    relatedLinks: [
    { title: "8(a) Program is a Game-Changer", href: "/guides/sba-growth-accelerator-fund-guide", description: "Guide to applying for SBA funding supporting business accelerators and incubators...." },
    { title: "DOE Favors National Labs Partnerships", href: "/guides/california-loan-guarantee-guide", description: "Complete guide to accessing California state loan guarantees for small businesses...." },
    { title: "Alberta Innovates is your First Stop", href: "/guides/apply-agriculture-agri-food-canada", description: "How to access federal funding for agriculture, agribusiness, and food processing...." }
  ],
  lastUpdated: '2025-08-30',
    shortAnswer: " — key highlights include Sector: Aerospace and Max: $10M+. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Sector', value: 'Aerospace', description: 'Defence focus', color: 'text-blue-600', iconName: 'Rocket' },
      { label: 'Max', value: '$10M+', description: 'Large projects', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Security', value: 'Clearance', description: 'May be required', color: 'text-red-600', iconName: 'Shield' },
      { label: 'Contracts', value: 'DND', description: 'Defence procurement', color: 'text-purple-600', iconName: 'Flag' }
    ],
    expertTip: {
      title: "Defence Contracts = Long Sales Cycle",
      type: 'tip',
      content: "Aerospace/defence funding often requires <strong>2-3 years from application to contract</strong>. Have runway capital while pursuing these opportunities."
    }
  },
  {
    id: 'canada-manufacturing-funding-guide',
    title: 'Canada Manufacturing Funding Guide',
    slug: 'canada-manufacturing-funding-guide',
    description: 'Funding programs for manufacturing modernization, automation, and expansion.',
    category: 'Canada',
    tags: ['Manufacturing', 'Automation', 'Industry 4.0'],
    readTime: '14 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Manufacturing programs',
      'Automation funding',
      'Export support'
    ],
    relatedLinks: [
    { title: "The ", href: "/guides/apply-irap-government-grants", description: "Detailed walkthrough of applying for IRAP government funding for innovation projects...." },
    { title: "The Mentor is the Key", href: "/guides/bdc-women-entrepreneurs-financing-guide", description: "Access Business Development Bank of Canada financing specifically for women-owned businesses...." },
    { title: "Start with CDAP", href: "/guides/canada-life-sciences-funding-guide", description: "Comprehensive funding guide for biotech, medical devices, and life sciences companies...." }
  ],
  lastUpdated: '2025-08-28',
    shortAnswer: " — key highlights include Sector: Mfg and Focus: Auto/Tech. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Sector', value: 'Mfg', description: 'Manufacturing', color: 'text-blue-600', iconName: 'Factory' },
      { label: 'Focus', value: 'Auto/Tech', description: 'Industry 4.0', color: 'text-purple-600', iconName: 'Zap' },
      { label: 'Max', value: '$5M', description: 'Equipment/expansion', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Type', value: 'Multiple', description: 'Fed + provincial', color: 'text-orange-600', iconName: 'Award' }
    ],
    expertTip: {
      title: "Provincial Manufacturing Grants",
      type: 'tip',
      content: "Manufacturing grants vary widely by province. <strong>Ontario (SWODF/EODF) and Quebec (IQ) offer largest amounts</strong> for equipment and expansion."
    }
  },
  {
    id: 'canada-agri-food-funding-guide',
    title: 'Canada Agri-Food Funding Guide',
    slug: 'canada-agri-food-funding-guide',
    description: 'Complete funding guide for agriculture and food processing businesses.',
    category: 'Canada',
    tags: ['Agriculture', 'Food Processing', 'Agribusiness'],
    readTime: '13 min',
    difficulty: 'Intermediate',
    featured: false,
    highlights: [
      'Agri-food programs',
      'Farm innovation',
      'Processing modernization'
    ],
    relatedLinks: [
    { title: "Focus on Economic Impact", href: "/guides/women-entrepreneurship-loan-fund-guide", description: "Access low-interest loans through the Women Entrepreneurship Loan Fund program...." },
    { title: "Call First, Apply Later", href: "/guides/irap-innovation-application-guide", description: "Strategic guide for accessing IRAP innovation funding and technical advisory services...." },
    { title: "Defence Contracts = Long Sales Cycle", href: "/guides/canada-manufacturing-funding-guide", description: "Funding programs for manufacturing modernization, automation, and expansion...." }
  ],
  lastUpdated: '2025-08-25',
    shortAnswer: " — key highlights include Focus: Agri-Food and Range: $10K-5M. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Focus', value: 'Agri-Food', description: 'Farm + processing', color: 'text-green-600', iconName: 'Leaf' },
      { label: 'Range', value: '$10K-5M', description: 'Project scale', color: 'text-blue-600', iconName: 'DollarSign' },
      { label: 'Type', value: 'Multiple', description: 'Grants/loans/tax', color: 'text-purple-600', iconName: 'Award' },
      { label: 'Scope', value: 'National', description: 'All provinces', color: 'text-orange-600', iconName: 'MapPin' }
    ],
    expertTip: {
      title: "Ag Programs Are Fragmented",
      type: 'tip',
      content: "Agriculture funding comes from <strong>federal + provincial + regional agencies</strong>. Check all three levels simultaneously for maximum coverage."
    }
  },

  // Specialized Loan Programs
  {
    id: 'apply-csbfp-loans',
    title: 'Canada Small Business Financing Program Guide',
    slug: 'apply-csbfp-loans',
    description: 'How to access government-backed small business loans through CSBFP.',
    category: 'Canada',
    tags: ['CSBFP', 'Small Business', 'Loans'],
    readTime: '11 min',
    difficulty: 'Beginner',
    featured: false,
    highlights: [
      'Loan eligibility',
      'Program terms',
      'Application process'
    ],
    relatedLinks: [
    { title: "Pick the Right SBA Program", href: "/guides/sbir-research-grants-guide", description: "Complete guide to applying for Small Business Innovation Research (SBIR) Phase I & II grants...." },
    { title: "SBA Grant Application Process: Complete Step-by-Step Guide", href: "/guides/sba-application-process", description: "Master the SBA application process with our comprehensive guide. Learn requirements, document preparation, common mistak..." },
    { title: "Focus on Economic Impact", href: "/guides/women-entrepreneurship-loan-fund-guide", description: "Access low-interest loans through the Women Entrepreneurship Loan Fund program...." }
  ],
  lastUpdated: '2025-09-20',
    shortAnswer: " — key highlights include Max Loan: $1M and Equipment: $350K. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Max Loan', value: '$1M', description: 'Per borrower', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Equipment', value: '$350K', description: 'Max for assets', color: 'text-blue-600', iconName: 'Award' },
      { label: 'Leasehold', value: '$350K', description: 'Improvements', color: 'text-purple-600', iconName: 'Building' },
      { label: 'Guarantee', value: '85%', description: 'Government backed', color: 'text-orange-600', iconName: 'Shield' }
    ],
    expertTip: {
      title: "CSBFP Doesn't Replace Collateral",
      type: 'warning',
      content: "Banks still lend to YOU. The CSBFP guarantee protects <strong>the bank</strong>, not you. If you default, you still owe. But it makes getting approved easier for startups without assets."
    }
  },
  {
    id: 'apply-csbfp-government-financing',
    title: 'CSBFP Government Financing Application',
    slug: 'apply-csbfp-government-financing',
    description: 'Step-by-step guide to applying for CSBFP government-backed financing.',
    category: 'Canada',
    tags: ['CSBFP', 'Government Financing', 'Small Business'],
    readTime: '10 min',
    difficulty: 'Beginner',
    featured: false,
    highlights: [
      'Financing options',
      'Lender selection',
      'Documentation required'
    ],
    relatedLinks: [
    { title: "SBA Grant Application Process: Complete Step-by-Step Guide", href: "/guides/sba-application-process", description: "Master the SBA application process with our comprehensive guide. Learn requirements, document preparation, common mistak..." },
    { title: "The ", href: "/guides/apply-federal-grants", description: "Complete step-by-step guide for navigating the US federal grant application process including Grants.gov registration an..." },
    { title: "CA Guarantee vs SBA", href: "/guides/apply-strategic-innovation-fund", description: "How to apply for large-scale innovation funding through Canada\\..." }
  ],
  lastUpdated: '2025-09-18',
    shortAnswer: " — key highlights include Max: $1M and Fee: 2%. Our guide covers all eligible programs, application steps, and expert tips.",
    metrics: [
      { label: 'Max', value: '$1M', description: 'Total financing', color: 'text-green-600', iconName: 'DollarSign' },
      { label: 'Fee', value: '2%', description: 'Registration fee', color: 'text-blue-600', iconName: 'DollarSign' },
      { label: 'Term', value: '10-15 yr', description: 'Amortization', color: 'text-purple-600', iconName: 'Clock' },
      { label: 'Type', value: 'Secured', description: 'Asset-backed', color: 'text-orange-600', iconName: 'Shield' }
    ],
    expertTip: {
      title: "Shop Your Lender",
      type: 'tip',
      content: "<strong>All Canadian banks participate in CSBFP</strong>, but approval rates vary. If one bank rejects you, try another. The program is the same, but credit policies differ."
    }
  }
]

export function getGuideBySlug(slug: string): Guide | undefined {
  return guidesDatabase.find(guide => guide.slug === slug)
}

export function getGuidesByCategory(category: Guide['category']): Guide[] {
  return guidesDatabase.filter(guide => guide.category === category)
}

export function getFeaturedGuides(): Guide[] {
  return guidesDatabase.filter(guide => guide.featured)
}

export function getGuidesByTag(tag: string): Guide[] {
  return guidesDatabase.filter(guide =>
    guide.tags.some(t => t.toLowerCase().includes(tag.toLowerCase()))
  )
}

export function getAllGuides(): Guide[] {
  return guidesDatabase
}

export function getUSAGuides(): Guide[] {
  return guidesDatabase.filter(guide => guide.category === 'USA')
}

export function getCanadaGuides(): Guide[] {
  return guidesDatabase.filter(guide => guide.category === 'Canada')
}
