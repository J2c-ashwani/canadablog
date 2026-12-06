import React from 'react';
import { BarChart3 } from 'lucide-react';
import type { ProgramDetails } from '@/lib/data/programs';

export default function FundingDensitySnapshot({ programs }: { programs?: ProgramDetails[] }) {

  return (
    <div className="bg-indigo-50 border border-indigo-200 p-6 rounded-xl mb-8">
      <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2 m-0 mb-4">
        <BarChart3 className="w-5 h-5 text-indigo-600" />
        Funding Research Snapshot
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg text-center border border-indigo-100">
          <p className="text-2xl font-bold text-indigo-700">{programs ? programs.filter(p => p.status === 'Open').length : 'Check intake'}</p>
          <p className="text-xs text-gray-500 mt-1">Shortlist records marked open</p>
        </div>
        <div className="bg-white p-4 rounded-lg text-center border border-indigo-100">
          <p className="text-2xl font-bold text-indigo-700">{programs ? programs.filter(p => p.status === 'Upcoming').length : 'Check dates'}</p>
          <p className="text-xs text-gray-500 mt-1">Shortlist records marked upcoming</p>
        </div>
        <div className="bg-white p-4 rounded-lg text-center border border-indigo-100">
          <p className="text-2xl font-bold text-indigo-700">{programs ? programs.filter(p => p.status === 'Paused' || p.status === 'Closed').length : 'Check status'}</p>
          <p className="text-xs text-gray-500 mt-1">Shortlist records paused or closed</p>
        </div>
        <div className="bg-white p-4 rounded-lg text-center border border-indigo-100">
          <p className="text-2xl font-bold text-indigo-700">Not measured</p>
          <p className="text-xs text-gray-500 mt-1">Local approval rate</p>
        </div>
      </div>
      <p className="text-xs text-indigo-600 mt-4 italic">
        Counts describe FSI Digital’s research shortlist, not all regional funding or your eligibility. Confirm current intake status with the program owner; we do not have a verified local success-rate dataset.
      </p>
    </div>
  );
}
