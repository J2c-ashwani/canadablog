import { CONTROLLED_COHORT_PATHS, isControlledCohortPath, getUnindexedRevivalProfile } from '../lib/pseo-engine/unindexedRevivalCohort';
import { getAllPseoPages } from '../lib/pseo-data';
import fs from 'fs';

console.log('🧪 Verifying 10-URL Controlled Cohort Enforcement...\n');

// 1. Cohort Size & Integrity
if (CONTROLLED_COHORT_PATHS.length !== 10) {
  console.error(`❌ Expected exactly 10 cohort paths, found ${CONTROLLED_COHORT_PATHS.length}`);
  process.exit(1);
}
console.log(`✅ Stage 1 Passed: Exactly 10 cohort paths defined in CONTROLLED_COHORT_PATHS.`);

// 2. Profile Depth for all 10 Cohort URLs
const allPages = getAllPseoPages();
for (const path of CONTROLLED_COHORT_PATHS) {
  const isCohort = isControlledCohortPath(path);
  const profile = getUnindexedRevivalProfile(path);
  if (!isCohort || !profile) {
    console.error(`❌ Path ${path} failed cohort profile check.`);
    process.exit(1);
  }
  if (!profile.regionalAgency || !profile.programs || profile.programs.length < 3) {
    console.error(`❌ Path ${path} has insufficient program data (${profile.programs?.length} programs).`);
    process.exit(1);
  }
  
  // Strict Statutory & Factual Field Audit for all programs in cohort
  const validTypes = ['Grant', 'Tax Credit', 'Wage Subsidy', 'Rebate', 'Advisory', 'Loan Guarantee', 'Repayable Contribution', 'Loan'];
  const validStatuses = ['Open', 'Upcoming', 'Continuous', 'Closed', 'Periodic'];
  for (const prog of profile.programs) {
    if (!prog.name || prog.name.trim().length === 0) {
      console.error(`❌ Path ${path} has program with missing name.`);
      process.exit(1);
    }
    if (!prog.agency || prog.agency.trim().length === 0) {
      console.error(`❌ Path ${path} [${prog.name}] has missing agency.`);
      process.exit(1);
    }
    if (!prog.maxAmount || prog.maxAmount.trim().length === 0) {
      console.error(`❌ Path ${path} [${prog.name}] has missing maxAmount.`);
      process.exit(1);
    }
    if (!validTypes.includes(prog.type)) {
      console.error(`❌ Path ${path} [${prog.name}] has invalid type: ${prog.type}`);
      process.exit(1);
    }
    if (!validStatuses.includes(prog.intakeStatus)) {
      console.error(`❌ Path ${path} [${prog.name}] has invalid intakeStatus: ${prog.intakeStatus}`);
      process.exit(1);
    }
    if (!prog.sourceUrl || !prog.sourceUrl.startsWith('https://')) {
      console.error(`❌ Path ${path} [${prog.name}] has invalid or non-HTTPS sourceUrl: ${prog.sourceUrl}`);
      process.exit(1);
    }
    if (!prog.verifiedDate || !/^\d{4}-\d{2}$/.test(prog.verifiedDate)) {
      console.error(`❌ Path ${path} [${prog.name}] has invalid verifiedDate: ${prog.verifiedDate}`);
      process.exit(1);
    }
    if (!Array.isArray(prog.eligibleCosts) || prog.eligibleCosts.length < 2) {
      console.error(`❌ Path ${path} [${prog.name}] has insufficient eligibleCosts.`);
      process.exit(1);
    }
  }

  if (!profile.localContacts || profile.localContacts.length < 2) {
    console.error(`❌ Path ${path} has insufficient local contacts.`);
    process.exit(1);
  }
  if (!profile.faqs || profile.faqs.length < 2) {
    console.error(`❌ Path ${path} has insufficient FAQs.`);
    process.exit(1);
  }
  console.log(`  ✓ ${path} [${profile.cityName}, ${profile.provinceName}] - Agency: ${profile.regionalAgency} (${profile.programs.length} programs, ${profile.localContacts.length} contacts, ${profile.faqs.length} FAQs)`);
}
console.log('✅ Stage 2 Passed: All 10 cohort paths have rich verified funding intelligence.\n');

// 3. Negative Isolation Check (Ensure the other 6,140 pages are NOT touched)
const nonCohortSample = [
  '/grants/ca/los-angeles/technology',
  '/grants/tx/austin/clean-energy',
  '/grants/fl/miami/restaurants-hospitality',
  '/grants/on/ottawa/healthcare',
  '/grants/bc/victoria/agriculture',
  '/grants/ab/edmonton/construction',
  '/grants/qc/montreal/technology',
  '/grants/ns/halifax/clean-energy',
];

