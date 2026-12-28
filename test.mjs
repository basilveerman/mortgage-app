import test from 'node:test'
import assert from 'node:assert/strict'
import { monthly, payment, simulate, crossings } from './src/simulation.ts'
import { issues, purchase, minimum } from './src/validation.ts'
const g = {
  homePrice: 800000,
  capital: 200000,
  reserve: 15000,
  budget: 5500,
  years: 30,
  homeAppreciationRate: 0,
  investmentReturnRate: 0,
  taxRate: 30,
  inflation: 0,
  firstBuyer: false,
  premiumTax: 0,
  rateShift: 0,
}
const s = {
  id: 'A',
  name: 'fixed',
  kind: 'fixed',
  price: 0,
  downPayment: 160000,
  mortgageRate: 4.5,
  amortizationYears: 25,
  term: 5,
  renewal: 6.5,
  newBuild: false,
  helocInitialDraw: 0,
  helocRate: 6,
  smithManoeuvre: false,
  deductible: false,
  rent: 3000,
  escalation: 2,
  tenantInsurance: 30,
  utilities: 100,
  moving: 1000,
  transfer: 5000,
  closing: 1500,
  propertyTax: 3600,
  insurance: 100,
  maintenance: 300,
  condo: 0,
  selling: 4,
  exit: 1000,
}
function near(a, b) {
  assert.ok(Math.abs(a - b) < 0.005, a + ' vs ' + b)
}
test('tier boundaries', () => {
  assert.deepEqual(
    [500000, 800000, 1000001, 1499999, 1500000].map(minimum),
    [25000, 55000, 75000.1, 124999.9, 300000],
  )
  assert.throws(() => simulate(g, { ...s, downPayment: 54999 }))
  assert.equal(
    issues(
      { ...g, capital: 400000 },
      { ...s, price: 1200000, downPayment: 95000 },
    ).length,
    0,
  )
})
test('premium bands, cash tax and extended amortization', () => {
  for (const [downPayment, premium] of [
    [55000, 29800],
    [80000, 22320],
    [120000, 19040],
    [160000, 0],
  ]) {
    const p = purchase({ ...g, premiumTax: 8 }, { ...s, downPayment })
    near(p.premium, premium)
    near(p.tax, premium * 0.08)
    near(p.loan, 800000 - downPayment + premium)
  }
  const long = { ...s, downPayment: 80000, amortizationYears: 30 }
  assert.throws(() => simulate(g, long))
  assert.equal(issues({ ...g, firstBuyer: true }, long).length, 0)
  assert.equal(issues(g, { ...long, newBuild: true }).length, 0)
  near(purchase(g, long).premium, 23760)
})
test('Canadian payment and first renewal', () => {
  near(payment(640000, monthly(4.5), 300), 3542.23)
  const a = simulate(g, s)
  near(a[59].debt, 561896.88)
  near(a[60].instalment, 4160.85)
  near(a[299].debt, 0)
  near(a[300].instalment, 0)
  near(a[359].outflow, 800)
})
test('rate shock and trigger recast', () => {
  const shock = { ...g, rateShift: 5 }
  const [fixed, variable, level] = ['fixed', 'variable', 'level'].map((kind) =>
    simulate(shock, { ...s, kind }),
  )
  near(fixed[11].instalment, fixed[12].instalment)
  assert.ok(variable[12].instalment > variable[11].instalment)
  assert.ok(level[12].triggered)
  near(level[12].instalment, variable[12].instalment)
  near(level[299].debt, 0)
})
test('rent increases annually, no ownership cash flows', () => {
  const a = simulate(g, {
    ...s,
    kind: 'rent',
    helocInitialDraw: 40000,
    smithManoeuvre: true,
  })
  near(a[11].outflow, 3130)
  near(a[12].outflow, 3190)
  near(a[0].portfolio, 184000 + 5500 - 3130)
  near(a[11].afterSale, 199000 + 12 * (5500 - 3130))
  near(a[12].equity, 0)
})
test('zero return wealth reconciles to budget less sunk costs', () => {
  for (const downPayment of [80000, 160000]) {
    const a = simulate({ ...g, premiumTax: 8 }, { ...s, downPayment })
    for (const r of a)
      near(r.afterSale, g.capital + r.month * g.budget - r.sunk)
  }
})
test('reserve, funding gap and debt rules', () => {
  assert.throws(() => simulate({ ...g, capital: 170000 }, s))
  assert.throws(() => simulate(g, { ...s, helocInitialDraw: 1 }))
  const a = simulate({ ...g, budget: 0 }, s)
  assert.equal(a[0].gapMonth, 1)
  assert.ok(a[10].depleted > 0)
  near(a[10].wealth, a[10].equity + a[10].portfolio + g.reserve)
})
test('readvance capped, eligible refund annually, no double counting', () => {
  const a = simulate(g, { ...s, smithManoeuvre: true, deductible: true })
  near(a[0].line, 0)
  near(a[299].line, 520000)
  near(a[298].benefit, a[287].benefit)
  near(a[299].benefit, a[299].lineInterest * 0.3)
  near(a[299].afterSale, g.capital + 300 * g.budget - a[299].sunk)
})
test('cash purchase and interest-free loan', () => {
  near(payment(300, 0, 3), 100)
  near(
    simulate({ ...g, capital: 900000 }, { ...s, downPayment: 800000 })[0]
      .outflow,
    800,
  )
})
test('ties and multiple crossings', () => {
  assert.equal(crossings([0, 0]), 'Equal throughout')
  assert.equal(crossings([1, -1, 1]), '2, 3')
  assert.equal(crossings([1, 2]), 'None')
})
