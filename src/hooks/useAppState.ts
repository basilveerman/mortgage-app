import { useEffect, useState } from 'react'
import type { AppState, ScenarioParams } from '../types'
const key = 'mortgage-scenario-analyzer'

const defaults = {
  capital: 200000,
  reserve: 15000,
  homePrice: 800000,
  budget: 5500,
  years: 10,
  homeAppreciationRate: 3,
  investmentReturnRate: 5,
  taxRate: 30,
  premiumTax: 0,
  inflation: 2,
  firstBuyer: false,
  rateShift: 0,
}
export function option(
  kind: ScenarioParams['kind'],
  name: string,
): ScenarioParams {
  return {
    id: Math.random().toString(36).slice(2),
    name,
    kind,
    price: 0,
    downPayment: 160000,
    mortgageRate: kind === 'fixed' ? 4.5 : 4.2,
    term: 5,
    renewal: 4.5,
    amortizationYears: 25,
    newBuild: false,
    helocInitialDraw: 0,
    helocRate: 6.5,
    smithManoeuvre: false,
    deductible: false,
    rent: 3100,
    escalation: 2.5,
    tenantInsurance: 30,
    utilities: kind === 'rent' ? 100 : 200,
    moving: 1000,
    transfer: 12000,
    closing: 2500,
    propertyTax: 4500,
    insurance: 120,
    maintenance: 400,
    condo: 0,
    selling: 4,
    exit: 1500,
  }
}

export function example(): AppState {
  return {
    globalParams: defaults,
    scenarios: [
      option('fixed', 'Fixed'),
      option('variable', 'Adjustable'),
      option('rent', 'Rent & invest'),
    ],
  }
}

function merge<T extends object>(base: T, raw: Record<string, unknown>) {
  const out = { ...base }
  for (const k of Object.keys(base) as (keyof T & string)[]) {
    const v = raw[k]
    if (typeof v !== typeof base[k]) continue
    if (typeof v === 'number') {
      const signed = [
        'rateShift',
        'investmentReturnRate',
        'homeAppreciationRate',
        'inflation',
        'escalation',
      ].includes(k)
      const integer = ['years', 'amortizationYears', 'term'].includes(k)
      const cap = integer
        ? k === 'term'
          ? 10
          : 30
        : /Rate|Tax$|inflation|escalation|selling|Shift/.test(k) &&
            k !== 'propertyTax'
          ? 100
          : 1e9
      if (
        !Number.isFinite(v) ||
        v > cap ||
        v < (integer ? 1 : signed ? -99 : 0) ||
        (integer && !Number.isInteger(v))
      )
        continue
    }
    out[k] = v as T[typeof k]
  }
  return out
}
function restore(value: string): AppState | null {
  const data = JSON.parse(value)
  const list = data.s ?? data.scenarios
  if (!Array.isArray(list) || list.length < 2 || list.length > 6) return null
  const g = data.g
  const globalParams = merge(
    defaults,
    g
      ? {
          homePrice: g.hp ?? 0,
          capital: g.c ?? 0,
          homeAppreciationRate: g.ha,
          investmentReturnRate: g.ir ?? 7,
          taxRate: g.tr,
        }
      : data.globalParams,
  )
  const legacy = !('budget' in (data.globalParams ?? {}))
  if (legacy) globalParams.reserve = 0
  const scenarios = list.map((v, i) => {
    const base = option('fixed', 'Option ' + (i + 1))
    if (legacy)
      Object.assign(base, {
        downPayment: 0,
        transfer: 0,
        closing: 0,
        moving: 0,
      })
    const s = merge(
      base,
      data.s
        ? {
            name: v.n,
            downPayment: v.dp,
            mortgageRate: v.mr,
            amortizationYears: v.ay,
            helocInitialDraw: v.hd,
            helocRate: v.hr,
            smithManoeuvre: v.sm,
          }
        : v,
    )
    if (!['fixed', 'rent', 'level', 'variable'].includes(s.kind))
      s.kind = 'fixed'
    if (legacy) s.renewal = s.mortgageRate
    return { ...s, id: base.id }
  })
  return { globalParams, scenarios }
}
function load() {
  try {
    const hash = location.hash.slice(1)
    if (hash) {
      const saved = restore(
        hash.startsWith('v2.')
          ? decodeURIComponent(atob(hash.slice(3)))
          : atob(hash),
      )
      if (saved) return saved
    }
  } catch {
    /* fall back to saved state */
  }
  try {
    return restore(localStorage.getItem(key) ?? '') ?? example()
  } catch {
    return example()
  }
}

export function useAppState() {
  const [state, set] = useState(load)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* storage disabled */
    }
    if (location.hash && location.hash !== '#options')
      history.replaceState(null, '', location.pathname + location.search)
  }, [state])
  return { state, set }
}
