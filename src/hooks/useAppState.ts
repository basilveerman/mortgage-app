import { useReducer, useEffect, useCallback, createContext, useContext } from 'react';
import type { AppState, AppAction, GlobalParams, ScenarioParams } from '../types';

let nextId = 1;
function genId(): string {
  return `sc-${nextId++}-${Date.now().toString(36)}`;
}

export const DEFAULT_GLOBAL: GlobalParams = {
  homePrice: 0,
  capital: 0,
  homeAppreciationRate: 3,
  investmentReturnRate: 7,
  taxRate: 30,
};

export function createDefaultScenarios(): ScenarioParams[] {
  return [
    {
      id: genId(),
      name: 'Scenario 1',
      downPayment: 0,
      mortgageRate: 4.5,
      amortizationYears: 25,
      helocInitialDraw: 0,
      helocRate: 6.5,
      smithManoeuvre: false,
    },
    {
      id: genId(),
      name: 'Scenario 2',
      downPayment: 0,
      mortgageRate: 4.5,
      amortizationYears: 25,
      helocInitialDraw: 0,
      helocRate: 6.5,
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

function createBlankState(): AppState {
  return createDefaultState();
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
        downPayment: 0,
        mortgageRate: 4.5,
        amortizationYears: 25,
        helocInitialDraw: 0,
        helocRate: 6.5,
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

// Compact URL encoding: short keys + omit defaults
const DEFAULT_SCENARIO = { dp: 0, mr: 4.5, ay: 25, hd: 0, hr: 6.5, sm: false };

function compactState(state: AppState): object {
  const g = state.globalParams;
  const dg = DEFAULT_GLOBAL;
  const cg: Record<string, unknown> = {};
  if (g.homePrice !== dg.homePrice) cg.hp = g.homePrice;
  if (g.capital !== dg.capital) cg.c = g.capital;
  if (g.homeAppreciationRate !== dg.homeAppreciationRate) cg.ha = g.homeAppreciationRate;
  if (g.investmentReturnRate !== dg.investmentReturnRate) cg.ir = g.investmentReturnRate;
  if (g.taxRate !== dg.taxRate) cg.tr = g.taxRate;

  const ds = DEFAULT_SCENARIO;
  const cs = state.scenarios.map(s => {
    const sc: Record<string, unknown> = { n: s.name };
    if (s.downPayment !== ds.dp) sc.dp = s.downPayment;
    if (s.mortgageRate !== ds.mr) sc.mr = s.mortgageRate;
    if (s.amortizationYears !== ds.ay) sc.ay = s.amortizationYears;
    if (s.helocInitialDraw !== ds.hd) sc.hd = s.helocInitialDraw;
    if (s.helocRate !== ds.hr) sc.hr = s.helocRate;
    if (s.smithManoeuvre !== ds.sm) sc.sm = s.smithManoeuvre;
    return sc;
  });

  return { g: cg, s: cs };
}

function expandState(compact: { g?: Record<string, unknown>; s?: unknown[] }): AppState | null {
  if (!compact.s || !Array.isArray(compact.s) || compact.s.length < 2) return null;
  const cg = (compact.g ?? {}) as Record<string, number>;
  const dg = DEFAULT_GLOBAL;
  const ds = DEFAULT_SCENARIO;

  const globalParams: GlobalParams = {
    homePrice: cg.hp ?? dg.homePrice,
    capital: cg.c ?? dg.capital,
    homeAppreciationRate: cg.ha ?? dg.homeAppreciationRate,
    investmentReturnRate: cg.ir ?? dg.investmentReturnRate,
    taxRate: cg.tr ?? dg.taxRate,
  };

  const scenarios: ScenarioParams[] = compact.s.map((cs: unknown, i: number) => {
    const c = cs as Record<string, unknown>;
    return {
      id: genId(),
      name: (c.n as string) ?? `Scenario ${i + 1}`,
      downPayment: (c.dp as number) ?? ds.dp,
      mortgageRate: (c.mr as number) ?? ds.mr,
      amortizationYears: (c.ay as number) ?? ds.ay,
      helocInitialDraw: (c.hd as number) ?? ds.hd,
      helocRate: (c.hr as number) ?? ds.hr,
      smithManoeuvre: (c.sm as boolean) ?? ds.sm,
    };
  });

  return { globalParams, scenarios };
}

function loadFromUrl(): AppState | null {
  try {
    const hash = window.location.hash.slice(1);
    if (!hash) return null;
    const json = atob(hash);
    const parsed = JSON.parse(json);
    // Support both compact format (has g/s keys) and legacy format (has globalParams/scenarios)
    if (parsed.g !== undefined || parsed.s !== undefined) {
      return expandState(parsed);
    }
    if (parsed.globalParams && Array.isArray(parsed.scenarios) && parsed.scenarios.length >= 2) {
      return parsed;
    }
  } catch { /* ignore */ }
  return null;
}

function saveToUrl(state: AppState) {
  try {
    const json = JSON.stringify(compactState(state));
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
