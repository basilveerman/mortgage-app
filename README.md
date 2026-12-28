# Canadian Housing Planner

Compare renting and investing with fixed, adjustable and fixed-payment variable mortgages. All amounts are nominal CAD. Use Node 24 and run `npm ci`, `npm test`, `npm run lint`, `npm run build` and `npm run preview`. The app lives under /mortgage-app/. Main deploys to GitHub Pages. Revert the release commit on main to roll back.

## Model

Each option starts with identical cash and a flat monthly budget after non-housing expenses. The reserve earns zero. Monthly investment growth precedes deposits. Negative investment balances represent unfunded shortfalls without borrowing charges. After-sale wealth includes reserve, portfolio and home equity less exit costs. The return sensitivity and crossover tables use this same measure. Return crossings are linearly interpolated on a half-point grid and can miss narrow crossings.

Standard owner-occupied principal residence, traditional down payment. Minimums and premium tiers follow [FCAC](https://www.canada.ca/en/financial-consumer-agency/services/mortgages/down-payment.html) and [CMHC](https://www.cmhc-schl.gc.ca/consumers/home-buying/mortgage-loan-insurance-for-consumers/cmhc-mortgage-loan-insurance-cost). The December 2024 insured rules allow eligible first-time buyers or qualifying new builds to exceed 25 years up to 30. Enter provincial premium tax, transfer taxes net of rebates, other local costs, penalties and rates manually. This is not underwriting or a lender quote.

Fixed loans compound semi-annually, variable loans monthly. The year-two market shift persists, and the same renewal assumption applies at each term. Level-payment variable loans recast when interest reaches payment. HELOC draws are invested, interest paid from budget, tax deductions optional and credited annually. Readvances are limited to 65% combined against original value. Verify product terms and deductibility independently.

State stays in browser storage. Copy link embeds all inputs in the fragment. Opening a link replaces the saved comparison. Legacy links retain prices, rates and capital, with new defaults for budget and expenses. Review these before relying on projections.
