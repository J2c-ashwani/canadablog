import { grantsDatabase } from '@/lib/grants-data';
import { programsDatabase } from '@/lib/data/programs';
import { stateDetails } from '@/lib/data/stateDetails';

export interface CatalogCounts {
  benchmarkGrantsTotal: number;
  benchmarkActiveGrants: number;
  flagshipProgramsTotal: number;
  flagshipOpenPrograms: number;
  stateProgramsTotal: number;
  combinedTrackedPrograms: number;
}

export function getCatalogCounts(): CatalogCounts {
  const benchmarkGrantsTotal = grantsDatabase.length;
  const benchmarkActiveGrants = grantsDatabase.filter((g) => g.status === 'Active').length;
  const flagshipProgramsTotal = programsDatabase.length;
  const flagshipOpenPrograms = programsDatabase.filter((p) => p.status === 'Open').length;
  const stateProgramsTotal = Object.values(stateDetails).reduce(
    (sum, st) => sum + (Array.isArray(st?.topPrograms) ? st.topPrograms.length : 0),
    0
  );
  return {
    benchmarkGrantsTotal,
    benchmarkActiveGrants,
    flagshipProgramsTotal,
    flagshipOpenPrograms,
    stateProgramsTotal,
    combinedTrackedPrograms: benchmarkGrantsTotal + flagshipProgramsTotal + stateProgramsTotal,
  };
}
