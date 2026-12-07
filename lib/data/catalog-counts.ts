import { grantsDatabase } from '@/lib/grants-data';
import { programsDatabase } from '@/lib/data/programs';
import { stateDetails } from '@/lib/data/stateDetails';

export interface CatalogCounts {
  benchmarkGrantsTotal: number;
  benchmarkActiveGrants: number;
  flagshipProgramsTotal: number;
  flagshipOpenPrograms: number;
  stateProgramsTotal: number;
  netStateProgramsAdded: number;
  duplicateExcludedCount: number;
  activeOrOpenCoreCount: number;
  combinedTrackedPrograms: number;
}

const normalizeProgramName = (name: string): string =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function getCatalogCounts(): CatalogCounts {
  const benchmarkGrantsTotal = grantsDatabase.length;
  const benchmarkActiveGrants = grantsDatabase.filter((g) => g.status === 'Active').length;
  const flagshipProgramsTotal = programsDatabase.length;
  const flagshipOpenPrograms = programsDatabase.filter((p) => p.status === 'Open').length;

  const coreNormalizedNames = new Set([
    ...grantsDatabase.map((g) => normalizeProgramName(g.name)),
    ...programsDatabase.map((p) => normalizeProgramName(p.name)),
  ]);

  let stateProgramsTotal = 0;
  const seenStatePrograms = new Set<string>();
  let netStateProgramsAdded = 0;
  let duplicateExcludedCount = 0;

  for (const [stateSlug, st] of Object.entries(stateDetails)) {
    for (const prog of st?.topPrograms || []) {
      stateProgramsTotal++;
      const normName = normalizeProgramName(prog.name);
      const stateKey = `${stateSlug}::${normName}`;
      if (coreNormalizedNames.has(normName) || seenStatePrograms.has(stateKey)) {
        duplicateExcludedCount++;
        continue;
      }
      seenStatePrograms.add(stateKey);
      netStateProgramsAdded++;
    }
  }

  return {
    benchmarkGrantsTotal,
    benchmarkActiveGrants,
    flagshipProgramsTotal,
    flagshipOpenPrograms,
    stateProgramsTotal,
    netStateProgramsAdded,
    duplicateExcludedCount,
    activeOrOpenCoreCount: benchmarkActiveGrants + flagshipOpenPrograms,
    combinedTrackedPrograms: benchmarkGrantsTotal + flagshipProgramsTotal + netStateProgramsAdded,
  };
}
