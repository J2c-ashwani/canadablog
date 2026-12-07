export interface Phase1RealityRow {
  program: string;
  administeringBody: string;
  instrumentType:
    | 'Non-Repayable Grant'
    | 'Cost-Shared Reimbursement'
    | 'Tax Credit'
    | '0% Repayable Contribution'
    | 'Term Loan / Microloan'
    | 'Loan Guarantee'
    | 'Training Benefit'
    | 'Procurement Certification'
    | 'Utility Rebate'
    | 'Equity Co-Investment';
  maxCap: string;
  cashOutlayRule: string;
  localFit: string;
}

export interface Phase1ProgramDeepDive {
  name: string;
  agency: string;
  instrument: string;
  fundingCap: string;
  officialUrl: string;
  linkLabel: string;
  howItActuallyWorks: string;
  citySpecificAngle: string;
  watchOutTrap: string;
}

export interface Phase1StackingStep {
  stepNumber: number;
  stageName: string;
  action: string;
  whySequenceHere: string;
  expectedOutcome: string;
}

export interface Phase1DisqualifierTrap {
  title: string;
  explanation: string;
}

export interface Phase1ChecklistItem {
  document: string;
  whyReviewersCheckIt: string;
  whereToPrepare: string;
}

export interface Phase1LocalOffice {
  name: string;
  districtNote: string;
  services: string[];
  url: string;
}

export interface Phase1FaqItem {
  question: string;
  answer: string;
}

export interface Phase1DeepGuide {
  path: string;
  reviewedDate: string;
  heroKicker: string;
  badgeText: string;
  calculatorHeadline: string;
  calculatorDescription: string;
  h1Question: string;
  shortAnswer: string;
  authorNoteHeadline: string;
  authorNoteParagraphs: string[];
  realityMatrixTitle: string;
  realityMatrixIntro: string;
  realityRows: Phase1RealityRow[];
  programsSectionTitle: string;
  programsSectionIntro: string;
  programDeepDives: Phase1ProgramDeepDive[];
  stackingTitle: string;
  stackingIntro: string;
  stackingSteps: Phase1StackingStep[];
  trapsTitle: string;
  disqualificationTraps: Phase1DisqualifierTrap[];
  checklistTitle: string;
  checklistIntro: string;
  documentChecklist: Phase1ChecklistItem[];
  localOfficesTitle: string;
  localOffices: Phase1LocalOffice[];
  closingHeadline: string;
  closingVerdict: string;
  faqs: Phase1FaqItem[];
}

import { PHASE1_CANADA_GUIDES } from './phase1-batch1-canada';
import { PHASE1_USA_GUIDES } from './phase1-batch2-usa';
import { PHASE2A_CANADA_GUIDES } from './phase2a-batch1-canada';
import { PHASE2A_USA_GUIDES } from './phase2a-batch2-usa';
import { PHASE3_CANADA_GUIDES } from './phase3-batch1-canada';
import { PHASE3_USA_GUIDES } from './phase3-batch2-usa';

const PHASE1_ALL_GUIDES: Record<string, Phase1DeepGuide> = {
  ...PHASE1_CANADA_GUIDES,
  ...PHASE1_USA_GUIDES,
  ...PHASE2A_CANADA_GUIDES,
  ...PHASE2A_USA_GUIDES,
  ...PHASE3_CANADA_GUIDES,
  ...PHASE3_USA_GUIDES,
};

export function getPhase1DeepGuide(path: string): Phase1DeepGuide | undefined {
  return PHASE1_ALL_GUIDES[path];
}

export function isPhase1DeepGuidePath(path: string): boolean {
  return Boolean(PHASE1_ALL_GUIDES[path]);
}
