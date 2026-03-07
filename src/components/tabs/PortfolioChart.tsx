import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { ScenarioParams, SimulationSnapshot } from '../../types';
import { SCENARIO_COLORS } from '../../types';

function fmtCurrency(n: number): string {
  if (Math.abs(n) >= 1_000_000) return '$' + (n / 1_000_000).toFixed(2) + 'M';
  if (Math.abs(n) >= 1_000) return '$' + (n / 1_000).toFixed(0) + 'K';
  return '$' + n.toFixed(0);
}

export default function PortfolioChart({
  results,
  scenarios,
}: {
  results: Record<string, SimulationSnapshot[]>;
  scenarios: ScenarioParams[];
}) {
  const data = useMemo(() => {
    const maxLen = Math.max(...scenarios.map(sc => results[sc.id]?.length ?? 0));
    const points: Record<string, number | string>[] = [];
    for (let m = 0; m < maxLen; m++) {
      const point: Record<string, number | string> = { month: m + 1 };
      for (const sc of scenarios) {
        const snaps = results[sc.id];
        if (snaps && snaps[m]) {
          point[sc.id] = Math.round(snaps[m].investmentPortfolio);
        }
      }
      points.push(point);
    }
    return points;
  }, [results, scenarios]);

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Investment Portfolio Growth</h3>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <XAxis
            dataKey="month"
            tickFormatter={v => `${Math.round(v / 12)}yr`}
            tick={{ fontSize: 12 }}
          />
          <YAxis tickFormatter={fmtCurrency} tick={{ fontSize: 12 }} width={80} />
          <Tooltip
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any, name: any) => {
              const sc = scenarios.find(s => s.id === name);
              return [fmtCurrency(Number(value)), sc?.name ?? name];
            }}
            labelFormatter={v => `Month ${v}`}
          />
          <Legend formatter={(value: string) => scenarios.find(s => s.id === value)?.name ?? value} />
          {scenarios.map((sc, i) => (
            <Line
              key={sc.id}
              type="monotone"
              dataKey={sc.id}
              stroke={SCENARIO_COLORS[i % SCENARIO_COLORS.length]}
              dot={false}
              strokeWidth={2}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
