import { isUSMarket } from './mailer';

export interface FundingProgramHook {
  programPair: string;
  costFocus: string;
}

/**
 * Resolves verified public funding program examples and cost focuses
 * by normalized region and industry sector without relying on frozen scoring state.
 */
export function resolveProgramHook(
  province: string,
  industry: string,
  rawRegion?: string
): FundingProgramHook {
  const ind = String(industry || '').toLowerCase();
  const prov = String(province || '').toLowerCase();
  const isUS = isUSMarket(rawRegion || province);

  if (isUS) {
    if (/(tech|software|saas|ai|research|bio|clean|energy)/.test(ind)) {
      return {
        programPair: 'SBIR/STTR non-dilutive R&D awards and Federal IRC Section 41 R&D payroll tax offsets',
        costFocus: 'engineering, prototype validation, and technical payroll',
      };
    }
    if (/(agri|farm|food)/.test(ind)) {
      return {
        programPair: 'USDA REAP Guaranteed Loans, clean-energy tax credits, and SBA 7(a)/504 capital',
        costFocus: 'facility equipment, energy upgrades, and working capital',
      };
    }
    if (/(transport|trucking|freight|logistics|fleet)/.test(ind)) {
      return {
        programPair: 'SBA 7(a)/504 equipment financing, EPA clean-fleet rebates, and state workforce/CDL training reimbursements',
        costFocus: 'commercial vehicles, efficiency retrofits, driver training, and working capital',
      };
    }
    if (/(construct|trade|contract|manufactur|industrial)/.test(ind)) {
      return {
        programPair: 'SBA 504 fixed-asset financing, MEP manufacturing/modernization support, and state apprenticeship/training credits',
        costFocus: 'machinery, facility upgrades, skilled-trades hiring, and operating capital',
      };
    }
    if (/(health|med|clinic|dental|care)/.test(ind)) {
      return {
        programPair: 'HRSA/NIH health-innovation awards, SBA 7(a) practice expansion loans, and state workforce training grants',
        costFocus: 'clinical equipment, staff hiring/training, and facility expansion',
      };
    }
    return {
      programPair: 'SBA 7(a) / Express working capital and State Trade & workforce training reimbursements',
      costFocus: 'equipment, hiring, market expansion, and operating capital',
    };
  }

  if (/(agri|farm|food)/.test(ind)) {
    return {
      programPair: 'Sustainable Canadian Agricultural Partnership (AAFC, $10K–$250K+ cost-shared) and CSBFP equipment/property financing',
      costFocus: 'equipment, processing upgrades, and working capital',
    };
  }
  if (/(transport|trucking|freight|logistics|fleet)/.test(ind)) {
    return {
      programPair: `Canada Small Business Financing Program (CSBFP, up to $1.15M for vehicles & equipment), BDC commercial fleet financing, and ${province} workforce/clean-freight cost-share programs`,
      costFocus: 'fleet vehicles, aerodynamic/fuel-efficiency retrofits, safety & driver training, and working capital',
    };
  }
  if (/(tech|software|saas|ai|innovation|research|clean|energy)/.test(ind)) {
    const provProgram = prov.includes('alberta')
      ? 'Alberta Innovates vouchers (up to $100K)'
      : prov.includes('quebec')
        ? 'Quebec R&D tax credits'
        : `${province} innovation vouchers and workforce wage/training grants`;
    return {
      programPair: `CRA SR&ED (up to 64% R&D salary/wage credits), NRC IRAP ($50K–$500K+ project share), and ${provProgram}`,
      costFocus: 'technical payroll, product buildout, and non-dilutive stacking',
    };
  }
  if (/(construct|trade|contract|manufactur|industrial)/.test(ind)) {
    const provProgram = prov.includes('ontario')
      ? 'Ontario Skills Development Fund & regional manufacturing streams'
      : `${province} industrial modernization and apprenticeship training grants`;
    return {
      programPair: `CSBFP equipment & leasehold financing (up to $1.15M), BDC industrial capital, CRA SR&ED process-R&D credits, and ${provProgram}`,
      costFocus: 'machinery/equipment, automation, skilled-trades training, and working capital',
    };
  }
  if (prov.includes('ontario')) {
    return {
      programPair: 'Canada Small Business Financing Program (CSBFP, up to $150K working capital & $500K equipment), BDC fast-track capital, and Ontario Skills Development Fund',
      costFocus: 'equipment, leasehold buildouts, training, and working capital',
    };
  }
  return {
    programPair: `Canada Small Business Financing Program (CSBFP, up to $1.15M), BDC ${province} business financing (up to $100K online), and federal/provincial hiring & training grants`,
    costFocus: 'equipment, hiring/training, and expansion capital',
  };
}
