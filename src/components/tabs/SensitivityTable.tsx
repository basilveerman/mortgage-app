import { useState, useMemo } from 'react';
import type { GlobalParams, ScenarioParams } from '../../types';
import { SCENARIO_COLORS } from '../../types';
import { sensitivitySweep } from '../../simulation';

const HORIZONS = [
  { label: '2yr', months: 24 },
  { label: '5yr', months: 60 },
  { label: '10yr', months: 120 },
  { label: '25yr', months: 300 },
];

function fmt(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-CA');
}

export default function SensitivityTable({
  scenarios,
  globalParams,
}: {
  scenarios: ScenarioParams[];
  globalParams: GlobalParams;
}) {
  const maxMonths = Math.max(...scenarios.map(s => s.amortizationYears * 12));
  const availableHorizons = HORIZONS.filter(h => h.months <= maxMonths);
  const [horizon, setHorizon] = useState(availableHorizons.find(h => h.months === 120) ?? availableHorizons[availableHorizons.length - 1]);

  const sweepData = useMemo(() => {
    return sensitivitySweep(globalParams, scenarios, horizon.months);
  }, [globalParams, scenarios, horizon]);

  // Build pairwise columns
  const pairs: [string, string][] = [];
  for (let i = 0; i < scenarios.length; i++) {
    for (let j = i + 1; j < scenarios.length; j++) {
      pairs.push([scenarios[i].id, scenarios[j].id]);
    }
  }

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
              <th className="text-left py-2 pr-3 font-medium text-gray-600">Rate</th>
              {scenarios.map((sc, i) => (
                <th key={sc.id} className="text-right py-2 px-2 font-medium" style={{ color: SCENARIO_COLORS[i % SCENARIO_COLORS.length] }}>
                  {sc.name}
                </th>
              ))}
              {pairs.map(([a, b]) => {
                const nameA = scenarios.find(s => s.id === a)?.name ?? '';
                const nameB = scenarios.find(s => s.id === b)?.name ?? '';
                const shortA = nameA.split(':')[0] || nameA.slice(0, 4);
                const shortB = nameB.split(':')[0] || nameB.slice(0, 4);
                return (
                  <th key={`${a}-${b}`} className="text-right py-2 px-2 font-medium text-gray-500 text-xs">
                    {shortA}-{shortB}
                  </th>
                );
              })}
              <th className="text-right py-2 px-2 font-medium text-gray-600">Best</th>
            </tr>
          </thead>
          <tbody>
            {sweepData.map(row => {
              let bestId = scenarios[0].id;
              let bestVal = -Infinity;
              for (const sc of scenarios) {
                const v = row.netWorths.get(sc.id) ?? 0;
                if (v > bestVal) {
                  bestVal = v;
                  bestId = sc.id;
                }
              }
              const bestName = scenarios.find(s => s.id === bestId)?.name ?? '';

              return (
                <tr key={row.rate} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-1.5 pr-3 font-medium text-gray-700">{(row.rate * 100).toFixed(0)}%</td>
                  {scenarios.map(sc => {
                    const v = row.netWorths.get(sc.id) ?? 0;
                    const isBest = sc.id === bestId;
                    return (
                      <td key={sc.id} className={`py-1.5 px-2 text-right ${isBest ? 'text-green-700 font-medium' : ''}`}>
                        {fmt(v)}
                      </td>
                    );
                  })}
                  {pairs.map(([a, b]) => {
                    const va = row.netWorths.get(a) ?? 0;
                    const vb = row.netWorths.get(b) ?? 0;
                    const diff = va - vb;
                    return (
                      <td key={`${a}-${b}`} className={`py-1.5 px-2 text-right text-xs ${diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-600' : ''}`}>
                        {diff > 0 ? '+' : ''}{fmt(diff)}
                      </td>
                    );
                  })}
                  <td className="py-1.5 px-2 text-right text-xs font-medium text-gray-600">
                    {bestName.split(':')[0] || bestName.slice(0, 6)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
