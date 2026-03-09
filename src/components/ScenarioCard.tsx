import { useState, useEffect, useRef } from 'react';
import type { ScenarioParams } from '../types';
import { SCENARIO_COLORS } from '../types';
import { useAppStateContext } from '../hooks/useAppState';
import { validateScenario } from '../validation';
import { effMonthlyRate, calcMonthlyPayment } from '../simulation';

function formatCurrency(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-CA');
}

export default function ScenarioCard({
  scenario,
  index,
  canDelete,
}: {
  scenario: ScenarioParams;
  index: number;
  canDelete: boolean;
}) {
  const { state, updateScenario, duplicateScenario, deleteScenario } = useAppStateContext();
  const g = state.globalParams;
  const color = SCENARIO_COLORS[index % SCENARIO_COLORS.length];
  const errors = validateScenario(g, scenario);

  const mortgage = Math.max(0, g.homePrice - scenario.downPayment);
  const r = effMonthlyRate(scenario.mortgageRate / 100);
  const monthlyPayment = mortgage > 0 ? calcMonthlyPayment(mortgage, r, scenario.amortizationYears * 12) : 0;
  const initialInvestment = Math.max(0, g.capital - scenario.downPayment) + scenario.helocInitialDraw;

  const errorFor = (field: string) => errors.filter(e => e.field === field);

  const update = (params: Partial<ScenarioParams>) => updateScenario(scenario.id, params);

  return (
    <div className="border rounded-lg p-4 bg-white" style={{ borderTopColor: color, borderTopWidth: 3 }}>
      <div className="flex items-center gap-2 mb-3">
        <input
          type="text"
          value={scenario.name}
          onChange={e => update({ name: e.target.value })}
          className="font-semibold text-sm border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none flex-1 bg-transparent"
        />
        <button
          onClick={() => duplicateScenario(scenario.id)}
          className="text-xs text-gray-500 hover:text-blue-600 px-1"
          title="Duplicate"
        >
          Copy
        </button>
        {canDelete && (
          <button
            onClick={() => deleteScenario(scenario.id)}
            className="text-xs text-gray-500 hover:text-red-600 px-1"
            title="Delete"
          >
            Del
          </button>
        )}
      </div>

      <div className="space-y-2">
        <NumericField
          label="Down Payment ($)"
          value={scenario.downPayment}
          onChange={v => update({ downPayment: v })}
          errors={errorFor('downPayment')}
        />
        <NumericField
          label="Mortgage Rate (%)"
          value={scenario.mortgageRate}
          onChange={v => update({ mortgageRate: v })}
          step={0.01}
          errors={errorFor('mortgageRate')}
        />
        <NumericField
          label="Amortization (years)"
          value={scenario.amortizationYears}
          onChange={v => update({ amortizationYears: v })}
          errors={errorFor('amortizationYears')}
        />
        <NumericField
          label="HELOC Draw ($)"
          value={scenario.helocInitialDraw}
          onChange={v => update({ helocInitialDraw: v })}
          errors={errorFor('helocInitialDraw')}
        />
        {(scenario.helocInitialDraw > 0 || scenario.smithManoeuvre) && (
          <NumericField
            label="HELOC Rate (%)"
            value={scenario.helocRate}
            onChange={v => update({ helocRate: v })}
            step={0.01}
            errors={errorFor('helocRate')}
          />
        )}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id={`smith-${scenario.id}`}
            checked={scenario.smithManoeuvre}
            onChange={e => update({ smithManoeuvre: e.target.checked })}
            className="rounded"
          />
          <label htmlFor={`smith-${scenario.id}`} className="text-xs text-gray-700">
            Smith Manoeuvre
          </label>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 space-y-1">
        <div className="flex justify-between">
          <span>Mortgage:</span>
          <span className="font-medium text-gray-700">{formatCurrency(mortgage)}</span>
        </div>
        <div className="flex justify-between">
          <span>Monthly Payment:</span>
          <span className="font-medium text-gray-700">{formatCurrency(monthlyPayment)}/mo</span>
        </div>
        <div className="flex justify-between">
          <span>Initial Investment:</span>
          <span className="font-medium text-gray-700">{formatCurrency(initialInvestment)}</span>
        </div>
      </div>
    </div>
  );
}

function NumericField({
  label,
  value,
  onChange,
  step = 1,
  errors = [],
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  errors?: { message: string; severity: string }[];
}) {
  const [display, setDisplay] = useState(value === 0 ? '' : String(value));
  const isFocused = useRef(false);

  useEffect(() => {
    if (!isFocused.current) {
      setDisplay(value === 0 ? '' : String(value));
    }
  }, [value]);

  return (
    <div>
      <label className="block text-xs text-gray-600">{label}</label>
      <input
        type="number"
        step={step}
        value={display}
        placeholder="0"
        onFocus={() => { isFocused.current = true; }}
        onChange={e => {
          setDisplay(e.target.value);
          const num = parseFloat(e.target.value);
          onChange(isNaN(num) ? 0 : num);
        }}
        onBlur={() => {
          isFocused.current = false;
          const num = parseFloat(display);
          if (isNaN(num) || num === 0) {
            setDisplay('');
            onChange(0);
          } else {
            setDisplay(String(num));
          }
        }}
        className={`w-full border rounded px-2 py-1 text-sm ${
          errors.some(e => e.severity === 'error')
            ? 'border-red-400 bg-red-50'
            : errors.length > 0
            ? 'border-amber-400 bg-amber-50'
            : 'border-gray-300'
        }`}
      />
      {errors.map((e, i) => (
        <p key={i} className={`text-xs mt-0.5 ${e.severity === 'error' ? 'text-red-600' : 'text-amber-600'}`}>
          {e.message}
        </p>
      ))}
    </div>
  );
}
