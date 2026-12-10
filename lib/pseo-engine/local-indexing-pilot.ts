import { getUnindexedRevivalProfile } from './unindexedRevivalCohort';
import { decemberRecoveryGuides } from './december-recovery-guides';
// Only individually reviewed URLs: GSC examples, verified lost landings or the original test.
export type LocalGuide = {
  question: string; answer: string; checklist: string;
  routes: { name: string; detail: string; source: string; url: string }[];
  editorialTitle?: string;
  faqs?: { question: string; answer: string }[];
};

const guides = new Map<string, LocalGuide>([
  ['/grants/nl/mount-pearl/women-entrepreneurs', {
    question:'Where can a woman starting a Mount Pearl business get advice or financing?',
    answer:'The Newfoundland and Labrador Organization of Women Entrepreneurs (NLOWE) has a Mount Pearl office. An early-stage founder can use its free startup advice without taking on debt. Its WEOC financing route is a loan, not a grant for being a woman business owner.',
    checklist:'Decide whether you need advice, support while becoming self-employed, or borrowed capital. For a loan discussion, bring a breakdown of startup costs and a monthly cash-flow forecast. For income support, ask for a separate assessment before assuming you qualify.',
    routes:[
      {name:'Planning a first business',detail:'NLOWE offers free startup services to women considering a business in Newfoundland and Labrador. Ask a startup advisor to review your plan before choosing a financing route.',source:'NLOWE startup services',url:'https://www.nlowe.org/start/'},
      {name:'Borrowing for the business',detail:'NLOWE is a local partner for the WEOC National Loan Program. It advertises loans up to CAD $50,000. The maximum is not an entitlement: compare the proposed payments with the cash available after operating expenses.',source:'NLOWE loan fund partner and funding information',url:'https://www.nlowe.org/'},
      {name:'Support while moving into self-employment',detail:'NLOWE helps assess applicants for provincial Self-Employment Assistance. This is a different application from a business loan. A startup advisor can check your circumstances before you apply.',source:'NLOWE self-employment assessment',url:'https://www.nlowe.org/sea-program/'}
    ]
  }],
  ['/grants/ns/halifax/veterans', {
    question:'Can a Halifax veteran use training benefits to finance a new business?',
    answer:'Separate your own training from the company’s expenses. Veterans Affairs Canada can consider eligible entrepreneurship training. That is not a grant to buy inventory, lease premises or meet payroll. For an Atlantic Canadian business project, ACOA has a separate financing route.',
    checklist:'Prepare two budgets. For your course, list its provider, price, dates and delivery method and apply before it begins. For the business, list the project costs, financing already available and how the company would repay a contribution.',
    routes:[
      {name:'If you need business training',detail:'The Veterans Affairs Education and Training Benefit policy includes entrepreneurial boot camps among possible short courses. The veteran must meet the benefit requirements and submit a plan for approval. Halifax residence by itself does not establish eligibility.',source:'Veterans Affairs Canada: education and short-course policy',url:'https://veterans.gc.ca/en/about-vac/reports-policies-and-legislation/policies/education-and-training-benefit'},
      {name:'If your Halifax business needs equipment or expansion capital',detail:'The Atlantic Canada Opportunities Agency describes its Business Development Program financing for entrepreneurs as interest-free and repayable. Discuss the specific project with ACOA rather than counting your veteran benefit as business capital.',source:'ACOA Business Development Program',url:'https://www.canada.ca/en/atlantic-canada-opportunities/services/business-development-program.html'}
    ]
  }],
  ['/grants/ak/anchorage/retail', {
    question: 'Can an Anchorage retailer get a grant for inventory or store equipment?',
    answer: 'Alaska lists retail as ineligible for its STEP export grant. For inventory or equipment, the state’s Small Business Economic Development program is a loan, not a grant, and funding in a community the size of Anchorage is limited. Check the location rule before budgeting around it.',
    checklist: 'Separate inventory, fixtures and payroll on your budget. For the state loan, identify the project address and the jobs created or retained there. Ask the Division of Investments about availability for that address before preparing a full application.',
    routes: [
      {name:'An online shop is still retail for the STEP eligibility check',detail:'Alaska’s published STEP rules exclude retail. Selling online or shipping an order abroad is not enough. If your firm also manufactures products, describe that activity to the state trade office and ask how it classifies the business before paying for export marketing.',source:'Alaska Office of International Trade: STEP eligibility and exclusions',url:'https://www.commerce.alaska.gov/web/StepGrant'},
      {name:'Equipment and working capital: check the location rule first',detail:'Alaska’s Small Business Economic Development loan normally serves communities below 30,000 residents. In larger communities funding is limited. The program also requires a job impact in an eligible area. A retail storefront address alone does not establish eligibility.',source:'Alaska Division of Investments: eligible areas and loan terms',url:'https://www.commerce.alaska.gov/web/inv/LoanPrograms/SmallBusinessDevelopment'},
      {name:'If the state loan is not a fit',detail:'The Alaska Small Business Development Center can help you prepare for a financing conversation and find lenders. It does not lend money itself. Bring a cash-flow projection showing how the shop would repay borrowing during slower months.',source:'Alaska SBDC: funding assistance',url:'https://aksbdc.org/services/business-counseling/funding/'}
    ]
  }],
  ['/grants/wa/tacoma/veterans', {
    question: 'Does veteran-owned certification fund a Tacoma business?',
    answer: 'Washington’s veteran-owned business certification helps state buyers find your business. It is not a startup grant or an award of a contract. A Tacoma business looking for sales to the city and one looking for money to buy equipment have different next steps.',
    checklist: 'For state sales, start with WEBS registration and gather the discharge and ownership documents WDVA accepts. For a city bid, write down the solicitation number, scope and due date. If you need equipment financing instead, price the equipment separately; do not count a prospective contract as cash available today.',
    routes: [
      {name:'Get recognized by state buyers',detail:'Register the business in Washington’s Electronic Business Solution (WEBS), then submit the supporting documents to the Washington Department of Veterans Affairs. Certification is free. Use the department’s instructions to redact sensitive information.',source:'Washington Department of Veterans Affairs: certification steps',url:'https://dva.wa.gov/veterans-service-members-and-their-families/veteran-owned-businesses'},
      {name:'Look for an actual Tacoma customer',detail:'Tacoma Purchasing lists services, supplies and public works opportunities. Choose a solicitation your business can deliver and check the city’s supplier registration instructions. A bid is an offer to deliver goods or services, not a grant application.',source:'City of Tacoma: purchasing and solicitations',url:'https://tacoma.gov/government/departments/finance/procurement-and-payables-division/purchasing/'}
    ]
  }]
]);

const thunderPath='/grants/on/thunder-bay/retail';
const thunder=getUnindexedRevivalProfile(thunderPath);
if(thunder) guides.set(thunderPath,{
  question:'Which Thunder Bay storefront costs can a retailer actually get help with?',
  answer:thunder.economicContext,
  checklist:'Start with the property and the work, not a general grant application. For a façade project take dated photos, get two estimates and confirm the boundary with Planning Services before work begins. For a new shop, check the Entrepreneur Centre’s next intake separately.',
  routes:[...thunder.programs.map(p=>({name:p.name,detail:p.coverage+'. '+p.maxAmount+'. '+p.localRelevance,source:p.agency,url:p.sourceUrl})),{name:'Rule out an unsuitable application',detail:thunder.faqs[0].answer,source:'NOHFC Grow stream: exclusions',url:'https://myportal.nohfc.ca/en/public/stream/?sdcid=31a93747-dd0d-ed11-b83d-000d3af4f400'}]
});
export const getLocalIndexingGuide = (path: string) => guides.get(path) ?? decemberRecoveryGuides.get(path);
