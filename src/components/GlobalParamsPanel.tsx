import { useState, useEffect, useRef } from 'react';
import { useAppStateContext } from '../hooks/useAppState';
import { validateGlobal } from '../validation';

function formatCurrency(n: number): string {
  return '$' + n.toLocaleString('en-CA', { maximumFractionDigits: 0 });
}

function formatPercent(n: number): string {
  return n.toFixed(1) + '%';
}

export default function GlobalParamsPanel() {
  const { state, setGlobalParams } = useAppStateContext();
  const [collapsed, setCollapsed] = useState(false);
  const g = state.globalParams;
  const errors = validateGlobal(g);

  const errorFor = (field: string) => errors.find(e => e.field === field);

  if (collapsed) {
    return (
      <div
        className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4 cursor-pointer hover:bg-gray-100"
        onClick={() => setCollapsed(false)}
      >
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700 space-x-3">
            <span className="font-medium">{formatCurrency(g.homePrice)} home</span>
            <span>|</span>
            <span>{formatCurrency(g.capital)} capital</span>
            <span>|</span>
            <span>{formatPercent(g.investmentReturnRate)} return</span>
            <span>|</span>
            <span>{formatPercent(g.homeAppreciationRate)} appreciation</span>
            <span>|</span>
            <span>{formatPercent(g.taxRate)} tax</span>
          </div>
          <button className="text-xs text-blue-600 hover:underline ml-4">Edit</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-900">Global Parameters</h2>
        <button
          className="text-xs text-blue-600 hover:underline"
          onClick={() => setCollapsed(true)}
        >
          Collapse
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Field
          label="Home Price ($)"
          value={g.homePrice}
          onChange={v => setGlobalParams({ homePrice: v })}
          error={errorFor('homePrice')}
        />
        <Field
          label="Available Capital ($)"
          value={g.capital}
          onChange={v => setGlobalParams({ capital: v })}
          error={errorFor('capital')}
        />
        <Field
          label="Home Appreciation (%)"
          value={g.homeAppreciationRate}
          onChange={v => setGlobalParams({ homeAppreciationRate: v })}
          error={errorFor('homeAppreciationRate')}
          step={0.1}
        />
        <Field
          label="Investment Return (%)"
          value={g.investmentReturnRate}
          onChange={v => setGlobalParams({ investmentReturnRate: v })}
          error={errorFor('investmentReturnRate')}
          step={0.1}
        />
        <Field
          label="Marginal Tax Rate (%)"
          value={g.taxRate}
          onChange={v => setGlobalParams({ taxRate: v })}
          error={errorFor('taxRate')}
          step={0.1}
        />
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  error?: { message: string; severity: string };
  step?: number;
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
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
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
          error?.severity === 'error' ? 'border-red-400 bg-red-50'
            : error ? 'border-amber-400 bg-amber-50'
            : 'border-gray-300'
        }`}
      />
      {error && (
        <p className={`text-xs mt-0.5 ${error.severity === 'error' ? 'text-red-600' : 'text-amber-600'}`}>
          {error.message}
        </p>
      )}
    </div>
  );
}
