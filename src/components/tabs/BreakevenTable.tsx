import { useMemo } from 'react';
import type { GlobalParams, ScenarioParams } from '../../types';
import { findBreakeven } from '../../simulation';

const HORIZONS = [
  { label: '2yr', months: 24 },
  { label: '5yr', months: 60 },
  { label: '10yr', months: 120 },
];

export default function BreakevenTable({
  scenarios,
  globalParams,
}: {
  scenarios: ScenarioParams[];
  globalParams: GlobalParams;
}) {
  const pairs: [ScenarioParams, ScenarioParams][] = [];
  for (let i = 0; i < scenarios.length; i++) {
    for (let j = i + 1; j < scenarios.length; j++) {
      pairs.push([scenarios[i], scenarios[j]]);
    }
  }

  const maxMonths = Math.max(...scenarios.map(s => s.amortizationYears * 12));
  const availableHorizons = HORIZONS.filter(h => h.months <= maxMonths);

  const breakevenData = useMemo(() => {
    const data: Record<string, Record<string, { rate: number | null; message: string | null }>> = {};
    for (const [s1, s2] of pairs) {
      const key = `${s1.id}|${s2.id}`;
      data[key] = {};
      for (const h of availableHorizons) {
        data[key][h.label] = findBreakeven(globalParams, scenarios, s1.id, s2.id, h.months);
      }
    }
    return data;
  }, [globalParams, scenarios, pairs, availableHorizons]);

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-3">
        Breakeven Return Rates
      </h3>
      <p className="text-xs text-gray-500 mb-4">
        The investment return rate at which two scenarios produce equal net worth.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 pr-4 font-medium text-gray-600">Pair</th>
              {availableHorizons.map(h => (
                <th key={h.label} className="text-right py-2 px-3 font-medium text-gray-600">{h.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pairs.map(([s1, s2]) => {
              const key = `${s1.id}|${s2.id}`;
              return (
                <tr key={key} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-2 pr-4 text-gray-700 font-medium">
                    {s1.name} vs {s2.name}
                  </td>
                  {availableHorizons.map(h => {
                    const result = breakevenData[key]?.[h.label];
                    if (!result) return <td key={h.label} className="py-2 px-3 text-right">-</td>;
                    if (result.rate !== null) {
                      return (
                        <td key={h.label} className="py-2 px-3 text-right font-medium text-blue-700">
                          {(result.rate * 100).toFixed(2)}%
                        </td>
                      );
                    }
                    return (
                      <td key={h.label} className="py-2 px-3 text-right text-xs text-gray-500">
                        {result.message}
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
