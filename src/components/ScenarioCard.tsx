import { useId } from 'react'
import { help } from '../help'
import { Help } from './Help'
import type { GlobalParams, ScenarioParams } from '../types'
import { issues, minimum, purchase } from '../validation'
import { Field } from './Fields'
import { money } from '../format'
export default function ScenarioCard({
  g,
  s,
  update,
  duplicate,
  remove,
  color,
}: {
  g: GlobalParams
  s: ScenarioParams
  update: (p: Partial<ScenarioParams>) => void
  duplicate?: () => void
  remove?: () => void
  color: string
}) {
  const id = useId()
  const field = (
    k: Exclude<keyof ScenarioParams, 'id'>,
    label: string,
    min = 0,
    max = 1e9,
  ) => (
    <Field
      text={help[k]}
      label={label}
      value={Number(s[k])}
      min={min}
      max={max}
      integer={min === 1}
      onChange={(v) => update({ [k]: v })}
    />
  )
  const check = (k: Exclude<keyof ScenarioParams, 'id'>, label: string) => (
    <div className="field-title">
      <label>
        <input
          aria-describedby={id + k}
          type="checkbox"
          checked={Boolean(s[k])}
          onChange={(e) => update({ [k]: e.target.checked })}
        />
        {label}
      </label>
      <Help id={id + k} label={label} text={help[k]} />
    </div>
  )
  const { price, premium, tax, upfront, loan } = purchase(g, s)
  const rent = s.kind === 'rent'
  return (
    <article className="panel" style={{ borderTop: '4px solid ' + color }}>
      <div className="field-title">
        <input
          aria-describedby={id + 'name'}
          aria-label="Option name"
          className="name"
          value={s.name}
          maxLength={40}
          onChange={(e) => update({ name: e.target.value })}
        />
        <Help id={id + 'name'} label="Option name" text={help.name} />
      </div>
      <div className="field-title">
        <label htmlFor={id}>Housing option</label>
        <Help id={id + 'kind'} label="Housing option" text={help.kind} />
      </div>
      <select
        id={id}
        aria-describedby={id + 'kind'}
        value={s.kind}
        onChange={(e) =>
          update({ kind: e.target.value as ScenarioParams['kind'] })
        }
      >
        <option value="fixed">Fixed rate</option>
        <option value="variable">Variable · adjustable payment</option>
        <option value="level">Variable · fixed payment</option>
        <option value="rent">Rent & invest</option>
      </select>
      {rent ? (
        <div className="fields">
          {field('rent', 'Rent ($/mo)')}
          {field('escalation', 'Rent growth (%/yr)', -99, 100)}
          {field('tenantInsurance', 'Insurance ($/mo)')}
          {field('utilities', 'Utilities ($/mo)')}
          {field('moving', 'Upfront costs ($)')}
        </div>
      ) : (
        <>
          <div className="fields">
            {field('downPayment', 'Down payment ($)')}
            {field('mortgageRate', 'Initial rate (%)', 0, 100)}
            {field('term', 'Term (years)', 1, 10)}
            {field('amortizationYears', 'Amortization (yr)', 1, 30)}
            {field('renewal', 'Renewal rate (%)', 0, 100)}
            {field('price', 'Price override ($)')}
          </div>
          <p>0 uses household price. Minimum down {money(minimum(price))}.</p>
          {check('newBuild', 'Eligible new build')}
          <details>
            <summary>Buying & selling costs</summary>
            <div className="fields">
              {field('transfer', 'Transfer taxes ($)')}
              {field('closing', 'Other closing ($)')}
              {field('moving', 'Move-in ($)')}
              {field('selling', 'Selling fee (%)', 0, 100)}
              {field('exit', 'Other exit costs ($)')}
            </div>
            <p>
              Use net taxes after rebates. Include legal, inspection, repair,
              discharge and early termination costs where applicable.
            </p>
          </details>
          <details>
            <summary>Ongoing costs</summary>
            <div className="fields">
              {field('propertyTax', 'Property tax ($/yr)')}
              {field('insurance', 'Insurance ($/mo)')}
              {field('utilities', 'Utilities ($/mo)')}
              {field('maintenance', 'Upkeep ($/mo)')}
              {field('condo', 'Condo fees ($/mo)')}
            </div>
          </details>
          <details
            open={s.smithManoeuvre || s.helocInitialDraw > 0 || undefined}
          >
            <summary>HELOC & Smith Manoeuvre</summary>
            <div className="fields">
              {field('helocInitialDraw', 'Initial draw ($)')}
              {field('helocRate', 'HELOC rate (%)', 0, 100)}
            </div>
            {check('smithManoeuvre', 'Reborrow principal to invest')}
            {check('deductible', 'Assume eligible interest deduction')}
            <p>
              Interest-only. New draws stop at 65% combined borrowing against
              original price. Verify deductibility and credit limits. The line
              remains outstanding.
            </p>
          </details>
          <p>
            Loan {money(loan)} including {money(premium)} premium. Premium tax
            due now {money(tax)}.
          </p>
        </>
      )}
      <strong>Cash needed · {money(upfront)}</strong>
      {issues(g, s).map((x) => (
        <p className="warn" key={x}>
          {x}
        </p>
      ))}
      <footer>
        {duplicate && <button onClick={duplicate}>Duplicate</button>}
        {remove && <button onClick={remove}>Remove</button>}
      </footer>
    </article>
  )
}
