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
  {
    id: "waitlistBeam",
    label: "Waitlist email beam",
    description: "Animated pink beam around the email field on /waitlist.",
    defaultValue: true,
  },
] as const;

export type VariantId = (typeof VARIANTS)[number]["id"];

// First-session deal modals (content lives in components/modals/DealModal.tsx).
export const MODALS = [
  { id: "lowestPrice", label: "Lowest price we’ve had" },
  { id: "lastChance", label: "Last chance for you" },
] as const;

export type ModalId = (typeof MODALS)[number]["id"];
/** Which modal greets a visitor on arrival, or "off". */
export type ArrivalModal = ModalId | "off";

// Delay before the arrival modal appears, and it shows once per browser session.
const ARRIVAL_DELAY_MS = 1500;
const ARRIVAL_SHOWN_KEY = "cs-landing-arrival-shown";
const ARRIVAL_KEY = "cs-landing-arrival-modal";
type VariantState = Record<VariantId, boolean>;

const STORAGE_KEY = "cs-landing-variants";

const DEFAULTS = Object.fromEntries(VARIANTS.map((v) => [v.id, v.defaultValue])) as VariantState;

type VariantsContextValue = {
  values: VariantState;
  setVariant: (id: VariantId, value: boolean) => void;
  reset: () => void;
  /** Modal currently on screen. */
  activeModal: ModalId | null;
  openModal: (id: ModalId) => void;
  closeModal: () => void;
  arrivalModal: ArrivalModal;
  setArrivalModal: (value: ArrivalModal) => void;
};

const VariantsContext = createContext<VariantsContextValue | null>(null);

export function VariantsProvider({ children }: { children: React.ReactNode }) {
  // Server render and first client render use the defaults; saved choices load after mount.
  const [values, setValues] = useState<VariantState>(DEFAULTS);
  const [activeModal, setActiveModal] = useState<ModalId | null>(null);
  const [arrivalModal, setArrivalState] = useState<ArrivalModal>("off");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<VariantState>;
      setValues((v) => ({ ...v, ...pick(saved) }));
    } catch {
      // Storage unavailable or corrupted: keep defaults.
    }

    // Arrival modal: show the chosen one once per browser session.
    let arrival: ArrivalModal = "off";
    try {
      const saved = localStorage.getItem(ARRIVAL_KEY);
      if (MODALS.some((m) => m.id === saved)) arrival = saved as ModalId;
    } catch {}
    setArrivalState(arrival);
    // The deal modals belong to the marketing pages, not the product dashboard.
    if (arrival === "off" || window.location.pathname.startsWith("/dashboard")) return;
    try {
      if (sessionStorage.getItem(ARRIVAL_SHOWN_KEY)) return;
      sessionStorage.setItem(ARRIVAL_SHOWN_KEY, "1");
    } catch {}
    const t = setTimeout(() => setActiveModal(arrival as ModalId), ARRIVAL_DELAY_MS);
    return () => clearTimeout(t);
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

  const setArrivalModal = useCallback((value: ArrivalModal) => {
    setArrivalState(value);
    try {
      if (value === "off") localStorage.removeItem(ARRIVAL_KEY);
      else localStorage.setItem(ARRIVAL_KEY, value);
      // Let the newly chosen modal greet the next fresh session.
      sessionStorage.removeItem(ARRIVAL_SHOWN_KEY);
    } catch {}
  }, []);

  const openModal = useCallback((id: ModalId) => setActiveModal(id), []);
  const closeModal = useCallback(() => setActiveModal(null), []);

  const reset = useCallback(() => {
    setValues(DEFAULTS);
    setArrivalModal("off");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, [setArrivalModal]);

  const ctx = useMemo(
    () => ({ values, setVariant, reset, activeModal, openModal, closeModal, arrivalModal, setArrivalModal }),
    [values, setVariant, reset, activeModal, openModal, closeModal, arrivalModal, setArrivalModal],
  );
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
