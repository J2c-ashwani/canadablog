import React from 'react';
import { Building2, DollarSign, CheckCircle2, Clock, ShieldCheck, Award } from 'lucide-react';
import type { StateDetailedGrant, StateProgram } from '@/lib/data/stateDetails';
import { getAllPrograms, type ProgramDetails } from '@/lib/data/programs';
import { CANADA_PROVINCIAL_PROGRAMS } from '@/lib/pseo-engine/local-city-context';

interface RegionalFundingShowcaseProps {
  cityName: string;
  provinceName: string;
  provinceSlug: string;
  industryName: string;
  industrySlug?: string;
  isCanada: boolean;
  stateDetail?: StateDetailedGrant;
}

interface StandardizedRegionalProgram {
  name: string;
  agency: string;
  fundingAmount: string;
  fundingType: string;
  deadline: string;
  description: string;
  eligibility: string[];
}

const INDUSTRY_SEARCH_TERMS: Record<string, string[]> = {
  technology: ['tech', 'r&d', 'software', 'ai', 'innovation', 'research', 'digital', 'startup', 'cyber'],
  agriculture: ['agri', 'farm', 'food', 'rural', 'bio', 'clean', 'energy'],
  manufacturing: ['manufacturing', 'industrial', 'equipment', 'automation', 'production', 'supply', 'workforce', 'training'],
  healthcare: ['health', 'biotech', 'med', 'life sciences', 'clinical', 'pharma', 'research'],
  'clean-energy': ['clean', 'energy', 'green', 'solar', 'climate', 'ev', 'battery', 'carbon'],
  'women-entrepreneurs': ['small business', 'all', 'growth', 'entrepreneur', 'capital', 'training', 'export'],
  'restaurants-hospitality': ['small business', 'hospitality', 'tourism', 'food', 'retail', 'workforce', 'training', 'all'],
  retail: ['small business', 'retail', 'export', 'trade', 'digital', 'downtown', 'all'],
  'non-profits': ['community', 'non-profit', 'all', 'workforce', 'education', 'incubator'],
  veterans: ['small business', 'all', 'workforce', 'contract', 'manufacturing', 'service'],
  'minority-owned': ['small business', 'all', 'urban', 'entrepreneur', 'capital', 'growth'],
  'arts-entertainment': ['film', 'media', 'arts', 'culture', 'creative', 'digital', 'tourism'],
  education: ['education', 'training', 'workforce', 'tech', 'research', 'skills'],
  logistics: ['logistics', 'distribution', 'transport', 'supply', 'warehousing', 'goods', 'manufacturing'],
  construction: ['construction', 'infrastructure', 'manufacturing', 'clean', 'trades', 'workforce', 'training'],
};

function rankStateProgramsByIndustry(programs: StateProgram[], industrySlug?: string): StateProgram[] {
  const terms = (industrySlug && INDUSTRY_SEARCH_TERMS[industrySlug]) || ['small business', 'all'];
  return [...programs].sort((a, b) => {
    const score = (prog: StateProgram) => {
      const hay = `${prog.industries?.join(' ') || ''} ${prog.name} ${prog.description}`.toLowerCase();
      return terms.reduce((acc, term) => (hay.includes(term) ? acc + 1 : acc), 0);
    };
    return score(b) - score(a);
  });
}

export default function RegionalFundingShowcase({
  cityName,
  provinceName,
  provinceSlug,
  industryName,
  industrySlug,
  isCanada,
  stateDetail,
}: RegionalFundingShowcaseProps) {
  const regionalPrograms: StandardizedRegionalProgram[] = React.useMemo(() => {
    if (isCanada) {
      const curated = getAllPrograms().filter(
        (p: ProgramDetails) =>
          !p.officialWebsite?.includes('gov.example') &&
          (p.region?.toLowerCase() === provinceName.toLowerCase() ||
            p.region?.toLowerCase().includes(provinceName.toLowerCase()))
      );

      const provFallbacks = (CANADA_PROVINCIAL_PROGRAMS[provinceSlug.toLowerCase()] || []).map((p) => ({
        name: p.name,
        agency: `${provinceName} / Regional Agency`,
        fundingAmount: p.fundingAmount,
        fundingType: 'Regional Program',
        deadline: 'Check agency cycle',
        description: `${provinceName} business and regional development pathway serving ${cityName} ${industryName.toLowerCase()} projects.`,
        eligibility: [
          `Registered enterprise in ${cityName}, ${provinceName}`,
          `${industryName} commercial or training project scope`,
        ],
      }));

      const curatedCards = curated.map((p) => ({
        name: p.name,
        agency: p.agency,
        fundingAmount: p.fundingAmount,
        fundingType: p.fundingType || p.category || 'Grant',
        deadline: p.deadlineType || 'Check current intake',
        description: `${p.region} program covering ${cityName} ${industryName.toLowerCase()} businesses (${p.fundingType.toLowerCase()}).`,
        eligibility: p.eligibility?.slice(0, 2) || [
          `Active business in ${provinceName}`,
          `Operations inside ${cityName}`,
        ],
      }));

      const seenNames = new Set(curatedCards.map((c) => c.name.toLowerCase()));
      const merged = [
        ...curatedCards,
        ...provFallbacks.filter((f) => !seenNames.has(f.name.toLowerCase())),
      ];
      return merged.slice(0, 3);
    } else if (stateDetail?.topPrograms && stateDetail.topPrograms.length > 0) {
      const ranked = rankStateProgramsByIndustry(stateDetail.topPrograms, industrySlug);
      return ranked.slice(0, 3).map((p) => ({
        name: p.name,
        agency: p.agency,
        fundingAmount: p.fundingAmount,
        fundingType: p.fundingType,
        deadline: p.deadline,
        description: p.description,
        eligibility: p.eligibility?.slice(0, 1) || [
          `Active commercial operations in ${cityName}, ${stateDetail.name}`,
        ],
      }));
    }

    return [];
  }, [isCanada, provinceName, provinceSlug, cityName, industryName, industrySlug, stateDetail]);

  if (regionalPrograms.length === 0) {
    return null;
  }

  return (
    <div id="regional-funding-showcase" className="mt-14 mb-10">
      <div className="flex items-center gap-3 mb-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          Regional Program Directory
        </span>
        <span className="text-xs text-slate-500 font-medium">{provinceName} Focus · 2026 Research</span>
      </div>

      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
        {provinceName} State & Provincial Programs for {cityName} {industryName}
      </h2>
      <p className="text-base text-slate-600 mb-8 max-w-3xl leading-relaxed">
        Beyond broad federal opportunities, businesses located in <strong>{cityName}</strong> can qualify for targeted {provinceName} programs. These specific funding streams are governed by provincial/state economic authorities and do not require giving up equity:
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {regionalPrograms.map((program, idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {program.agency}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                  {program.fundingType}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2">
                {program.name}
              </h3>

              <div className="flex items-center gap-2 mb-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-extrabold text-sm border border-emerald-200/60">
                  <DollarSign className="w-4 h-4 text-emerald-600 -mr-1" />
                  {program.fundingAmount}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {program.deadline}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                {program.description}
              </p>

              <div className="border-t border-slate-100 pt-3 mb-4">
                <h4 className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  Key Eligibility Criteria
                </h4>
                <ul className="space-y-1.5">
                  {program.eligibility.map((crit, cIdx) => (
                    <li key={cIdx} className="text-xs text-slate-600 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{crit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-[11px] text-slate-600 flex items-center justify-between">
              <span>Local Application Advice ({cityName}):</span>
              <a
                href="#calculator"
                className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                Check Eligibility &rarr;
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
