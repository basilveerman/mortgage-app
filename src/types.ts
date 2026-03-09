/** All rates are stored as percentages (e.g., 9 means 9%, not 0.09). */
export interface GlobalParams {
  homePrice: number;
  capital: number;
  homeAppreciationRate: number;
  investmentReturnRate: number;
  taxRate: number;
}

/** All rates are stored as percentages (e.g., 4.19 means 4.19%, not 0.0419). */
export interface ScenarioParams {
  id: string;
  name: string;
  downPayment: number;
  mortgageRate: number;
  amortizationYears: number;
  helocInitialDraw: number;
  helocRate: number;
  smithManoeuvre: boolean;
}

export interface SimulationSnapshot {
  month: number;
  mortgageBalance: number;
  helocBalance: number;
  totalDebt: number;
  homeValue: number;
  homeEquity: number;
  investmentPortfolio: number;
  netWorth: number;
  cumulativeMortgageInterest: number;
  cumulativeHelocInterest: number;
  cumulativeGrossInterest: number;
  cumulativeAfterTaxInterest: number;
  taxBenefit: number;
  monthlyOutflow: number;
  contributionsInitial: number;
  contributionsSavings: number;
  contributionsSmith: number;
  contributionsTotal: number;
  investmentGain: number;
}

export interface SimulationResult {
  snapshots: SimulationSnapshot[];
}

export interface AppState {
  globalParams: GlobalParams;
  scenarios: ScenarioParams[];
}

export type AppAction =
  | { type: 'setGlobalParams'; params: Partial<GlobalParams> }
  | { type: 'addScenario' }
  | { type: 'duplicateScenario'; id: string }
  | { type: 'deleteScenario'; id: string }
  | { type: 'updateScenario'; id: string; params: Partial<ScenarioParams> }
  | { type: 'loadState'; state: AppState }
  | { type: 'clearState' }
  | { type: 'resetDefaults' };

export const SCENARIO_COLORS = [
  '#2563eb', // blue
  '#dc2626', // red
  '#16a34a', // green
  '#9333ea', // purple
  '#ea580c', // orange
  '#0891b2', // cyan
];
