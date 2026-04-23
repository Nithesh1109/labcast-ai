/**
 * AppContext.tsx — Global application state for LabCast AI.
 *
 * Stores user session, current experiment, and step info.
 * Persists to localStorage so sessions survive page refreshes.
 */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";

// ─── Types ──────────────────────────────────────────────

export interface StepInfo {
  title: string;
  details: string;
  warning: string;
}

export interface AppState {
  /* Auth */
  studentId: string;
  name: string;
  token: string;
  isLoggedIn: boolean;

  /* Experiment session */
  experiment: string;
  step: number;
  progress: number;
  status: string;
  stepInfo: StepInfo | null;
}

interface AppContextValue extends AppState {
  /** Set after successful login */
  setUser: (studentId: string, name: string, token: string) => void;
  /** Update experiment session state from an API response */
  setSession: (data: {
    experiment?: string;
    step?: number;
    progress?: number;
    status?: string;
    stepInfo?: StepInfo | null;
  }) => void;
  /** Clear everything and redirect to login */
  logout: () => void;
}

// ─── Defaults ───────────────────────────────────────────

const STORAGE_KEY = "labcast_user";

function loadPersistedState(): Partial<AppState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore corrupt data */
  }
  return {};
}

function persistState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const defaultState: AppState = {
  studentId: "",
  name: "",
  token: "",
  isLoggedIn: false,
  experiment: "",
  step: 1,
  progress: 0,
  status: "Running",
  stepInfo: null,
};

// ─── Context ────────────────────────────────────────────

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const persisted = loadPersistedState();
    return { ...defaultState, ...persisted };
  });

  // Persist on every change
  useEffect(() => {
    persistState(state);
  }, [state]);

  // Also store the raw token separately so the API layer can read it easily
  useEffect(() => {
    if (state.token) {
      localStorage.setItem("labcast_token", state.token);
    } else {
      localStorage.removeItem("labcast_token");
    }
  }, [state.token]);

  const setUser = useCallback(
    (studentId: string, name: string, token: string) => {
      setState((prev) => ({
        ...prev,
        studentId,
        name,
        token,
        isLoggedIn: true,
      }));
    },
    [],
  );

  const setSession = useCallback(
    (data: {
      experiment?: string;
      step?: number;
      progress?: number;
      status?: string;
      stepInfo?: StepInfo | null;
    }) => {
      setState((prev) => ({
        ...prev,
        experiment: data.experiment ?? prev.experiment,
        step: data.step ?? prev.step,
        progress: data.progress ?? prev.progress,
        status: data.status ?? prev.status,
        stepInfo: data.stepInfo !== undefined ? data.stepInfo : prev.stepInfo,
      }));
    },
    [],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("labcast_token");
    setState(defaultState);
  }, []);

  return (
    <AppContext.Provider value={{ ...state, setUser, setSession, logout }}>
      {children}
    </AppContext.Provider>
  );
}

/** Hook to consume the app context — throws if used outside provider. */
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within <AppProvider>");
  return ctx;
}
