import type { PseoPage } from '@/lib/pseo-data';
import type { ProgramDetails } from '@/lib/data/programs';
import { industryDatabase } from '@/lib/data/industry-pages';

const canada = new Set(['on','bc','ab','qc','mb','sk','ns','nl','nb','pe']);
const industryKeys: Record<string,string> = {
  technology:'saas-companies', agriculture:'agriculture', manufacturing:'manufacturers',
  healthcare:'healthcare-medtech', 'clean-energy':'clean-tech',
  'restaurants-hospitality':'restaurants-hospitality', retail:'retail',
  'non-profits':'non-profits', 'arts-entertainment':'media-entertainment',
  education:'education-training', logistics:'transportation-logistics', construction:'construction',
};

export function getPseoResearchFaqs(page: PseoPage) {
  const checks = PSEO_PROJECT_CHECKS[page.industrySlug];
  return [
    { question: `How should a ${page.industryName.toLowerCase()} business in ${page.cityName} choose funding?`,
      answer: `Start with the project and applicant rules, then confirm that the program covers ${page.cityName}, ${page.provinceName}. ${checks?.project || 'Separate research, equipment, hiring, and operating expenses.'} A directory listing does not establish eligibility or an award amount.` },
    { question: `What should applicants in ${page.cityName} prepare before applying?`,
      answer: `${checks?.documents || 'Prepare business registration, a project budget, and an implementation timeline.'} Check the current official application guide for mandatory documents and when costs become eligible.` },
    { question: `Can ${page.cityName} businesses combine different funding sources?`,
      answer: `This depends on each program’s rules, not a universal percentage for ${page.provinceName}. Disclose other assistance, identify overlapping project costs, and confirm grant, loan, and tax-credit interactions with the program owners before committing funds.` },
  ];
}

/** Presentation-only directory selection, not an eligibility or scoring engine. */
export function getPseoProgramEvidence(page: PseoPage, programs: ProgramDetails[]) {
  const country = canada.has(page.provinceSlug) ? 'Canada' : 'USA';
  const ids = new Set(industryDatabase[industryKeys[page.industrySlug]]?.programIds || []);
  const statusRank: Record<string, number> = { Open: 0, Upcoming: 1, Paused: 2, Closed: 3 };
  const records = programs
    .filter(p => {
      if (p.country !== country || !ids.has(p.id)) return false;
      if (p.officialWebsite?.includes('gov.example')) return false;
      const region = p.region.toLowerCase().trim();
      return region === 'federal' || region === page.provinceSlug || region === page.provinceName.toLowerCase()
        || (page.provinceSlug === 'nl' && region === 'newfoundland');
    })
    .sort((a, b) => {
      const sa = statusRank[a.status] ?? 4;
      const sb = statusRank[b.status] ?? 4;
      if (sa !== sb) return sa - sb;
      const aLocal = a.region.toLowerCase().trim() === 'federal' ? 1 : 0;
      const bLocal = b.region.toLowerCase().trim() === 'federal' ? 1 : 0;
      return aLocal - bLocal;
    });
  return {
    records,
    open: records.filter(p => p.status === 'Open'),
    upcoming: records.filter(p => p.status === 'Upcoming'),
    inactive: records.filter(p => p.status === 'Closed' || p.status === 'Paused'),
    audienceNeedsSector: ['women-entrepreneurs','minority-owned','veterans'].includes(page.industrySlug),
  };
}

// Editorial preparation prompts, not claims about agency eligibility or award amounts.
export const PSEO_PROJECT_CHECKS: Record<string, { project: string; documents: string; question: string }> = {
  technology: { project:'Separate experimental product development from routine software purchases.', documents:'Prepare a technical uncertainty summary, milestones, and a staff-time budget.', question:'Does the program support technical R&D, adoption of existing software, or commercialization?' },
  agriculture: { project:'Separate primary production, food processing, and farm technology investments.', documents:'Prepare the farm or business registration, equipment quotes, and project location.', question:'Is your applicant type and the proposed equipment included in the current intake?' },
  manufacturing: { project:'Separate production capacity, process R&D, and energy-efficiency investments.', documents:'Prepare equipment specifications, supplier quotes, installation costs, and staffing plans.', question:'Can equipment ordered before approval qualify, and is the support repayable?' },
  healthcare: { project:'Separate clinical research, regulated product development, and clinic operations.', documents:'Prepare a regulatory pathway, validation milestones, and research partner roles.', question:'Does the call fund a commercial company, a research institution, or a partnership?' },
  'clean-energy': { project:'Separate technology development from installation of an existing energy system.', documents:'Prepare engineering scope, installation quotes, baseline energy use, and ownership details.', question:'Is support a tax credit, utility rebate, repayable contribution, or competitive grant?' },
  'restaurants-hospitality': { project:'Separate kitchen equipment, energy retrofits, training, and ordinary operating costs.', documents:'Prepare lease permissions, itemized quotes, licenses, and a training or retrofit plan.', question:'Does the program include hospitality applicants and the specific project address?' },
  retail: { project:'Separate a storefront renovation, e-commerce project, and export initiative.', documents:'Prepare address and lease details, supplier quotes, and a project-specific budget.', question:'Is eligibility tied to a designated district, a new export market, or a particular expense?' },
  'non-profits': { project:'Separate community service delivery, capital work, and revenue-generating activity.', documents:'Prepare incorporation status, board authorization, a delivery budget, and beneficiary details.', question:'Does the fund accept your legal structure and the communities your project serves?' },
  'arts-entertainment': { project:'Separate an artistic production, cultural venue investment, and commercial media work.', documents:'Prepare a portfolio, rights ownership, production schedule, and partner commitments.', question:'Does the intake support individual artists, organizations, or commercial producers?' },
  education: { project:'Separate education technology R&D, course delivery, and employee training.', documents:'Prepare curriculum or technical scope, participant details, and training-provider credentials.', question:'Who must apply: the employer, training provider, researcher, or educational institution?' },
  logistics: { project:'Separate fleet replacement, emissions reduction, and new logistics technology.', documents:'Prepare vehicle specifications, fleet ownership details, routes, and equipment quotes.', question:'Are vehicle class, project location, and the proposed purchase date eligible?' },
  construction: { project:'Separate apprenticeship training, business equipment, and a client building project.', documents:'Prepare trades credentials, apprentice details, equipment quotes, and the project contract.', question:'Is the applicant the contractor, employer, building owner, or training organization?' },
  'women-entrepreneurs': { project:'Identify the business sector and project before filtering by ownership.', documents:'Prepare ownership percentages, operating location, legal structure, and a project budget.', question:'Is the opportunity a direct grant, a loan, procurement certification, or an advisory service?' },
  veterans: { project:'Identify the business sector and distinguish business support from individual veteran benefits.', documents:'Prepare business ownership details, service documentation if requested, and a project budget.', question:'Does veteran status qualify the business, or is the program intended for individuals or service organizations?' },
  'minority-owned': { project:'Identify the business sector and the precise ownership or community criteria.', documents:'Prepare ownership details, project location, legal structure, and any requested certification.', question:'Is funding paid to businesses directly, or to intermediaries delivering support?' },
};
