export interface GlobalParams {
  homePrice: number
  capital: number
  budget: number
  reserve: number
  years: number
  homeAppreciationRate: number
  investmentReturnRate: number
  taxRate: number
  inflation: number
  firstBuyer: boolean
  premiumTax: number
  rateShift: number
}

export interface ScenarioParams {
  id: string
  name: string
  kind: 'rent' | 'fixed' | 'variable' | 'level'
  price: number
  downPayment: number
  mortgageRate: number
  amortizationYears: number
  term: number
  renewal: number
  newBuild: boolean
  helocInitialDraw: number
  helocRate: number
  smithManoeuvre: boolean
  deductible: boolean
  rent: number
  escalation: number
  tenantInsurance: number
  utilities: number
  moving: number
  transfer: number
  closing: number
  propertyTax: number
  insurance: number
  maintenance: number
  condo: number
  selling: number
  exit: number
}

export interface AppState {
  globalParams: GlobalParams
  scenarios: ScenarioParams[]
}

export const colors = [
  '#126854',
  '#4058ba',
  '#b45518',
  '#903e85',
  '#007b96',
  '#795236',
]
