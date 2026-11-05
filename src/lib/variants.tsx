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

// Dashboard users: who you're viewing the product as. Each user has their own dashboard
// settings, so the upgrade flow can differ by plan and billing period.
export const USER_PLANS = [
  { id: "trial-standard", label: "Trial · Standard", billed: false },
  { id: "trial-advanced", label: "Trial · Advanced", billed: false },
  { id: "trial-agency", label: "Trial · Agency Unlimited", billed: false },
  { id: "trial-expired", label: "Trial (expired)", billed: false },
  { id: "standard", label: "Standard", billed: true },
  { id: "advanced", label: "Advanced", billed: true },
  { id: "agency", label: "Agency Unlimited", billed: true },
] as const;

export const BILLING = [
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly" },
  { id: "yearly", label: "Yearly" },
] as const;

// Where a paid subscription stands. Only "active" and "churned" have their own flow so far.
export const STATUSES = [
  { id: "active", label: "Active", short: "Active" },
  { id: "cancel-scheduled", label: "Cancel scheduled", short: "Cancelling", later: true },
  { id: "paused", label: "Paused", short: "Paused", later: true },
  { id: "churned", label: "Churned (cancelled)", short: "Churned" },
] as const;

export type UserPlan = (typeof USER_PLANS)[number]["id"];
export type PaidPlan = "standard" | "advanced" | "agency";
export type Billing = (typeof BILLING)[number]["id"];
export type Status = (typeof STATUSES)[number]["id"];
export type DashboardUser = { plan: UserPlan; billing: Billing; status: Status };

const DEFAULT_USER: DashboardUser = { plan: "trial-standard", billing: "monthly", status: "active" };

export const PAID_PLANS: readonly UserPlan[] = ["standard", "advanced", "agency"];
export const isPaid = (plan: UserPlan): plan is PaidPlan => PAID_PLANS.includes(plan);

/** Active trials get the Black Friday nudge modal; "trial-expired" gets the paywall instead. */
export const ACTIVE_TRIALS: readonly UserPlan[] = ["trial-standard", "trial-advanced", "trial-agency"];

// Designs of the trial upgrade modal, switched from the bar at the bottom of the dashboard.
export const TRIAL_MODAL_VARIANTS = [
  { id: "plans", label: "All plans" },
  { id: "plans-dark", label: "All plans · Dark" },
  { id: "photo", label: "Photo" },
  { id: "picker", label: "Plan picker" },
  { id: "keep", label: "Keep vs lose" },
  { id: "compact", label: "Compact" },
  { id: "proof", label: "Social proof" },
  { id: "combo", label: "Picker + compare" },
] as const;

export type TrialModalVariant = (typeof TRIAL_MODAL_VARIANTS)[number]["id"];
// v2: "All plans" became the default, so earlier saved picks don't hide it.
const TRIAL_VARIANT_KEY = "cs-trial-modal-variant-v2";

/** Storage/lookup key for a user, e.g. "trial-active" or "advanced-yearly". */
export function userKey(user: DashboardUser): string {
  if (!isPaid(user.plan)) return user.plan;
  const base = `${user.plan}-${user.billing}`;
  return user.status === "active" ? base : `${base}-${user.status}`;
}

