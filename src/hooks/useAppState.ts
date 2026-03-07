import { useReducer, useEffect, useCallback, createContext, useContext } from 'react';
import type { AppState, AppAction, GlobalParams, ScenarioParams } from '../types';

let nextId = 1;
function genId(): string {
  return `sc-${nextId++}-${Date.now().toString(36)}`;
}

export const DEFAULT_GLOBAL: GlobalParams = {
  homePrice: 1_700_000,
  capital: 850_000,
  amortizationYears: 25,
  homeAppreciationRate: 2,
  investmentReturnRate: 9,
  taxRate: 48,
};

export function createDefaultScenarios(): ScenarioParams[] {
  return [
    {
      id: genId(),
      name: 'A: Large Down Payment',
      downPayment: 850_000,
      mortgageRate: 4.19,
      helocInitialDraw: 0,
      helocRate: 6.45,
      smithManoeuvre: false,
    },
    {
      id: genId(),
      name: 'B: Small Down + Invest',
      downPayment: 400_000,
      mortgageRate: 4.09,
      helocInitialDraw: 0,
      helocRate: 6.45,
      smithManoeuvre: false,
    },
    {
      id: genId(),
      name: 'C: Large Down + HELOC',
      downPayment: 850_000,
      mortgageRate: 4.19,
      helocInitialDraw: 450_000,
      helocRate: 6.45,
      smithManoeuvre: false,
    },
  ];
}

function createDefaultState(): AppState {
  return {
    globalParams: { ...DEFAULT_GLOBAL },
    scenarios: createDefaultScenarios(),
  };
}

function createBlankScenarios(): ScenarioParams[] {
  return [
    { id: genId(), name: 'Scenario 1', downPayment: 0, mortgageRate: 0, helocInitialDraw: 0, helocRate: 0, smithManoeuvre: false },
    { id: genId(), name: 'Scenario 2', downPayment: 0, mortgageRate: 0, helocInitialDraw: 0, helocRate: 0, smithManoeuvre: false },
  ];
}

function createBlankState(): AppState {
  return {
    globalParams: { homePrice: 0, capital: 0, amortizationYears: 25, homeAppreciationRate: 0, investmentReturnRate: 0, taxRate: 0 },
    scenarios: createBlankScenarios(),
  };
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'setGlobalParams':
      return { ...state, globalParams: { ...state.globalParams, ...action.params } };
    case 'addScenario': {
      if (state.scenarios.length >= 6) return state;
      const newSc: ScenarioParams = {
        id: genId(),
        name: `Scenario ${state.scenarios.length + 1}`,
        downPayment: state.globalParams.capital,
        mortgageRate: 4,
        helocInitialDraw: 0,
        helocRate: 6.45,
        smithManoeuvre: false,
      };
      return { ...state, scenarios: [...state.scenarios, newSc] };
    }
    case 'duplicateScenario': {
      if (state.scenarios.length >= 6) return state;
      const src = state.scenarios.find(s => s.id === action.id);
      if (!src) return state;
      const dup = { ...src, id: genId(), name: `${src.name} (copy)` };
      return { ...state, scenarios: [...state.scenarios, dup] };
    }
    case 'deleteScenario': {
      if (state.scenarios.length <= 2) return state;
      return { ...state, scenarios: state.scenarios.filter(s => s.id !== action.id) };
    }
    case 'updateScenario':
      return {
        ...state,
        scenarios: state.scenarios.map(s =>
          s.id === action.id ? { ...s, ...action.params } : s
        ),
      };
    case 'loadState':
      return action.state;
    case 'clearState':
      return createBlankState();
    case 'resetDefaults':
      return createDefaultState();
    default:
      return state;
  }
}

const STORAGE_KEY = 'mortgage-scenario-analyzer';

function loadFromStorage(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.globalParams && Array.isArray(parsed.scenarios) && parsed.scenarios.length >= 2) {
      return parsed;
    }
  } catch { /* ignore */ }
  return null;
}

function saveToStorage(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* ignore */ }
}

function loadFromUrl(): AppState | null {
  try {
    const hash = window.location.hash.slice(1);
    if (!hash) return null;
    const json = atob(hash);
    const parsed = JSON.parse(json);
    if (parsed.globalParams && Array.isArray(parsed.scenarios) && parsed.scenarios.length >= 2) {
      return parsed;
    }
  } catch { /* ignore */ }
  return null;
}

function saveToUrl(state: AppState) {
  try {
    const json = JSON.stringify(state);
    const hash = btoa(json);
    window.history.replaceState(null, '', '#' + hash);
  } catch { /* ignore */ }
}

export function useAppState() {
  const initialState = loadFromUrl() ?? loadFromStorage() ?? createDefaultState();
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    saveToStorage(state);
    saveToUrl(state);
  }, [state]);

  const setGlobalParams = useCallback((params: Partial<GlobalParams>) => {
    dispatch({ type: 'setGlobalParams', params });
  }, []);

  const addScenario = useCallback(() => dispatch({ type: 'addScenario' }), []);
  const duplicateScenario = useCallback((id: string) => dispatch({ type: 'duplicateScenario', id }), []);
  const deleteScenario = useCallback((id: string) => dispatch({ type: 'deleteScenario', id }), []);
  const updateScenario = useCallback((id: string, params: Partial<ScenarioParams>) => {
    dispatch({ type: 'updateScenario', id, params });
  }, []);

  const clearState = useCallback(() => dispatch({ type: 'clearState' }), []);
  const resetDefaults = useCallback(() => dispatch({ type: 'resetDefaults' }), []);

  return { state, setGlobalParams, addScenario, duplicateScenario, deleteScenario, updateScenario, clearState, resetDefaults };
}

type AppStateContextType = ReturnType<typeof useAppState>;

export const AppStateContext = createContext<AppStateContextType>(null!);

export function useAppStateContext() {
  return useContext(AppStateContext);
}
