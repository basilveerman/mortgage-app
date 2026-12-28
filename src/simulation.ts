import type { GlobalParams, ScenarioParams } from './types.ts'
import { purchase, issues } from './validation.ts'

export function monthly(rate: number) {
  return Math.expm1(Math.log1p(rate / 200) / 6)
}

export function payment(balance: number, r: number, n: number) {
  return r === 0 ? balance / n : (balance * r) / -Math.expm1(-n * Math.log1p(r))
}

export function simulate(g: GlobalParams, s: ScenarioParams) {
  const errors = issues(g, s)
  if (errors.length) throw new Error(errors.join(' '))
  const rent = s.kind === 'rent'
  const { price, loan, upfront, premium } = purchase(g, s)
  const n = s.amortizationYears * 12
  const term = s.term * 12
  const growth = (1 + g.investmentReturnRate / 100) ** (1 / 12)
  const initial = g.capital - g.reserve - upfront
  let debt = loan,
    line = rent ? 0 : s.helocInitialDraw
  let portfolio = initial + line,
    cashAdded = 0,
    borrowed = line
  let interest = 0,
    lineInterest = 0,
    benefit = 0,
    operating = 0,
    peak = 0
  let rate = s.mortgageRate,
    instalment = 0,
    triggered = false
  let gapMonth = 0,
    depleted = 0
  const rows = []
  for (let i = 0; i < g.years * 12; i++) {
    const month = i + 1
    const year = Math.floor(i / 12)
    const factor = (1 + g.inflation / 100) ** year
    const home = price * (1 + g.homeAppreciationRate / 100) ** (month / 12)
    const renewal = i > 0 && i % term === 0
    // Market shock starts in year two. Renewal quotes include the baseline spread.
    const shift = year ? g.rateShift : 0
    if (i >= term) rate = Math.max(0, s.renewal + shift)
    else if (s.kind !== 'fixed') rate = Math.max(0, s.mortgageRate + shift)
    const r = s.kind === 'fixed' ? monthly(rate) : rate / 1200
    if (debt > 0 && (!i || renewal || s.kind === 'variable'))
      instalment = payment(debt, r, n - i)
    const cost = debt * r
    if (debt > 0 && instalment <= cost) {
      // Representative trigger policy: recast to original payoff date.
      triggered = true
      instalment = payment(debt, r, n - i)
    }
    const principal = i >= n - 1 ? debt : Math.min(debt, instalment - cost)
    debt = Math.max(0, debt - principal)
    if (debt < 1e-7) debt = 0
    interest += cost
    const lineCost = (line * Math.max(0, s.helocRate + shift)) / 1200
    lineInterest += lineCost
    // Combined plan credit above 65% must amortize without readvance.
    const draw =
      !rent && s.smithManoeuvre
        ? Math.min(principal, Math.max(0, price * 0.65 - debt - line))
        : 0
    line += draw
    borrowed += draw
    const housing =
      factor *
        (s.utilities +
          (rent
            ? s.tenantInsurance
            : s.propertyTax / 12 + s.insurance + s.maintenance + s.condo)) +
      (rent ? s.rent * (1 + s.escalation / 100) ** year : 0)
    operating += housing
    const outflow = housing + principal + cost + lineCost
    peak = Math.max(peak, outflow)
    const surplus = g.budget - outflow
    if (!gapMonth && surplus < -0.005) gapMonth = month
    const refund =
      s.deductible && month % 12 === 0
        ? (lineInterest * g.taxRate) / 100 - benefit
        : 0
    benefit += refund
    // End-of-month deposits. Negative balances are unfunded cash, never invested.
    portfolio += Math.max(0, portfolio) * (growth - 1) + surplus + draw + refund
    if (!depleted && portfolio < -0.005) depleted = month
    cashAdded += surplus + refund
    const equity = home - debt - line
    const saleCost = rent ? 0 : (home * s.selling) / 100 + s.exit
    const wealth = equity + portfolio + g.reserve
    rows.push({
      month,
      home,
      debt,
      line,
      equity,
      portfolio,
      wealth,
      afterSale: wealth - saleCost,
      outflow,
      peak,
      interest,
      lineInterest,
      benefit,
      operating,
      surplus,
      principal,
      instalment: principal + cost,
      rate: rent ? 0 : rate,
      triggered,
      gapMonth,
      depleted,
      saleCost,
      initial,
      cashAdded,
      borrowed,
      gains: portfolio - initial - borrowed - cashAdded,
      sunk:
        operating +
        interest +
        lineInterest -
        benefit +
        premium +
        upfront -
        (rent ? 0 : s.downPayment) +
        saleCost,
    })
  }
  return rows
}

export type Row = ReturnType<typeof simulate>[number]

export function crossings(values: number[]) {
  if (values.every((x) => Math.abs(x) < 0.005)) return 'Equal throughout'
  const hits: string[] = []
  values.forEach((v, i) => {
    if (Math.abs(v) < 0.005 && (!i || Math.abs(values[i - 1]) >= 0.005))
      hits.push(String(i + 1))
    else if (
      i &&
      Math.abs(v) >= 0.005 &&
      Math.abs(values[i - 1]) >= 0.005 &&
      v * values[i - 1] < 0
    )
      hits.push(String(i + 1))
  })
  return hits.length ? hits.join(', ') : 'None'
}