// Per-user dashboard variations with several options (e.g. old vs new design).
// Read with `useChoice("<id>")`; it returns the value for the user you're viewing as.
export const CHOICES = [
  {
    id: "upgradeButton",
    label: "Upgrade button",
    description: "Next to Compose Post.",
    options: [
      { value: "hidden", label: "Hidden" },
      { value: "old", label: "Old" },
      { value: "new", label: "New" },
    ],
    defaultValue: "new",
    // Agency Unlimited yearly is already the top plan at the best price.
    defaultByUser: { "agency-yearly": "hidden" } as Record<string, string>,
  },
  {
    id: "trialModal",
    label: "First-session modal",
    description: "Black Friday announcement, 1.5s after the dashboard loads, once per browser session. Its button opens the upgrade modal.",
    options: [
      { value: "off", label: "Off" },
      { value: "arrival", label: "On arrival" },
    ],
    defaultValue: "arrival",
    defaultByUser: {} as Record<string, string>,
    onlyFor: ACTIVE_TRIALS,
  },
  {
    id: "session",
    label: "Session",
    description: "First session opens the upgrade modal; later sessions get a 30s snackbar instead.",
    options: [
      { value: "first", label: "First visit" },
      { value: "returning", label: "Returning" },
      { value: "off", label: "Off" },
    ],
    defaultValue: "first",
    defaultByUser: {} as Record<string, string>,
    onlyFor: PAID_PLANS,
  },
  {
    id: "topBanner",
    label: "Persistent banner",
    description: "Thin strip across the top of every page.",
    options: [
      { value: "off", label: "Off" },
      { value: "on", label: "On" },
    ],
    defaultValue: "on",
    defaultByUser: {} as Record<string, string>,
    onlyFor: [...PAID_PLANS, ...ACTIVE_TRIALS],
  },
  {
    id: "homeBanner",
    label: "Dashboard banner",
    description: "Below Content Creation & Automation Tools.",
    options: [
      { value: "off", label: "Off" },
      { value: "on", label: "On" },
    ],
    defaultValue: "on",
    defaultByUser: {} as Record<string, string>,
    onlyFor: PAID_PLANS,
  },
] as const;

/** A Black Friday surface opened on the dashboard (by the user, or from settings). */
export type Surface = { kind: "upgrade" } | { kind: "gate"; gate: string } | { kind: "limit"; limit: string } | { kind: "snackbar" };
export type DashView = "home" | "billing";

export type ChoiceId = (typeof CHOICES)[number]["id"];
type ChoiceState = { [C in (typeof CHOICES)[number] as C["id"]]: C["options"][number]["value"] };
type UserChoices = Record<string, Partial<ChoiceState>>;
const USER_KEY = "cs-dashboard-user";
const USER_CHOICES_KEY = "cs-dashboard-user-choices";

