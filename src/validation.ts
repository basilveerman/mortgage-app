import type { GlobalParams, ScenarioParams } from './types';

export interface ValidationMessage {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export function validateScenario(
  global: GlobalParams,
  scenario: ScenarioParams
): ValidationMessage[] {
  const msgs: ValidationMessage[] = [];

  if (scenario.downPayment < 0) {
    msgs.push({ field: 'downPayment', message: 'Down payment cannot be negative', severity: 'error' });
  }
  if (scenario.downPayment > global.homePrice) {
    msgs.push({ field: 'downPayment', message: 'Down payment exceeds home price', severity: 'error' });
  }
  if (scenario.downPayment > global.capital) {
    msgs.push({ field: 'downPayment', message: 'Down payment exceeds available capital', severity: 'error' });
  }
  if (global.homePrice > 1_000_000 && scenario.downPayment < global.homePrice * 0.20) {
    msgs.push({ field: 'downPayment', message: 'Minimum 20% down payment required for homes over $1M', severity: 'error' });
  }

  if (scenario.helocInitialDraw < 0) {
    msgs.push({ field: 'helocInitialDraw', message: 'HELOC draw cannot be negative', severity: 'error' });
  }
  if (scenario.helocInitialDraw > global.homePrice * 0.65) {
    msgs.push({ field: 'helocInitialDraw', message: `HELOC exceeds 65% LTV limit ($${(global.homePrice * 0.65).toLocaleString()})`, severity: 'warning' });
  }

  const mortgage = global.homePrice - scenario.downPayment;
  const totalBorrowing = mortgage + scenario.helocInitialDraw;
  if (totalBorrowing > global.homePrice * 0.80) {
    msgs.push({ field: 'helocInitialDraw', message: 'Total borrowing exceeds 80% of home value', severity: 'warning' });
  }

  if (scenario.amortizationYears < 1 || scenario.amortizationYears > 30) {
    msgs.push({ field: 'amortizationYears', message: 'Amortization must be 1-30 years', severity: 'error' });
  }

  if (mortgage > 0 && scenario.mortgageRate <= 0) {
    msgs.push({ field: 'mortgageRate', message: 'Mortgage rate is required', severity: 'error' });
  } else if (scenario.mortgageRate < 0) {
    msgs.push({ field: 'mortgageRate', message: 'Mortgage rate cannot be negative', severity: 'error' });
  }
  if ((scenario.helocInitialDraw > 0 || scenario.smithManoeuvre) && scenario.helocRate <= 0) {
    msgs.push({ field: 'helocRate', message: 'HELOC rate is required', severity: 'error' });
  } else if (scenario.helocRate < 0) {
    msgs.push({ field: 'helocRate', message: 'HELOC rate cannot be negative', severity: 'error' });
  }

  return msgs;
}

export function validateGlobal(global: GlobalParams): ValidationMessage[] {
  const msgs: ValidationMessage[] = [];

  if (global.homePrice <= 0) {
    msgs.push({ field: 'homePrice', message: 'Home price is required', severity: 'error' });
  }
  if (global.capital < 0) {
    msgs.push({ field: 'capital', message: 'Capital cannot be negative', severity: 'error' });
  }
  if (global.investmentReturnRate < -100) {
    msgs.push({ field: 'investmentReturnRate', message: 'Investment return rate too low', severity: 'error' });
  }
  if (global.taxRate < 0 || global.taxRate > 100) {
    msgs.push({ field: 'taxRate', message: 'Tax rate must be between 0% and 100%', severity: 'error' });
  }

  return msgs;
}
