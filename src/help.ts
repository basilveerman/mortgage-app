import type { GlobalParams, ScenarioParams } from './types'

export const help: Record<
  keyof GlobalParams | Exclude<keyof ScenarioParams, 'id'>,
  string
> = {
  homePrice:
    'Purchase price before taxes and fees. All buying options use this price unless you enter a different price in an option.',
  capital:
    'Total cash you have today, including the amount you want to set aside. Each option invests what remains after that amount and upfront costs.',
  reserve:
    'The part of starting cash you want to keep untouched, such as an emergency fund. It counts toward net worth, earns no interest and never covers monthly shortfalls. Enter 0 if you already excluded it.',
  budget:
    'Subtract non-housing expenses such as groceries, transport and debt payments from monthly take-home pay. For example, $8,000 minus $2,500 leaves $5,500. Enter $5,500 here. Each option then pays its own housing costs and invests the rest.',
  years:
    'How long you expect to stay. The planner compares your wealth at the end of this period, including what you would keep if you sold then.',
  homeAppreciationRate:
    'Expected annual change in property value. Enter a negative percentage to model falling home prices.',
  investmentReturnRate:
    'Expected annual investment growth after fees and taxes. Applies to invested cash and monthly savings, including investments funded by borrowing.',
  inflation:
    'Annual change in operating costs such as utilities, insurance, property taxes and upkeep. Rent has its own growth rate.',
  firstBuyer:
    'Select if you qualify as a first-time buyer for an insured mortgage. This allows the planner to model up to 30 years of amortization. Check eligibility with your lender.',
  premiumTax:
    'Provincial sales tax on the mortgage default insurance premium. Enter the applicable percentage for Ontario, Quebec or Saskatchewan, or 0 if none. This tax is paid upfront.',
  taxRate:
    'The percentage of your next dollar of income paid in tax. Used only to estimate tax savings on eligible interest on a home equity line of credit (HELOC).',
  rateShift:
    'A lasting change starting in year two. Enter 2 to raise a 4% rate to 6%, or −1 to lower it to 3%. Applies to variable rates, HELOCs and future renewals. Rates stop at 0%.',
  name: 'Give this option a memorable name for the charts and tables. Changing the name leaves the financing terms unchanged.',
  kind: 'Fixed rates stay the same for the term. Variable rates can change your payment or how much principal you repay. A fixed payment resets at the trigger rate or renewal. Renting invests your unused cash.',
  price:
    'Use a different purchase price for this option only. Enter 0 to use the household home price.',
  downPayment:
    'Cash paid toward the purchase price at closing. Enter dollars. With less than 20% down, the planner adds a default insurance premium to the loan.',
  mortgageRate:
    'Annual mortgage rate at the start of the first term. Use the rate quoted for this down payment and mortgage type.',
  amortizationYears:
    'Planned time to repay the mortgage across all terms. A longer period generally lowers each payment and increases total interest.',
  term: 'Years until the mortgage contract renews. For example, a 5-year term on a 25-year mortgage leaves 20 years to repay at the first renewal.',
  renewal:
    'Annual rate assumed at every renewal before the rate shock. The payment is recalculated using the balance and time remaining.',
  newBuild:
    'Select for an eligible newly built home. This allows insured amortization up to 30 years even if you have owned a home before.',
  helocInitialDraw:
    'Amount borrowed immediately from a home equity line of credit (HELOC) and invested. You pay interest each month and still owe the borrowed amount.',
  helocRate:
    'Annual interest on the outstanding line of credit. The rate shock applies from year two.',
  smithManoeuvre:
    'Borrow against newly repaid mortgage principal to invest, subject to the credit limit. This keeps debt outstanding and exposes you to investment losses.',
  deductible:
    'Estimate a year-end tax saving using HELOC interest and your marginal tax rate. The planner invests that saving. Confirm that your use of borrowed funds qualifies.',
  rent: 'Monthly rent at the start of the lease. Enter separately billed utilities and tenant insurance in their own fields.',
  escalation:
    'Expected annual percentage change in rent, beginning after the first year. Consider local rent rules and your lease.',
  tenantInsurance:
    'Monthly cost of tenant insurance for belongings and liability. Divide an annual quote by 12.',
  utilities:
    'Monthly heat, electricity, water and other services you pay separately. Exclude anything covered by rent or condo fees.',
  moving:
    'One-time moving and setup expenses paid from starting cash. Exclude refundable deposits and anything already counted elsewhere.',
  transfer:
    'Total provincial and municipal land transfer taxes after any rebates. Enter 0 if none apply.',
  closing:
    'Other one-time purchase costs such as legal fees, inspection and appraisal. Leave out transfer taxes and insurance premium tax already counted.',
  propertyTax:
    'Annual property tax bill. The planner divides it by 12 for monthly cash flow.',
  insurance:
    'Monthly homeowner insurance for the property and belongings. The planner calculates mortgage default insurance separately.',
  maintenance:
    'Average monthly spending on repairs and maintenance. For example, enter $300 for $3,600 a year. The planner treats this as an expense.',
  condo:
    'Monthly condo or strata fees. Avoid counting included services again under utilities or upkeep.',
  selling:
    'Percentage of the future sale price paid in selling fees, including any applicable sales tax on commissions.',
  exit: 'Fixed costs paid when selling, such as legal fees, discharge fees and an estimated early mortgage penalty. These reduce your proceeds after sale.',
}