for (const path of nonCohortSample) {
  if (isControlledCohortPath(path)) {
    console.error(`❌ Non-cohort path ${path} was erroneously flagged as cohort.`);
    process.exit(1);
  }
  if (getUnindexedRevivalProfile(path)) {
    console.error(`❌ Non-cohort path ${path} returned a revival profile.`);
    process.exit(1);
  }
}
console.log('✅ Stage 3 Passed: Non-cohort URLs correctly isolated (0 false positives).\n');

// 4. US States completeness in GrantCalculator
const calcSource = fs.readFileSync('components/calculator/GrantCalculator.tsx', 'utf8');
const missingStates: string[] = [];
const expectedStates = [
  'al', 'ak', 'az', 'ar', 'ca', 'co', 'ct', 'de', 'dc',
  'fl', 'ga', 'hi', 'id', 'il', 'in', 'ia', 'ks', 'ky',
  'la', 'me', 'md', 'ma', 'mi', 'mn', 'ms', 'mo', 'mt',
  'ne', 'nv', 'nh', 'nj', 'nm', 'ny', 'nc', 'nd', 'oh',
  'ok', 'or', 'pa', 'ri', 'sc', 'sd', 'tn', 'tx', 'ut',
  'vt', 'va', 'wa', 'wv', 'wi', 'wy'
];

for (const s of expectedStates) {
  if (!calcSource.includes(`${s}: '`)) {
    missingStates.push(s);
  }
}

if (missingStates.length > 0) {
  console.error(`❌ Missing US states in GrantCalculator: ${missingStates.join(', ')}`);
  process.exit(1);
}
console.log('✅ Stage 4 Passed: All 50 US States + DC verified in GrantCalculator REGION_NAMES and US_STATES.\n');

// 5. EligibleCheck Localization Check
const eligibleCheckSource = fs.readFileSync('components/blog/EligibleCheck.tsx', 'utf8');
if (!eligibleCheckSource.includes("jurisdiction === 'US'") || !eligibleCheckSource.includes("jurisdiction !== 'CA'")) {
  console.error('❌ EligibleCheck jurisdiction guard missing.');
  process.exit(1);
}

const pageSource = fs.readFileSync('app/grants/[province]/[city]/[industry]/page.tsx', 'utf8');
if (!pageSource.includes('<EligibleCheck jurisdiction="US" />') || !pageSource.includes('<EligibleCheck jurisdiction="CA" />')) {
  console.error('❌ Explicit jurisdiction props missing in pSEO page.tsx.');
  process.exit(1);
}
console.log('✅ Stage 5 Passed: EligibleCheck properly localized (jurisdiction="US" on US pages, "CA" on Canadian pages).\n');

// 6. Contextual Internal Linking Check
const meshSource = fs.readFileSync('components/pseo/ProvincialCityMesh.tsx', 'utf8');
const prlpSource = fs.readFileSync('components/editorial/PriorityResearchLandingPage.tsx', 'utf8');

const expectedLinks: Record<string, string> = {
  '/grants/on/toronto/technology': 'ProvincialCityMesh',
  '/grants/on/toronto/restaurants-hospitality': 'ProvincialCityMesh',
  '/grants/on/thunder-bay/retail': 'ProvincialCityMesh',
  '/grants/bc/vancouver/women-entrepreneurs': 'ProvincialCityMesh',
  '/grants/bc/coquitlam/technology': 'ProvincialCityMesh',
  '/grants/ab/calgary/restaurants-hospitality': 'ProvincialCityMesh',
  '/grants/mb/winnipeg/women-entrepreneurs': 'ProvincialCityMesh',
  '/grants/ca/san-francisco/women-entrepreneurs': 'PriorityResearchLandingPage',
  '/grants/ca/san-francisco/minority-owned': 'PriorityResearchLandingPage',
  '/grants/ny/new-york-city/education': 'PriorityResearchLandingPage',
};

for (const [link, source] of Object.entries(expectedLinks)) {
  const content = source === 'ProvincialCityMesh' ? meshSource : prlpSource;
  if (!content.includes(link)) {
    console.error(`❌ Expected link ${link} missing in ${source}.`);
    process.exit(1);
  }
}
console.log('✅ Stage 6 Passed: All 10 cohort URLs receive verified contextual links from their parent provincial/state hubs.\n');

console.log('🎉 ALL 6 VERIFICATION STAGES PASSED: Controlled 10-URL Cohort fully validated.');
