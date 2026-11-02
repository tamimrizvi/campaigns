"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Page variations you can flip from the settings button (bottom-right) while testing.
// To add one: add an entry here, then read it with `useVariant("<id>")` in a component.
export const VARIANTS = [
  {
    id: "heroStars",
    label: "Hero stars",
    description: "Drifting star field behind the hero, with mouse parallax.",
    defaultValue: true,
  },
] as const;

export type VariantId = (typeof VARIANTS)[number]["id"];
type VariantState = Record<VariantId, boolean>;

const STORAGE_KEY = "cs-landing-variants";

const DEFAULTS = Object.fromEntries(VARIANTS.map((v) => [v.id, v.defaultValue])) as VariantState;

type VariantsContextValue = {
  values: VariantState;
  setVariant: (id: VariantId, value: boolean) => void;
  reset: () => void;
};

const VariantsContext = createContext<VariantsContextValue | null>(null);

export function VariantsProvider({ children }: { children: React.ReactNode }) {
  // Server render and first client render use the defaults; saved choices load after mount.
  const [values, setValues] = useState<VariantState>(DEFAULTS);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<VariantState>;
      setValues((v) => ({ ...v, ...pick(saved) }));
    } catch {
      // Storage unavailable or corrupted: keep defaults.
    }
  }, []);

  const persist = (next: VariantState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore: the choice still applies for this visit.
    }
  };

  const setVariant = useCallback((id: VariantId, value: boolean) => {
    setValues((v) => {
      const next = { ...v, [id]: value };
      persist(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setValues(DEFAULTS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  const ctx = useMemo(() => ({ values, setVariant, reset }), [values, setVariant, reset]);
  return <VariantsContext.Provider value={ctx}>{children}</VariantsContext.Provider>;
}

// Keep only known ids with boolean values from saved data.
function pick(saved: Partial<VariantState>): Partial<VariantState> {
  const out: Partial<VariantState> = {};
  for (const v of VARIANTS) {
    if (typeof saved[v.id] === "boolean") out[v.id] = saved[v.id];
  }
  return out;
}

export function useVariants() {
  const ctx = useContext(VariantsContext);
  if (!ctx) throw new Error("useVariants must be used inside <VariantsProvider>");
  return ctx;
}

export function useVariant(id: VariantId) {
  return useVariants().values[id];
}
