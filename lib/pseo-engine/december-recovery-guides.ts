import type { LocalGuide } from './local-indexing-pilot';

export const decemberRecoveryEditDate = '2026-12-09';

// Exact URLs from the Dec 9 excluded set. No fallback by city, province or sector.
export const decemberRecoveryGuides = new Map<string, LocalGuide>([
  ['/grants/bc/vancouver/technology', {
    editorialTitle: 'Vancouver tech funding: prototype research, pilots and first customers',
    question: 'Who can help a Vancouver startup test a prototype before its first sale?',
    answer: 'For a Vancouver startup, developing a new technology, testing it with a partner and selling it to the City are three different projects. An incorporated company with a technical obstacle can discuss the research with NRC IRAP. A team with a working product and a customer specification should look at pilot or purchasing opportunities instead.',
    routes: [
      {name:'The prototype still has a technical obstacle', detail:'NRC IRAP works with incorporated, for-profit firms operating in Canada with up to 500 full-time-equivalent employees. Describe what the team cannot yet make work, the experiment it will run and how it intends to commercialize the result. Meeting the entry criteria does not secure a contribution.', source:'NRC: who can receive innovation support', url:'https://nrc.canada.ca/en/support-technology-innovation/financial-support-technology-innovation'},
      {name:'You need a pilot partner in British Columbia', detail:'Innovate BC separates research and pilot funding from mentorship and adoption programs. Start with the pilot listings and check the specific call for its partner and intake terms. A coaching opportunity is useful, but it does not pay the engineering budget.', source:'Innovate BC: research, pilot and adoption programs', url:'https://www.innovatebc.ca/'},
      {name:'The product is ready for a municipal customer', detail:'Vancouver publishes tenders and proposals through its supplier portal. Match the product to an actual purchasing notice and use its question board to clarify specifications. Winning a contract means delivering to a buyer; it is not funding to invent the product.', source:'City of Vancouver: bids and supplier portal', url:'https://vancouver.ca/doing-business/bids-contracts-rfps-and-supplier-portal.aspx'},
    ],
    checklist:'For an advisor, prepare one page on the technical risk, experiment and expected commercial use. For a pilot partner, write down who will use the prototype, what success means and who pays for integration. For a bid, keep the solicitation number and buyer’s requirements separately.',
    faqs:[{question:'Can a sole proprietor assume they qualify for NRC IRAP?',answer:'No. The NRC lists incorporation and for-profit operation in Canada among its minimum requirements. A Vancouver address alone does not satisfy them.'}],
  }],
  ['/grants/on/toronto/construction', {
    editorialTitle:'Toronto construction funding: apprentice support versus city tenders',
    question:'Can a Toronto contractor get help training an apprentice or bidding on City work?',
    answer:'A Toronto contractor training an apprentice should check Ontario’s sponsor rules and training milestones. A contractor looking for paid municipal work should search Toronto’s bids portal. The first route may help with training costs; the second is a competition to deliver a job.',
    routes:[
      {name:'Before promising an apprenticeship place',detail:'A first-time sponsor must be approved by Skilled Trades Ontario. The sponsor ID is used to register the training agreement. Check whether your firm can provide the training for the specific trade before treating the new hire as a registered apprentice.',source:'Skilled Trades Ontario: sponsor an apprentice',url:'https://www.skilledtradesontario.ca/apprenticeship/sponsor-an-apprentice/'},
      {name:'When apprenticeship progress may trigger support',detail:'Ontario’s Achievement Incentive is tied to training progress and certification milestones for eligible sponsors. Ask which milestone applies to your registered apprentice; do not put a grant against the whole crew’s payroll or a new equipment purchase.',source:'Employment Ontario: Achievement Incentive',url:'https://eopg.labour.gov.on.ca/en/apprenticeship/achievement-incentive/'},
      {name:'If the goal is a Toronto construction contract',detail:'Search TO Bids for a reference number or work type. Distinguish an open solicitation from a pending or awarded contract. Read the buyer’s project documents before pricing labour, materials or subcontracting.',source:'City of Toronto: open solicitations and awards',url:'https://www.toronto.ca/business-economy/doing-business-with-the-city/searching-bidding-on-city-contracts/toronto-bids-portal/'},
    ],
    checklist:'Keep the apprentice’s trade, sponsor ID, registered agreement and milestone evidence together. For municipal work, use a separate file for the bid reference, closing date and scope. A tender price and an expected training payment are not interchangeable cash in a project budget.',
    faqs:[{question:'Is a City of Toronto tender a grant for tools or materials?',answer:'No. It is a request for a supplier to price and deliver specified work. The tender documents, not apprenticeship incentive rules, determine what the contract covers.'}],
  }],
  ['/grants/on/oakville/manufacturing', {
    editorialTitle:'Oakville manufacturing incentives: check the retrofit before ordering equipment',
    question:'When should an Oakville manufacturer apply for an electricity retrofit incentive?',
    answer:'An Oakville plant considering an energy-saving equipment upgrade should check the Retrofit rules before issuing a purchase order. Oakville Hydro points businesses to Save on Energy; a larger production line is not automatically an eligible energy-saving project.',
    routes:[
      {name:'Identify what will actually save electricity at the plant',detail:'Oakville Hydro distinguishes equipment retrofits from improvements to how an existing building operates. Separate the energy-saving component of the proposal from capacity expansion. Ask the supplier for electrical demand and run hours for both the existing unit and its replacement.',source:'Oakville Hydro: energy programs for large businesses',url:'https://oakvillehydro.com/saveonenergy/largebusinesses'},
      {name:'Check the purchase-order date before signing',detail:'Save on Energy says the application and participant agreement must precede a binding commitment, including an equipment order that has not yet been paid. Starting after submission but before pre-approval is at the applicant’s risk: the incentive can be smaller or denied.',source:'Save on Energy: binding commitments and retrofit approvals',url:'https://www.saveonenergy.ca/en/For-Business-and-Industry/Programs-and-incentives/Retrofit-Program/FAQs'},
    ],
    checklist:'For a compressor replacement, for example, keep the old nameplate photo, operating hours, proposed model, itemized quote and any signed order dates. If an order already exists, show it to the program reviewer rather than describing the project as uncommitted.',
    faqs:[{question:'Does waiting to pay the deposit keep an equipment project eligible?',answer:'Not necessarily. The Retrofit rules treat a purchase order or equipment order as a binding commitment even before payment. Check the order date against the application.'}],
  }],
  ['/grants/la/new-orleans/education', {
    editorialTitle:'New Orleans education funding: school contracts, research and workforce training',
    question:'Is there funding for a New Orleans education business, or does it need a school contract?',
    answer:'For a New Orleans education supplier, the first question is who will pay for what. A school purchasing software uses procurement. Building and evaluating a new education technology may fit a research competition. Louisiana FastStart is a service for qualifying employers, not a cash grant to open a tutoring center.',
    routes:[
      {name:'A district needs a product or service you already deliver',detail:'Use the Orleans Parish School Board’s solicitations page. Match your offer to a published request, confirm the issuing buyer and follow its vendor registration instructions. Being on a vendor list does not award a contract or pay for developing your curriculum.',source:'NOLA Public Schools: solicitations and vendor registration',url:'https://www.nolapublicschools.com/community/business-resources/solicitations'},
      {name:'You are developing a new learning technology',detail:'ED/IES SBIR supports development and evaluation of education technology. Define the prototype, learner problem and evaluation method, then check the solicitation. Funding research into a new tool is different from paying the ordinary costs of delivering lessons.',source:'Institute of Education Sciences: SBIR research scope',url:'https://ies.ed.gov/funding/research/programs/small-business-innovation-research-sbir'},
      {name:'Your company is expanding its own workforce',detail:'LED describes FastStart as customized recruitment and training for qualifying projects, assessed before work begins. A company that sells training is not eligible merely because it teaches; ask about the employer’s expansion and net permanent jobs.',source:'Louisiana Economic Development: how FastStart works',url:'https://www.opportunitylouisiana.gov/incentive/led-faststart/how-it-works'},
    ],
    checklist:'For a district bid, identify the buyer, scope and closing date. For research, write a testable learning question and identify who would evaluate the prototype. For employer training, prepare a hiring schedule. Do not present those three budgets as one request.',
    faqs:[{question:'Does being in Orleans Parish establish rural-program eligibility?',answer:'No such eligibility is assumed here. Check the specific program’s service boundary against the project address before relying on it.'}],
  }],
  ['/grants/wa/bellevue/education', {
    editorialTitle:'Bellevue EdTech: funding a prototype versus selling a finished service',
    question:'Can a Bellevue education company fund prototype testing or sell a finished service?',
    answer:'For a Bellevue EdTech company, a research contract and a customer contract solve different problems. ED/IES SBIR supports testing new education technology. Bellevue’s purchasing office buys goods and services for the City; its vendor roster is not a school grant or a source of prototype funding.',
    routes:[
      {name:'You still need evidence that learners benefit',detail:'Identify the learning problem, what is novel about the prototype and what a pilot would measure. The federal education research program supports iterative development and evaluation; check the current solicitation before promising a school a funded trial.',source:'Institute of Education Sciences: education technology research',url:'https://ies.ed.gov/funding/research/programs/small-business-innovation-research-sbir'},
      {name:'You already have a service to sell to the City',detail:'Bellevue lists competitive solicitations and distinguishes requests for proposals from requests for qualifications. Start with the scope and the named buyer. A City roster does not register your firm with every school or guarantee any sales.',source:'City of Bellevue: bids, proposals and qualifications',url:'https://bellevuewa.gov/city-government/departments/finance/bid-opportunities-rfps-and-rfqs'},
    ],
    checklist:'Write down which party needs the product: a municipal department, a school or a research partner. For a research proposal, describe the prototype and evaluation plan. For a purchasing request, note its reference, required deliverables and submission channel.',
    faqs:[{question:'Is a Bellevue address evidence that a tutoring business qualifies for rural funding?',answer:'No. Neither the City purchasing route nor the federal education research route relies on that assumption. Check the project and buyer instead.'}],
  }],
]);