function choicesFor(key: string, saved: UserChoices): ChoiceState {
  const out = Object.fromEntries(
    CHOICES.map((c) => [c.id, saved[key]?.[c.id] ?? c.defaultByUser[key] ?? c.defaultValue]),
  );
  return out as ChoiceState;
}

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
  /** Dashboard user you're viewing as, and that user's settings. */
  user: DashboardUser;
  setUser: (user: DashboardUser) => void;
  choices: ChoiceState;
  setChoice: <C extends ChoiceId>(id: C, value: ChoiceState[C]) => void;
  /** Dashboard trial nudge modal on screen (from arrival or a settings preview). */
  trialModalOpen: boolean;
  setTrialModalOpen: (open: boolean) => void;
  /** Trial users' first-session Black Friday announcement; its button opens the upgrade modal. */
  trialIntroOpen: boolean;
  setTrialIntroOpen: (open: boolean) => void;
  trialModalVariant: TrialModalVariant;
  setTrialModalVariant: (variant: TrialModalVariant) => void;
  /** Paywall opened by a trial user (e.g. "View all plans and features"); expired trials always see it. */
  paywallOpen: boolean;
  setPaywallOpen: (open: boolean) => void;
  /** Paid users' Black Friday modal or snackbar on screen. */
  surface: Surface | null;
  setSurface: (surface: Surface | null) => void;
  dashView: DashView;
  setDashView: (view: DashView) => void;
  /** Bumped by "Replay" in settings so the first/returning session plays again. */
  sessionReplay: number;
  replaySession: () => void;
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
  const [user, setUserState] = useState<DashboardUser>(DEFAULT_USER);
  const [userChoices, setUserChoices] = useState<UserChoices>({});
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const [trialIntroOpen, setTrialIntroOpen] = useState(false);
  const [trialModalVariant, setTrialVariantState] = useState<TrialModalVariant>("plans");
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [surface, setSurface] = useState<Surface | null>(null);
  const [dashView, setDashView] = useState<DashView>("home");
  const [sessionReplay, setSessionReplay] = useState(0);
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
      const saved = JSON.parse(localStorage.getItem(USER_KEY) ?? "{}") as Partial<DashboardUser>;
      setUserState((u) => ({
        plan: USER_PLANS.some((p) => p.id === saved.plan) ? (saved.plan as UserPlan) : u.plan,
        billing: BILLING.some((b) => b.id === saved.billing) ? (saved.billing as Billing) : u.billing,
        status: STATUSES.some((st) => st.id === saved.status) ? (saved.status as Status) : u.status,
      }));
      const savedChoices = JSON.parse(localStorage.getItem(USER_CHOICES_KEY) ?? "{}") as Record<string, Record<string, unknown>>;
      setUserChoices(pickUserChoices(savedChoices));
      const savedVariant = localStorage.getItem(TRIAL_VARIANT_KEY);
      if (TRIAL_MODAL_VARIANTS.some((v) => v.id === savedVariant)) setTrialVariantState(savedVariant as TrialModalVariant);
    } catch {}

    // Arrival modal: show the chosen one once per browser session.
    // On by default ("Lowest price we've had"); "off" only when it was turned off in settings.
    let arrival: ArrivalModal = "lowestPrice";
    try {
      const saved = localStorage.getItem(ARRIVAL_KEY);
      if (saved === "off") arrival = "off";
      else if (MODALS.some((m) => m.id === saved)) arrival = saved as ModalId;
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

  const setTrialModalVariant = useCallback((variant: TrialModalVariant) => {
    setTrialVariantState(variant);
    try {
      localStorage.setItem(TRIAL_VARIANT_KEY, variant);
    } catch {}
  }, []);

  const setUser = useCallback((next: DashboardUser) => {
    setUserState(next);
    // A different user starts on a clean screen.
    setSurface(null);
    setPaywallOpen(false);
    setTrialModalOpen(false);
    setTrialIntroOpen(false);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const key = userKey(user);
  const choices = useMemo(() => choicesFor(key, userChoices), [key, userChoices]);

  const setChoice = useCallback(
    <C extends ChoiceId>(id: C, value: ChoiceState[C]) => {
      setUserChoices((all) => {
        const next = { ...all, [key]: { ...all[key], [id]: value } };
        try {
          localStorage.setItem(USER_CHOICES_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [key],
  );

  const setArrivalModal = useCallback((value: ArrivalModal) => {
    setArrivalState(value);
    try {
      localStorage.setItem(ARRIVAL_KEY, value);
      // Let the newly chosen modal greet the next fresh session.
      sessionStorage.removeItem(ARRIVAL_SHOWN_KEY);
    } catch {}
  }, []);

  const replaySession = useCallback(() => {
    try {
      for (const k of Object.keys(sessionStorage)) if (k.startsWith("cs-bf-session-")) sessionStorage.removeItem(k);
    } catch {}
    setSurface(null);
    setDashView("home");
    setPaywallOpen(false);
    setSessionReplay((n) => n + 1);
  }, []);

  const openModal = useCallback((id: ModalId) => setActiveModal(id), []);
  const closeModal = useCallback(() => setActiveModal(null), []);

  const reset = useCallback(() => {
    setValues(DEFAULTS);
    setUserChoices({});
    setArrivalModal("off");
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(USER_CHOICES_KEY);
    } catch {}
  }, [setArrivalModal]);

  const ctx = useMemo(
    () => ({
      values,
      setVariant,
      user,
      setUser,
      choices,
      setChoice,
      trialModalOpen,
      setTrialModalOpen,
      trialIntroOpen,
      setTrialIntroOpen,
      trialModalVariant,
      setTrialModalVariant,
      paywallOpen,
      setPaywallOpen,
      surface,
      setSurface,
      dashView,
      setDashView,
      sessionReplay,
      replaySession,
      reset,
      activeModal,
      openModal,
      closeModal,
      arrivalModal,
      setArrivalModal,
    }),
    [values, setVariant, user, setUser, choices, setChoice, trialModalOpen, trialIntroOpen, trialModalVariant, setTrialModalVariant, paywallOpen, surface, dashView, sessionReplay, replaySession, reset, activeModal, openModal, closeModal, arrivalModal, setArrivalModal],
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

// Keep only known choice ids whose saved value is one of their options, per user.
function pickUserChoices(saved: Record<string, Record<string, unknown>>): UserChoices {
  const out: Record<string, Record<string, string>> = {};
  for (const [key, values] of Object.entries(saved)) {
    for (const c of CHOICES) {
      const v = values?.[c.id];
      if (c.options.some((o) => o.value === v)) (out[key] ??= {})[c.id] = v as string;
    }
  }
  return out as UserChoices;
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
