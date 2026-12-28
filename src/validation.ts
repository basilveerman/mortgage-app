import type { GlobalParams, ScenarioParams } from './types.ts'

// Standard owner-occupied purchase with traditional down payment.
export function minimum(price: number) {
  return (
    Math.ceil(
      100 *
        (price >= 1500000
          ? price * 0.2
          : price * 0.05 + Math.max(0, price - 500000) * 0.05) -
        1e-7,
    ) / 100
  )
}

export function purchase(g: GlobalParams, s: ScenarioParams) {
  const price = s.kind === 'rent' ? 0 : s.price || g.homePrice
  const loan = Math.max(0, price - s.downPayment)
  const insured = price > 0 && s.downPayment < price * 0.2
  const rate = insured
    ? (s.downPayment >= price * 0.15
        ? 2.8
        : s.downPayment >= price * 0.1
          ? 3.1
          : 4) + (s.amortizationYears > 25 ? 0.2 : 0)
    : 0
  const premium = Math.round(loan * rate) / 100
  const tax = Math.round(premium * g.premiumTax) / 100
  const upfront =
    s.moving +
    (s.kind === 'rent' ? 0 : s.transfer + s.closing + s.downPayment + tax)
  return { price, loan: loan + premium, premium, tax, upfront, insured }
}

export function issues(g: GlobalParams, s: ScenarioParams) {
  const { price, upfront, insured, loan } = purchase(g, s)
  const errors: string[] = []
  if (!s.name.trim()) errors.push('Name this option.')
  if (upfront + g.reserve > g.capital)
    errors.push('Cash needed plus cash set aside exceeds starting cash.')
  if (s.kind === 'rent') return errors
  if (!price) errors.push('Enter a purchase price.')
  if (s.downPayment > price) errors.push('Down payment exceeds price.')
  if (s.downPayment < minimum(price))
    errors.push(
      'Minimum down is $' + minimum(price).toLocaleString('en-CA') + '.',
    )
  if (insured && s.amortizationYears > 25 && !g.firstBuyer && !s.newBuild)
    errors.push(
      'Insured amortization over 25 years requires an eligible first-time buyer or new build.',
    )
  if (
    (s.smithManoeuvre || s.helocInitialDraw > 0) &&
    (insured ||
      loan + s.helocInitialDraw > price * 0.8 ||
      s.helocInitialDraw > price * 0.65)
  )
    errors.push(
      'HELOC requires 20% equity, at most 65% revolving and 80% combined financing.',
    )
  return errors
}
