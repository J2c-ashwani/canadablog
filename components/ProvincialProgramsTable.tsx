import React from 'react';

interface ProvincialProgramsTableProps {
  headers: [string, string, string, string];
  rows: readonly [string, string, string, string][];
}

export function ProvincialProgramsTable({ headers, rows }: ProvincialProgramsTableProps) {
  return (
    <div className="w-full min-w-0">
      {/* Mobile Card View (< sm) so tables never clip or overflow 320px-414px viewports */}
      <div className="sm:hidden space-y-3">
        {rows.map(([program, amount, bestFor, status], i) => (
          <div
            key={program}
            className={`rounded-lg border p-3.5 text-xs ${
              i % 2 === 0 ? 'bg-white border-blue-100' : 'bg-blue-50/70 border-blue-200'
            }`}
          >
            <div className="font-semibold text-blue-900 text-sm mb-1.5">{program}</div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center rounded-md bg-green-100 px-2 py-0.5 font-semibold text-green-800">
                {amount}
              </span>
              <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                {status}
              </span>
            </div>
            <p className="text-gray-700 leading-relaxed">
              <span className="font-semibold text-gray-900">{headers[2]}: </span>
              {bestFor}
            </p>
          </div>
        ))}
      </div>

      {/* Desktop / Tablet Responsive Table (>= sm) */}
      <div className="hidden sm:block w-full min-w-0 overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[540px] text-sm border-collapse">
          <thead>
            <tr className="bg-blue-800 text-white">
              {headers.map((header) => (
                <th key={header} className="text-left p-3 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([program, amount, bestFor, status], i) => (
              <tr key={program} className={i % 2 === 0 ? 'bg-white' : 'bg-blue-50'}>
                <td className="p-3 font-semibold text-blue-900 text-xs">{program}</td>
                <td className="p-3 text-green-700 font-medium text-xs">{amount}</td>
                <td className="p-3 text-gray-600 text-xs">{bestFor}</td>
                <td className="p-3 text-gray-500 text-xs">{status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
