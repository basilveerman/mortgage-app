import { useAppStateContext } from '../hooks/useAppState';
import ScenarioCard from './ScenarioCard';

export default function ScenarioCards() {
  const { state, addScenario } = useAppStateContext();

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold text-gray-900">Scenarios</h2>
        <button
          onClick={addScenario}
          disabled={state.scenarios.length >= 6}
          className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          + Add Scenario
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.scenarios.map((sc, i) => (
          <ScenarioCard
            key={sc.id}
            scenario={sc}
            index={i}
            canDelete={state.scenarios.length > 2}
          />
        ))}
      </div>
    </div>
  );
}
