import {
  CartesianGrid,
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { money } from '../format'
import type { ScenarioParams } from '../types'
export default function Projection({
  data,
  plans,
  years,
}: {
  data: Record<string, number>[]
  plans: { s: ScenarioParams; color: string }[]
  years: number
}) {
  return (
    <ResponsiveContainer width="100%" height={270}>
      <LineChart
        data={data}
        margin={{ top: 12, right: 14, left: 0, bottom: 0 }}
      >
        <CartesianGrid vertical={false} stroke="var(--divider)" />
        <XAxis
          stroke="var(--muted)"
          dataKey="month"
          tickFormatter={(m) => (m % 12 === 0 ? m / 12 + 'y' : m + 'm')}
          ticks={Array.from({ length: years }, (_, i) => (i + 1) * 12)}
          minTickGap={24}
        />
        <YAxis
          stroke="var(--muted)"
          width={65}
          tickFormatter={(n) =>
            new Intl.NumberFormat('en-CA', {
              notation: 'compact',
              style: 'currency',
              currency: 'CAD',
            }).format(n)
          }
        />
        <Tooltip
          cursor={{ stroke: 'var(--muted)' }}
          contentStyle={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            color: 'var(--text)',
          }}
          labelFormatter={(n) => 'Month ' + n}
          formatter={(v) => money(Number(v))}
        />
        {plans.map(({ s, color }) => (
          <Line
            key={s.id}
            dataKey={s.id}
            name={s.name}
            dot={false}
            strokeWidth={2.5}
            stroke={color}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
