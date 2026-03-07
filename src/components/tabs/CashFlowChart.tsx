import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { ScenarioParams, SimulationSnapshot } from '../../types';
import { SCENARIO_COLORS } from '../../types';

export default function CashFlowChart({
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
      let maxOutflow = 0;
      for (const sc of scenarios) {
        const snaps = results[sc.id];
        if (snaps && snaps[m]) {
          point[sc.id] = Math.round(snaps[m].monthlyOutflow);
          maxOutflow = Math.max(maxOutflow, snaps[m].monthlyOutflow);
        }
      }
      point['budget'] = Math.round(maxOutflow);
      points.push(point);
    }
    return points;
  }, [results, scenarios]);

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Monthly Cash Outflow</h3>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <XAxis
            dataKey="month"
            tickFormatter={v => `${Math.round(v / 12)}yr`}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tickFormatter={v => `$${(v / 1000).toFixed(1)}K`}
            tick={{ fontSize: 12 }}
            width={70}
          />
          <Tooltip
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any, name: any) => {
              const v = Number(value);
              if (name === 'budget') return [`$${v.toLocaleString()}`, 'Budget (max)'];
              const sc = scenarios.find(s => s.id === name);
              return [`$${v.toLocaleString()}`, sc?.name ?? name];
            }}
            labelFormatter={v => `Month ${v}`}
          />
          <Legend formatter={(value: string) => {
            if (value === 'budget') return 'Budget (max)';
            return scenarios.find(s => s.id === value)?.name ?? value;
          }} />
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
          <Line
            type="monotone"
            dataKey="budget"
            stroke="#999"
            dot={false}
            strokeWidth={1}
            strokeDasharray="5 5"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
