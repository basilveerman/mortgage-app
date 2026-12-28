import { useState } from 'react'
import { example, option, useAppState } from './hooks/useAppState'
import GlobalParamsPanel from './components/GlobalParamsPanel'
import ScenarioCard from './components/ScenarioCard'
import ResultsDashboard from './components/ResultsDashboard'
import { colors, type ScenarioParams } from './types'

function ThemePicker() {
  return (
    <select
      aria-label="Colour theme"
      title="Colour theme"
      className="theme"
      defaultValue={document.documentElement.dataset.theme ?? 'system'}
      onChange={({ target: { value } }) => {
        document.documentElement.dataset.theme = value
        try {
          localStorage.setItem('housing-theme', value)
        } catch {
          // The selection still applies to this page.
        }
      }}
    >
      <option value="system">◐ System</option>
      <option value="light">☀ Light</option>
      <option value="dark">☾ Dark</option>
    </select>
  )
}

export default function App() {
  const { state, set } = useAppState()
  const { globalParams: g, scenarios } = state
  const [message, notify] = useState('')
  const options = (list: ScenarioParams[]) => set({ ...state, scenarios: list })
  async function share() {
    const url =
      location.origin +
      location.pathname +
      '#v2.' +
      btoa(encodeURIComponent(JSON.stringify(state)))
    try {
      await navigator.clipboard.writeText(url)
      notify('Link copied · includes all inputs')
    } catch {
      prompt('Copy this link including all inputs', url)
    }
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <b>
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M2 13 14 3l12 10M5 11v14h18V11M10 21v-5m4 5v-8m4 8v-11" />
            </svg>
            Housing planner
          </b>
          <nav>
            <ThemePicker />
            <button
              onClick={() => {
                if (
                  confirm(
                    'Clear saved options and start with empty household amounts?',
                  )
                ) {
                  const fresh = example()
                  set({
                    globalParams: {
                      ...fresh.globalParams,
                      capital: 0,
                      homePrice: 0,
                      reserve: 0,
                      budget: 0,
                    },
                    scenarios: fresh.scenarios
                      .slice(0, 2)
                      .map((s) => ({
                        ...s,
                        downPayment: 0,
                        transfer: 0,
                        moving: 0,
                        closing: 0,
                      })),
                  })
                }
              }}
            >
              Clear
            </button>
            <button
              onClick={() => {
                if (confirm('Replace your saved inputs with the example?'))
                  set(example())
              }}
            >
              Reset example
            </button>
            <button onClick={share}>Copy link</button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <div role="status">{message}</div>
        <div className="bar">
          <h1>Rent or buy?</h1>
          <a
            href="#options"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('options')?.scrollIntoView()
            }}
          >
            Edit options ↓
          </a>
        </div>
        <p>
          Compare Canadian housing costs and wealth in CAD. Start with the
          example or enter your own estimates. Saved on this device. Shared
          links include all inputs.
        </p>
        <GlobalParamsPanel
          g={g}
          update={(p) => set({ ...state, globalParams: { ...g, ...p } })}
        />
        <ResultsDashboard {...state} />
        <div className="bar" id="options">
          <h2>Housing options</h2>
          {scenarios.length < 6 && (
            <button
              onClick={() =>
                options([
                  ...scenarios,
                  option('fixed', 'Option ' + (scenarios.length + 1)),
                ])
              }
            >
              + Add option
            </button>
          )}
        </div>
        <div className="cards">
          {scenarios.map((s, i) => (
            <ScenarioCard
              key={s.id}
              g={g}
              s={s}
              color={colors[i]}
              update={(p) =>
                options(scenarios.map((x) => (x === s ? { ...s, ...p } : x)))
              }
              duplicate={
                scenarios.length < 6
                  ? () =>
                      options([
                        ...scenarios,
                        {
                          ...s,
                          id: option(s.kind, '').id,
                          name: s.name + ' copy',
                        },
                      ])
                  : undefined
              }
              remove={
                scenarios.length > 2
                  ? () => options(scenarios.filter((x) => x !== s))
                  : undefined
              }
            />
          ))}
        </div>
        <details className="panel">
          <summary>Calculation notes & Canadian rules</summary>
          <p>
            Estimates for an owner-occupied principal residence with traditional
            down payment. Check local fees, eligibility and product terms with
            your lender. This does not assess lender qualification. Sample rates
            are illustrative.
          </p>
          <p>
            Under 20% down, the standard insurance premium is financed, plus
            0.20 percentage points for amortization over 25 years. Enter
            applicable tax on the premium separately. Local transaction costs
            are manual estimates.
          </p>
          <p>
            Fixed rates compound semi-annually and variable rates monthly. Each
            renewal uses the same renewal quote plus any shock. Adjustable
            payments recalculate to the original payoff date. Fixed-payment
            variable loans reset at renewal or when interest reaches the
            payment. Residual debt is due at maturity. Actual lender terms vary.
          </p>
          <p>
            Annual costs rise on each anniversary. The budget stays flat.
            Returns accrue before monthly deposits. Gaps reduce investments,
            then count as unfunded deficits without financing charges. Eligible
            HELOC refunds are invested at year end. No investment liquidation
            taxes or principal residence gains taxes are modelled.
          </p>
          <a href="https://www.canada.ca/en/financial-consumer-agency/services/mortgages/down-payment.html">
            FCAC down payments
          </a>{' '}
          ·{' '}
          <a href="https://www.cmhc-schl.gc.ca/consumers/home-buying/mortgage-loan-insurance-for-consumers/cmhc-mortgage-loan-insurance-cost">
            CMHC premiums
          </a>
        </details>
      </main>
    </>
  )
}
