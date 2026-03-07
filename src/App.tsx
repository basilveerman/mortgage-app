import { useAppState, AppStateContext, useAppStateContext } from './hooks/useAppState';
import GlobalParamsPanel from './components/GlobalParamsPanel';
import ScenarioCards from './components/ScenarioCards';
import ResultsDashboard from './components/ResultsDashboard';

function AppContent() {
  const { clearState, resetDefaults } = useAppStateContext();

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Mortgage Scenario Comparator</h1>
          <div className="flex gap-2">
            <button
              onClick={clearState}
              className="text-sm px-3 py-1 rounded border border-gray-300 text-gray-600 hover:bg-gray-200"
            >
              Clear All
            </button>
            <button
              onClick={resetDefaults}
              className="text-sm px-3 py-1 rounded border border-blue-300 text-blue-600 hover:bg-blue-50"
            >
              Reset to Defaults
            </button>
          </div>
        </div>
        <GlobalParamsPanel />
        <ScenarioCards />
        <ResultsDashboard />
      </div>
    </div>
  );
}

export default function App() {
  const appState = useAppState();

  return (
    <AppStateContext.Provider value={appState}>
      <AppContent />
    </AppStateContext.Provider>
  );
}
