"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/client";
import type { Mode, Onboarding } from "@/lib/types";

type Ctx = {
  onboarding: Onboarding | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  /** Which charges, keys and webhook the dashboard shows. */
  mode: Mode;
  setMode: (mode: Mode) => void;
};

const MODE_KEY = "payverve.dashboard.mode";

const DashboardContext = createContext<Ctx | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [onboarding, setOnboarding] = useState<Onboarding | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Starts live on the server and on first paint; the saved choice is read
  // after mount so the two renders agree.
  const [mode, setModeState] = useState<Mode>("live");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a saved preference once, after hydration
    if (window.localStorage.getItem(MODE_KEY) === "test") setModeState("test");
  }, []);

  const setMode = useCallback((next: Mode) => {
    setModeState(next);
    window.localStorage.setItem(MODE_KEY, next);
  }, []);

  const reload = useCallback(async () => {
    try {
      setOnboarding(await api<Onboarding>("/api/me/onboarding"));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load your account.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let live = true;
    api<Onboarding>("/api/me/onboarding")
      .then((o) => { if (live) { setOnboarding(o); setError(null); } })
      .catch((e) => { if (live) setError(e instanceof Error ? e.message : "Couldn't load your account."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  return <DashboardContext value={{ onboarding, loading, error, reload, mode, setMode }}>{children}</DashboardContext>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside DashboardProvider");
  return ctx;
}

/** The setup steps, in order, with whether each is done. */
export function setupSteps(o: Onboarding) {
  return [
    { id: "email", title: "Verify your email", done: o.email_verified },
    { id: "pin", title: "Create a transaction PIN", done: o.transaction_pin_set },
    { id: "kyc", title: "Verify your identity", done: o.kyc_complete },
    { id: "business", title: "Create your business & API keys", done: o.merchant_created },
  ];
}
