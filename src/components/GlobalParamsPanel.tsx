import type { GlobalParams } from '../types'
import { Field } from './Fields'
export default function GlobalParamsPanel({
  g,
  update,
}: {
  g: GlobalParams
  update: (p: Partial<GlobalParams>) => void
}) {
  const field = (k: keyof GlobalParams, label: string, min = 0, max = 1e9) => (
    <Field
      label={label}
      value={Number(g[k])}
      min={min}
      max={max}
      integer={k === 'years'}
      onChange={(v) => update({ [k]: v })}
    />
  )
  return (
    <section className="panel">
      <h2>Household assumptions</h2>
      <div className="fields">
        {field('homePrice', 'Home price ($)')}
        {field('capital', 'Starting cash ($)')}
        {field('reserve', 'Cash reserve ($)')}
        {field('budget', 'Monthly budget ($)')}
        {field('years', 'Horizon (years)', 1, 30)}
      </div>
      <p>
        Budget is take-home income left after non-housing expenses. Unused funds
        are invested monthly. The reserve stays in cash.
      </p>
      <details>
        <summary>Market, tax & eligibility assumptions</summary>
        <div className="fields">
          {field('homeAppreciationRate', 'Home growth (%/yr)', -99, 100)}
          {field('investmentReturnRate', 'Net return (%/yr)', -99, 100)}
          {field('inflation', 'Cost inflation (%/yr)', -99, 100)}
          {field('rateShift', 'Rate shock (points)', -99, 100)}
          {field('taxRate', 'Marginal tax (%)', 0, 100)}
          {field('premiumTax', 'Tax on premium (%)', 0, 100)}
        </div>
        <label>
          <input
            type="checkbox"
            checked={g.firstBuyer}
            onChange={(e) => update({ firstBuyer: e.target.checked })}
          />{' '}
          Eligible first-time buyer
        </label>
        <p>
          Enter investment returns after taxes and fees. A permanent shock from
          year two affects variable rates, HELOCs and future renewals, floored
          at 0%. Enter applicable provincial tax on the insurance premium for
          ON, QC or SK.
        </p>
      </details>
    </section>
  )
}
