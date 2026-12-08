export interface CalculatorEstimateInput {
  province?: string;
  industry?: string;
  revenue?: string;
  goal?: string;
}

export interface CalculatorEstimateResult {
  base: number;
  max: number;
  grantCount: number;
}

/**
 * Authoritative deterministic grant count derived from province + industry + goal.
 * Matches GrantCalculator's pre-purchase program count display without randomness.
 */
export function computeDeterministicGrantCount(
  province = '',
  industry = '',
  goal = ''
): number {
  let count = 5;

  const provinceProgramCount: Record<string, number> = {
    on: 4,
    bc: 3,
    ab: 3,
    qc: 4,
    ns: 2,
    mb: 2,
    sk: 2,
    nb: 2,
    nl: 2,
    pe: 1,
    territories: 1,
    national: 3,
    ca: 3,
    ny: 3,
    tx: 2,
    fl: 2,
    il: 2,
    wa: 2,
    ma: 2,
    co: 2,
  };
  count += provinceProgramCount[province.toLowerCase()] ?? 1;

  const industryProgramCount: Record<string, number> = {
    technology: 4,
    manufacturing: 3,
    agriculture: 3,
    healthcare: 3,
    energy: 3,
    retail: 1,
    services: 1,
    other: 1,
  };
  count += industryProgramCount[industry.toLowerCase()] ?? 1;

  const goalProgramCount: Record<string, number> = {
    research: 3,
    expansion: 2,
    expansion_equipment: 2,
    hiring: 2,
    export: 2,
    digitize: 1,
    other: 0,
  };
  count += goalProgramCount[goal.toLowerCase()] ?? 0;

  return Math.min(Math.max(count, 6), 18);
}

/**
 * Authoritative GrantCalculator wizard funding-range estimate formula.
 * Shared across live Step 2-5 banner, Step 5 summary card, Step 6 hero,
 * restored sessions, and saved CRM lead payloads so all views stay identical.
 */
export function computeCalculatorEstimate(
  input: CalculatorEstimateInput
): CalculatorEstimateResult {
  let base = 50000;
  let max = 150000;

  if (input.revenue === '100k-500k') {
    base += 50000;
    max += 100000;
  }
  if (input.revenue === '500k-1m') {
    base += 150000;
    max += 200000;
  }
  if (input.revenue === 'over-1m') {
    base += 350000;
    max += 400000;
  }

  if (
    input.industry === 'technology' ||
    input.industry === 'agriculture' ||
    input.industry === 'manufacturing'
  ) {
    base = Math.round(base * 1.5);
    max = Math.round(max * 1.5);
  }

  if (input.goal === 'research' || input.goal === 'expansion') {
    base = Math.round(base * 1.25);
    max = Math.round(max * 1.25);
  }

  return {
    base,
    max,
    grantCount: computeDeterministicGrantCount(input.province, input.industry, input.goal),
  };
}
