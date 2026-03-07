import { useState, useMemo } from 'react';
import { useAppStateContext } from '../hooks/useAppState';
import { simulate } from '../simulation';
import type { SimulationSnapshot } from '../types';
import SummaryTable from './tabs/SummaryTable';
import NetWorthChart from './tabs/NetWorthChart';
import CashFlowChart from './tabs/CashFlowChart';
import PortfolioChart from './tabs/PortfolioChart';
import SensitivityTable from './tabs/SensitivityTable';
import BreakevenTable from './tabs/BreakevenTable';

const TABS = ['Summary', 'Net Worth', 'Cash Flow', 'Portfolio', 'Sensitivity', 'Breakeven'] as const;

export default function ResultsDashboard() {
  const { state } = useAppStateContext();
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>('Summary');

  const results = useMemo(() => {
    return simulate(state.globalParams, state.scenarios);
  }, [state.globalParams, state.scenarios]);

  const resultsMap = useMemo(() => {
    const map: Record<string, SimulationSnapshot[]> = {};
    for (const sc of state.scenarios) {
      map[sc.id] = results.get(sc.id) ?? [];
    }
    return map;
  }, [results, state.scenarios]);

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      <div className="border-b border-gray-200 overflow-x-auto">
        <nav className="flex">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
      <div className="p-4">
        {activeTab === 'Summary' && (
          <SummaryTable results={resultsMap} scenarios={state.scenarios} globalParams={state.globalParams} />
        )}
        {activeTab === 'Net Worth' && (
          <NetWorthChart results={resultsMap} scenarios={state.scenarios} globalParams={state.globalParams} />
        )}
        {activeTab === 'Cash Flow' && (
          <CashFlowChart results={resultsMap} scenarios={state.scenarios} />
        )}
        {activeTab === 'Portfolio' && (
          <PortfolioChart results={resultsMap} scenarios={state.scenarios} />
        )}
        {activeTab === 'Sensitivity' && (
          <SensitivityTable scenarios={state.scenarios} globalParams={state.globalParams} />
        )}
        {activeTab === 'Breakeven' && (
          <BreakevenTable scenarios={state.scenarios} globalParams={state.globalParams} />
        )}
      </div>
    </div>
  );
}
