import type { GlobalParams, ScenarioParams, SimulationSnapshot } from './types';

export function effMonthlyRate(nominalAnnual: number): number {
  return Math.pow(1 + nominalAnnual / 2, 1 / 6) - 1;
}

export function calcMonthlyPayment(principal: number, r: number, n: number): number {
  if (r === 0) return principal / n;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

/** Convert a percentage to a decimal (e.g., 9 -> 0.09). */
function pct(v: number): number {
  return v / 100;
}

export function simulate(
  global: GlobalParams,
  scenarios: ScenarioParams[],
  overrideReturnRate?: number,
  maxMonthsOverride?: number
): Map<string, SimulationSnapshot[]> {
  const invReturnAnnual = overrideReturnRate ?? pct(global.investmentReturnRate);
  const maxAmortMonths = maxMonthsOverride ?? Math.max(...scenarios.map(sc => sc.amortizationYears * 12));
  const invMr = Math.pow(1 + invReturnAnnual, 1 / 12) - 1;
  const homeMr = Math.pow(1 + pct(global.homeAppreciationRate), 1 / 12) - 1;

  const mortRates = new Map<string, number>();
  const mortPayments = new Map<string, number>();
  const amortMonthsMap = new Map<string, number>();

  for (const sc of scenarios) {
    const scAmortMonths = sc.amortizationYears * 12;
    amortMonthsMap.set(sc.id, scAmortMonths);
    const mortgage = global.homePrice - sc.downPayment;
    if (mortgage <= 0) {
      mortRates.set(sc.id, 0);
      mortPayments.set(sc.id, 0);
    } else {
      const r = effMonthlyRate(pct(sc.mortgageRate));
      mortRates.set(sc.id, r);
      mortPayments.set(sc.id, calcMonthlyPayment(mortgage, r, scAmortMonths));
    }
  }

  const helocMr = (ratePct: number) => pct(ratePct) / 12;

  interface ScenarioState {
    mb: number;
    hb: number;
    inv: number;
    canInt: number;
    helocInt: number;
    cInit: number;
    cSav: number;
    cSmith: number;
  }

  const state = new Map<string, ScenarioState>();
  for (const sc of scenarios) {
    const mortgage = Math.max(0, global.homePrice - sc.downPayment);
    const ownCapitalInvested = Math.max(0, global.capital - sc.downPayment);
    const initialInv = ownCapitalInvested + sc.helocInitialDraw;

    state.set(sc.id, {
      mb: mortgage,
      hb: sc.helocInitialDraw,
      inv: initialInv,
      canInt: 0,
      helocInt: 0,
      cInit: initialInv,
      cSav: 0,
      cSmith: 0,
    });
  }

  let homeVal = global.homePrice;
  const results = new Map<string, SimulationSnapshot[]>();
  for (const sc of scenarios) {
    results.set(sc.id, []);
  }

  for (let mo = 1; mo <= maxAmortMonths; mo++) {
    const moOutflows = new Map<string, number>();

    for (const sc of scenarios) {
      const s = state.get(sc.id)!;
      const r = mortRates.get(sc.id)!;
      let out = 0;
      let canPri = 0;

      if (s.mb > 0.01) {
        const cInt = s.mb * r;
        canPri = (mortPayments.get(sc.id)! - cInt);
        canPri = Math.min(canPri, s.mb);
        s.mb -= canPri;
        if (s.mb < 0) s.mb = 0;
        s.canInt += cInt;
        out += mortPayments.get(sc.id)!;
      }

      if (sc.helocInitialDraw > 0 || sc.smithManoeuvre) {
        const hInt = s.hb * helocMr(sc.helocRate);
        s.helocInt += hInt;
        if (sc.smithManoeuvre && canPri > 0) {
          s.hb += canPri;
          s.inv += canPri;
          s.cSmith += canPri;
        }
        out += hInt * (1 - pct(global.taxRate));
      }

      moOutflows.set(sc.id, out);
    }

    const maxOut = Math.max(...moOutflows.values());
    for (const sc of scenarios) {
      const s = state.get(sc.id)!;
      const sav = maxOut - moOutflows.get(sc.id)!;
      if (sav > 0.50) {
        s.inv += sav;
        s.cSav += sav;
      }
    }

    for (const sc of scenarios) {
      state.get(sc.id)!.inv *= 1 + invMr;
    }

    homeVal *= 1 + homeMr;

    for (const sc of scenarios) {
      const s = state.get(sc.id)!;
      const td = s.mb + s.hb;
      const grossInt = s.canInt + s.helocInt;
      const taxBen = s.helocInt * pct(global.taxRate);
      const cTot = s.cInit + s.cSav + s.cSmith;

      results.get(sc.id)!.push({
        month: mo,
        mortgageBalance: s.mb,
        helocBalance: s.hb,
        totalDebt: td,
        homeValue: homeVal,
        homeEquity: homeVal - td,
        investmentPortfolio: s.inv,
        netWorth: homeVal + s.inv - td,
        cumulativeMortgageInterest: s.canInt,
        cumulativeHelocInterest: s.helocInt,
        cumulativeGrossInterest: grossInt,
        taxBenefit: taxBen,
        cumulativeAfterTaxInterest: grossInt - taxBen,
        monthlyOutflow: moOutflows.get(sc.id)!,
        contributionsInitial: s.cInit,
        contributionsSavings: s.cSav,
        contributionsSmith: s.cSmith,
        contributionsTotal: cTot,
        investmentGain: s.inv - cTot,
      });
    }
  }

  return results;
}

export function findBreakeven(
  global: GlobalParams,
  scenarios: ScenarioParams[],
  s1Id: string,
  s2Id: string,
  horizonMonths: number
): { rate: number | null; message: string | null } {
  let lo = -0.05;
  let hi = 0.30;
  const tol = 0.00005;

  const getNw = (rate: number, id: string) => {
    const res = simulate(global, scenarios, rate, horizonMonths);
    const snaps = res.get(id)!;
    return snaps[snaps.length - 1].netWorth;
  };

  let dLo = getNw(lo, s1Id) - getNw(lo, s2Id);
  const dHi = getNw(hi, s1Id) - getNw(hi, s2Id);

  if (dLo * dHi > 0) {
    const winner = dLo > 0 ? s1Id : s2Id;
    const winnerName = scenarios.find(s => s.id === winner)?.name ?? winner;
    return { rate: null, message: `${winnerName} dominates across -5% to 30% returns` };
  }

  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const dMid = getNw(mid, s1Id) - getNw(mid, s2Id);

    if (Math.abs(dMid) < 0.50 || (hi - lo) < tol) {
      return { rate: mid, message: null };
    }

    if (dMid * dLo > 0) {
      lo = mid;
      dLo = dMid;
    } else {
      hi = mid;
    }
  }

  return { rate: (lo + hi) / 2, message: null };
}

export function sensitivitySweep(
  global: GlobalParams,
  scenarios: ScenarioParams[],
  horizonMonths: number,
  rates: number[] = [0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.10, 0.11, 0.12, 0.13]
): { rate: number; netWorths: Map<string, number> }[] {
  return rates.map(rate => {
    const res = simulate(global, scenarios, rate, horizonMonths);
    const netWorths = new Map<string, number>();
    for (const sc of scenarios) {
      const snaps = res.get(sc.id)!;
      netWorths.set(sc.id, snaps[snaps.length - 1].netWorth);
    }
    return { rate, netWorths };
  });
}
