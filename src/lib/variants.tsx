"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Page variations you can flip from the settings button while testing, grouped by page section.
// To add an on/off one: add an entry here, then read it with `useVariant("<id>")` in a component.
export const VARIANTS = [
  {
    id: "heroStars",
    section: "landing",
    label: "Hero stars",
    description: "Drifting star field behind the hero, with mouse parallax.",
    defaultValue: true,
  },
  {
    id: "waitlistBeam",
    section: "landing",
    label: "Waitlist email beam",
    description: "Animated pink beam around the email field on /waitlist.",
    defaultValue: true,
  },
] as const;

export type VariantId = (typeof VARIANTS)[number]["id"];

// Settings sections, in panel order.
export const SECTIONS = [
  { id: "landing", label: "Landing & waitlist" },
  { id: "dashboard", label: "Dashboard" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

// Variations with more than two options (e.g. old vs new design).
// Read with `useChoice("<id>")`; the first option is not necessarily the default.
export const CHOICES = [
  {
    id: "upgradeButton",
    section: "dashboard",
    label: "Upgrade button",
    description: "Next to Compose Post.",
    options: [
      { value: "old", label: "Old" },
      { value: "new", label: "New" },
    ],
    defaultValue: "new",
  },
] as const;

export type ChoiceId = (typeof CHOICES)[number]["id"];
type ChoiceState = { [C in (typeof CHOICES)[number] as C["id"]]: C["options"][number]["value"] };
const CHOICES_KEY = "cs-landing-choices";
const CHOICE_DEFAULTS = Object.fromEntries(CHOICES.map((c) => [c.id, c.defaultValue])) as ChoiceState;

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
  choices: ChoiceState;
  setChoice: <C extends ChoiceId>(id: C, value: ChoiceState[C]) => void;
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
  const [choices, setChoices] = useState<ChoiceState>(CHOICE_DEFAULTS);
  const [activeModal, setActiveModal] = useState<ModalId | null>(null);
  const [arrivalModal, setArrivalState] = useState<ArrivalModal>("off");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<VariantState>;
      setValues((v) => ({ ...v, ...pick(saved) }));
    } catch {
      // Storage unavailable or corrupted: keep defaults.
    }
    try {
      const saved = JSON.parse(localStorage.getItem(CHOICES_KEY) ?? "{}") as Record<string, unknown>;
      setChoices((c) => ({ ...c, ...pickChoices(saved) }));
    } catch {}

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

  const setChoice = useCallback(<C extends ChoiceId>(id: C, value: ChoiceState[C]) => {
    setChoices((c) => {
      const next = { ...c, [id]: value };
      try {
        localStorage.setItem(CHOICES_KEY, JSON.stringify(next));
      } catch {}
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
    setChoices(CHOICE_DEFAULTS);
    setArrivalModal("off");
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(CHOICES_KEY);
    } catch {}
  }, [setArrivalModal]);

  const ctx = useMemo(
    () => ({
      values,
      setVariant,
      choices,
      setChoice,
      reset,
      activeModal,
      openModal,
      closeModal,
      arrivalModal,
      setArrivalModal,
    }),
    [values, setVariant, choices, setChoice, reset, activeModal, openModal, closeModal, arrivalModal, setArrivalModal],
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

// Keep only known choice ids whose saved value is one of their options.
function pickChoices(saved: Record<string, unknown>): Partial<ChoiceState> {
  const out: Record<string, string> = {};
  for (const c of CHOICES) {
    const v = saved[c.id];
    if (c.options.some((o) => o.value === v)) out[c.id] = v as string;
  }
  return out as Partial<ChoiceState>;
}

export function useVariants() {
  const ctx = useContext(VariantsContext);
  if (!ctx) throw new Error("useVariants must be used inside <VariantsProvider>");
  return ctx;
}

export function useVariant(id: VariantId) {
  return useVariants().values[id];
}

export function useChoice<C extends ChoiceId>(id: C): ChoiceState[C] {
  return useVariants().choices[id];
}
