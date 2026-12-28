import { useState, lazy, Suspense } from 'react'
const Projection = lazy(() => import('./Projection'))
import { colors, type AppState } from '../types'
import { issues, purchase } from '../validation'
import { simulate, crossings, type Row } from '../simulation'
import { money } from '../format'

const metrics = {
  afterSale: 'After sale',
  wealth: 'Net worth',
  outflow: 'Cash flow',
  portfolio: 'Investments',
  debt: 'Mortgage',
  line: 'HELOC',
}
type Metric = keyof typeof metrics
const breakdown: [string, keyof Row][] = [
  ['Monthly housing at horizon', 'outflow'],
  ['Peak monthly housing', 'peak'],
  ['Left after housing at horizon ($/mo)', 'surplus'],
  ['Home value', 'home'],
  ['Mortgage balance', 'debt'],
  ['HELOC balance', 'line'],
  ['Home equity', 'equity'],
  ['Starting investment (own cash)', 'initial'],
  ['Net deposits incl. refunds', 'cashAdded'],
  ['Investments from HELOC', 'borrowed'],
  ['Investment gains', 'gains'],
  ['Portfolio', 'portfolio'],
  ['Mortgage interest', 'interest'],
  ['HELOC interest', 'lineInterest'],
  ['Estimated tax savings', 'benefit'],
  ['Rent & operating costs', 'operating'],
  ['Sale costs', 'saleCost'],
  ['Unrecoverable incl. sale', 'sunk'],
  ['Net worth', 'wealth'],
  ['After sale incl. cash set aside', 'afterSale'],
]
export default function ResultsDashboard({
  globalParams: g,
  scenarios,
}: AppState) {
  const [metric, select] = useState<Metric>('afterSale')
  const [tab, set] = useState('Projection')
  const plans = scenarios.flatMap((s, i) => {
    if (issues(g, s).length) return []
    const rows = simulate(g, s)
    return [{ s, rows, color: colors[i], last: rows.at(-1)! }]
  })
  const data = plans[0]?.rows.map(({ month }, i) =>
    Object.fromEntries([
      ['month', month],
      ...plans.map(({ s, rows }) => [s.id, Math.round(rows[i][metric])]),
    ]),
  )
  const funded = plans
    .filter((p) => !p.last.depleted)
    .sort((a, b) => b.last.afterSale - a.last.afterSale)
  const rates =
    tab === 'Sensitivity' ? Array.from({ length: 16 }, (_, i) => i - 2) : []
  const returns =
    tab === 'Breakeven'
      ? Array.from({ length: 71 }, (_, i) =>
          plans.map(
            (p) =>
              simulate({ ...g, investmentReturnRate: i / 2 - 5 }, p.s).at(-1)!
                .afterSale,
          ),
        )
      : []
  const pairs = plans.flatMap((a, i) =>
    plans.slice(i + 1).map((b) => ({ a, b })),
  )
  const header = (
    <thead>
      <tr>
        <th>CAD · year {g.years}</th>
        {plans.map((p) => (
          <th key={p.s.id} style={{ color: p.color }}>
            {p.s.name}
          </th>
        ))}
      </tr>
    </thead>
  )
  return (
    <section className="panel results">
      <div className="bar">
        <h2>{g.years}-year outlook</h2>
        <nav>
          {['Projection', 'Breakdown', 'Sensitivity', 'Breakeven'].map((t) => (
            <button key={t} aria-pressed={t === tab} onClick={() => set(t)}>
              {t}
            </button>
          ))}
        </nav>
      </div>
      {plans.length < scenarios.length && (
        <p className="warn">
          Incomplete comparison. Correct the highlighted options below to
          include them.
        </p>
      )}
      {plans.length > 0 && (
        <>
          <div className="tiles">
            {plans.map(({ s, last, color, rows }) => (
              <div className="tile" key={s.id}>
                <b style={{ color }}>
                  <i style={{ background: color }} />
                  {s.name}
                </b>
                <strong>{money(last.afterSale)}</strong> after sale
                <p>
                  {s.kind === 'rent'
                    ? 'Rent'
                    : s.kind === 'fixed'
                      ? s.term + 'y fixed'
                      : s.kind === 'level'
                        ? 'Variable · level'
                        : 'Variable · adjustable'}{' '}
                  · {money(rows[0].outflow)}/mo initially ·{' '}
                  {money(purchase(g, s).upfront)} upfront
                </p>
                <p>
                  {rows[0].surplus < 0 ? 'Shortfall' : 'Left'} after housing in
                  month 1 · {money(Math.abs(rows[0].surplus))}
                </p>
                {s.kind !== 'rent' && (
                  <p>Initial mortgage payment {money(rows[0].instalment)}/mo</p>
                )}
                {rows[s.term * 12]?.instalment > 0 && (
                  <p>
                    First renewal payment {money(rows[s.term * 12].instalment)}
                    /mo
                  </p>
                )}
                {last.gapMonth > 0 && (
                  <small>
                    First housing shortfall in month {last.gapMonth} ·
                    withdrawals needed
                  </small>
                )}
                {last.depleted > 0 && (
                  <small>
                    Unfunded in month {last.depleted} · projection assumes cash
                    gaps can be covered
                  </small>
                )}
                {last.triggered && (
                  <small>Trigger reached · payment reset</small>
                )}
              </div>
            ))}
          </div>
          {funded.length >= 2 && plans.length === scenarios.length && (
            <p className="lead">
              {funded[0].last.afterSale - funded[1].last.afterSale < 0.5 ? (
                'Top funded options are tied.'
              ) : (
                <>
                  <b>{funded[0].s.name}</b> leads {funded[1].s.name} by{' '}
                  <b>
                    {money(funded[0].last.afterSale - funded[1].last.afterSale)}
                  </b>{' '}
                  after sale among funded options.
                </>
              )}
            </p>
          )}
          {tab === 'Projection' && (
            <>
              <label className="metric">
                Chart
                <select
                  value={metric}
                  onChange={(e) => select(e.target.value as Metric)}
                >
                  {Object.entries(metrics).map(([k, v]) => (
                    <option value={k} key={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <Suspense fallback={<p>Loading chart…</p>}>
                <Projection data={data} plans={plans} years={g.years} />
              </Suspense>
              <p>
                After sale includes investments, cash set aside and home equity
                less exit costs. Renting has no home equity or sale costs. Cash
                flow shows gross monthly housing expenses.
              </p>
            </>
          )}
          {tab === 'Breakdown' && (
            <div className="scroll">
              <table>
                {header}
                <tbody>
                  {breakdown.map(([label, k]) => (
                    <tr key={k}>
                      <th>{label}</th>
                      {plans.map((p) => (
                        <td key={p.s.id}>{money(Number(p.last[k]))}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {tab === 'Sensitivity' && (
            <>
              <p>
                After-sale wealth by annual net investment return. An asterisk
                marks a funding gap.
              </p>
              <div className="scroll">
                <table>
                  {header}
                  <tbody>
                    {rates.map((r) => (
                      <tr key={r}>
                        <th>{r}% return</th>
                        {plans.map(({ s }) => {
                          const last = simulate(
                            { ...g, investmentReturnRate: r },
                            s,
                          ).at(-1)!
                          return (
                            <td key={s.id}>
                              {money(last.afterSale)}
                              {last.depleted ? ' *' : ''}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {tab === 'Breakeven' && (
            <>
              <p>
                Months when after-sale wealth ties or changes leader. Return
                thresholds are approximate, sampled every 0.5 percentage points
                from −5% to 30% at the chosen horizon. Includes hypothetical
                funding gaps.
              </p>
              {pairs.length === 0 && <p>Include two valid options.</p>}
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Pair</th>
                      <th>Month(s)</th>
                      <th>Net return</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pairs.map(({ a, b }) => {
                      const diff = a.rows.map(
                        (v, i) => v.afterSale - b.rows[i].afterSale,
                      )
                      const sweep = returns.map(
                        (row) => row[plans.indexOf(a)] - row[plans.indexOf(b)],
                      )
                      const roots = crossings(sweep).replace(/\d+/g, (x) => {
                        const i = Number(x) - 1
                        const offset =
                          Math.abs(sweep[i]) < 0.005
                            ? 0
                            : sweep[i] / (sweep[i] - sweep[i - 1])
                        return ((i - offset) / 2 - 5).toFixed(2) + '%'
                      })
                      return (
                        <tr key={a.s.id + b.s.id}>
                          <th>
                            {a.s.name} vs {b.s.name}
                          </th>
                          <td>{crossings(diff)}</td>
                          <td>{roots}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}
