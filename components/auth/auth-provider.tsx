"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type AuthView = "signup" | "login";
export type AuthProviderId = "google" | "github" | "linkedin" | "facebook" | "apple";

type AuthContextValue = {
  isOpen: boolean;
  view: AuthView;
  openAuth: (view?: AuthView) => void;
  closeAuth: () => void;
  setView: (view: AuthView) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/* -------------------------------------------------------------------------- */
/*  Store URL : permet d'ouvrir le modal via /?auth=signup ou /?auth=login      */
/*  On utilise useSyncExternalStore pour éviter tout setState dans un effet    */
/*  et garantir un rendu serveur/client identique (pas d'hydration mismatch).  */
/* -------------------------------------------------------------------------- */

let urlListeners: Array<() => void> = [];

function emitUrlChange() {
  for (const listener of urlListeners) listener();
}

function subscribeUrl(listener: () => void) {
  urlListeners.push(listener);
  window.addEventListener("popstate", listener);
  return () => {
    urlListeners = urlListeners.filter((item) => item !== listener);
    window.removeEventListener("popstate", listener);
  };
}

function getUrlSnapshot() {
  return window.location.search;
}

function getUrlServerSnapshot() {
  return "";
}

function removeAuthParam() {
  const params = new URLSearchParams(window.location.search);
  if (!params.has("auth")) return;

  params.delete("auth");
  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;

  window.history.replaceState(null, "", nextUrl);
  emitUrlChange();
}

function readAuthParam(search: string): AuthView | null {
  const params = new URLSearchParams(search);
  const value = params.get("auth");
  return value === "signup" || value === "login" ? value : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const search = useSyncExternalStore(
    subscribeUrl,
    getUrlSnapshot,
    getUrlServerSnapshot,
  );

  const urlView = readAuthParam(search);

  const [manualOpen, setManualOpen] = useState(false);
  const [viewOverride, setViewOverride] = useState<AuthView | null>(null);

  const isOpen = manualOpen || urlView !== null;
  const view = viewOverride ?? urlView ?? "signup";

  const openAuth = useCallback((nextView: AuthView = "signup") => {
    setViewOverride(nextView);
    setManualOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    setManualOpen(false);
    setViewOverride(null);
    removeAuthParam();
  }, []);

  const setView = useCallback((nextView: AuthView) => {
    setViewOverride(nextView);
  }, []);

  const value = useMemo(
    () => ({ isOpen, view, openAuth, closeAuth, setView }),
    [isOpen, view, openAuth, closeAuth, setView],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur de <AuthProvider>.");
  }
  return context;
}
