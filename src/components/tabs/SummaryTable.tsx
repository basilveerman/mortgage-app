import { useState } from 'react';
import type { GlobalParams, ScenarioParams, SimulationSnapshot } from '../../types';
import { SCENARIO_COLORS } from '../../types';

const HORIZONS = [
  { label: '2yr', months: 24 },
  { label: '5yr', months: 60 },
  { label: '10yr', months: 120 },
  { label: '25yr', months: 300 },
];

function fmt(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-CA');
}

interface Row {
  label: string;
  key: keyof SimulationSnapshot;
  highlight?: 'max' | 'min';
}

const ROWS: Row[] = [
  { label: 'Mortgage Balance', key: 'mortgageBalance', highlight: 'min' },
  { label: 'HELOC Balance', key: 'helocBalance', highlight: 'min' },
  { label: 'Total Debt', key: 'totalDebt', highlight: 'min' },
  { label: 'Home Value', key: 'homeValue' },
  { label: 'Home Equity', key: 'homeEquity', highlight: 'max' },
  { label: 'Investment Portfolio', key: 'investmentPortfolio', highlight: 'max' },
  { label: 'Net Worth', key: 'netWorth', highlight: 'max' },
  { label: 'Mortgage Interest (cumul.)', key: 'cumulativeMortgageInterest', highlight: 'min' },
  { label: 'HELOC Interest (cumul.)', key: 'cumulativeHelocInterest', highlight: 'min' },
  { label: 'After-Tax Interest', key: 'cumulativeAfterTaxInterest', highlight: 'min' },
  { label: 'Monthly Outflow', key: 'monthlyOutflow', highlight: 'min' },
  { label: 'Total Contributions', key: 'contributionsTotal' },
  { label: 'Investment Gain', key: 'investmentGain', highlight: 'max' },
];

export default function SummaryTable({
  results,
  scenarios,
  globalParams,
}: {
  results: Record<string, SimulationSnapshot[]>;
  scenarios: ScenarioParams[];
  globalParams: GlobalParams;
}) {
  const maxMonths = globalParams.amortizationYears * 12;
  const availableHorizons = HORIZONS.filter(h => h.months <= maxMonths);
  const [horizon, setHorizon] = useState(availableHorizons.find(h => h.months === 120) ?? availableHorizons[availableHorizons.length - 1]);

  const getSnapshot = (scId: string): SimulationSnapshot | null => {
    const snaps = results[scId];
    if (!snaps || snaps.length === 0) return null;
    const targetMonth = Math.min(horizon.months, snaps.length);
    return snaps[targetMonth - 1] ?? null;
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {availableHorizons.map(h => (
          <button
            key={h.label}
            onClick={() => setHorizon(h)}
            className={`px-3 py-1 text-sm rounded ${
              horizon.label === h.label
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {h.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 pr-4 font-medium text-gray-600 min-w-[180px]">Metric</th>
              {scenarios.map((sc, i) => (
                <th key={sc.id} className="text-right py-2 px-2 font-medium min-w-[130px]" style={{ color: SCENARIO_COLORS[i % SCENARIO_COLORS.length] }}>
                  {sc.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(row => {
              const values = scenarios.map(sc => {
                const snap = getSnapshot(sc.id);
                return snap ? (snap[row.key] as number) : 0;
              });
              const best = row.highlight === 'max'
                ? Math.max(...values)
                : row.highlight === 'min'
                ? Math.min(...values)
                : null;

              return (
                <tr key={row.key} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className={`py-1.5 pr-4 text-gray-700 ${row.key === 'netWorth' ? 'font-bold' : ''}`}>
                    {row.label}
                  </td>
                  {values.map((v, i) => {
                    const isBest = best !== null && Math.abs(v - best) < 1;
                    const delta = best !== null && !isBest ? v - best : null;
                    return (
                      <td key={scenarios[i].id} className={`py-1.5 px-2 text-right ${row.key === 'netWorth' ? 'font-bold' : ''}`}>
                        <span className={isBest ? 'text-green-700 font-medium' : ''}>{fmt(v)}</span>
                        {delta !== null && (
                          <span className="block text-xs text-gray-400">
                            {delta > 0 ? '+' : ''}{fmt(delta)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
