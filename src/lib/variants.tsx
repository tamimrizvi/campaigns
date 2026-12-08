"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { resetArrivals } from "@/components/dashboard/bf/arrival";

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
  // Closed their account during their trial: locked page, with plans as the way back.
  { id: "trial-deleted", label: "Trial (account deleted)", billed: false },
  { id: "trial-api", label: "Trial · Social Media API", billed: false },
  // Lifetime Deal: paid once for the product; Black Friday sells them recurring add-ons.
  { id: "lifetime", label: "Lifetime Deal", billed: false },
  // Paddle Classic: legacy plans, migrated to Paddle Billing on their old plan and price.
  { id: "classic-starter", label: "Classic · Starter", billed: true },
  { id: "classic-growth", label: "Classic · Growth", billed: true },
  { id: "classic-professional", label: "Classic · Professional", billed: true },
  { id: "classic-ba-small", label: "Classic · B&A Small", billed: true },
  { id: "standard", label: "Standard", billed: true },
  { id: "advanced", label: "Advanced", billed: true },
  { id: "agency", label: "Agency Unlimited", billed: true },
  { id: "api", label: "Social Media API", billed: true },
] as const;

export const BILLING = [
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly" },
  { id: "yearly", label: "Yearly" },
] as const;

// Where a paid subscription stands. Paused, past-due and churned users get their own screens.
export const STATUSES = [
  { id: "active", label: "Active", short: "Active" },
  { id: "cancel-scheduled", label: "Cancel scheduled", short: "Cancelling" },
  { id: "paused", label: "Paused", short: "Paused" },
  { id: "past-due", label: "Past due", short: "Past due" },
  { id: "churned", label: "Churned (cancelled)", short: "Churned" },
] as const;

export type UserPlan = (typeof USER_PLANS)[number]["id"];
export type PaidPlan = "standard" | "advanced" | "agency";
export type Billing = (typeof BILLING)[number]["id"];
export type Status = (typeof STATUSES)[number]["id"];
// Role-based access: Super Admins and admins with billing access see prices, the paywall and
// checkout; members without billing access (collaborators and the like) ask their admin instead.
export const ROLES = [
  { id: "billing", label: "With billing" },
  { id: "member", label: "No billing access" },
] as const;
export type Role = (typeof ROLES)[number]["id"];

export type DashboardUser = {
  plan: UserPlan;
  billing: Billing;
  status: Status;
  role?: Role;
};

const DEFAULT_USER: DashboardUser = {
  plan: "trial-standard",
  billing: "monthly",
  status: "active",
};

export const PAID_PLANS: readonly UserPlan[] = [
  "standard",
  "advanced",
  "agency",
];
export const isPaid = (plan: UserPlan): plan is PaidPlan =>
  PAID_PLANS.includes(plan);
/** The Social Media API plan: its own dashboard, and Black Friday only on longer billing. */
/** Paddle Classic: a legacy plan, upgraded like the current plan it lines up with. */
export const isClassic = (user: DashboardUser) =>
  user.plan.startsWith("classic-");
export const isLifetime = (user: DashboardUser) => user.plan === "lifetime";
export const isApi = (user: DashboardUser) =>
  user.plan === "api" || user.plan === "trial-api";
/** Standard has a single seat (the owner, who always has billing access), so members only exist on bigger plans. */
export const canHaveMembers = (plan: UserPlan) =>
  plan === "advanced" || plan === "agency";
/** A paid workspace member without billing access: nudged on value, upgrades go through their admin. */
export const isMember = (user: DashboardUser) =>
  canHaveMembers(user.plan) && user.role === "member";

/** Active trials get the Black Friday nudge modal; "trial-expired" gets the paywall instead. */
export const ACTIVE_TRIALS: readonly UserPlan[] = [
  "trial-standard",
  "trial-advanced",
  "trial-agency",
];

// Designs of the trial upgrade modal, switched from the bar at the bottom of the dashboard.
export const TRIAL_MODAL_VARIANTS = [
  { id: "sheet", label: "Paywall sheet" },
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
// v4: "All plans" became the default, so earlier saved picks don't hide it.
const TRIAL_VARIANT_KEY = "cs-trial-modal-variant-v4";

/** Storage/lookup key for a user, e.g. "trial-active" or "advanced-yearly". */
export function userKey(user: DashboardUser): string {
  // The API plan has the same states as the app plans; each keeps its own settings.
  if (user.plan === "api")
    return user.status === "active"
      ? `api-${user.billing}`
      : `api-${user.billing}-${user.status}`;
  if (user.plan.startsWith("classic-")) return `${user.plan}-${user.billing}`;
  if (!isPaid(user.plan)) return user.plan;
  const base = `${user.plan}-${user.billing}${user.role === "member" ? "-member" : ""}`;
  return user.status === "active" ? base : `${base}-${user.status}`;
}

// Per-user dashboard variations with several options (e.g. old vs new design).
// Read with `useChoice("<id>")`; it returns the value for the user you're viewing as.
export const CHOICES = [
  {
    id: "standardUpgrade",
    label: "Upgrade modal design",
    description:
      "Standard and Advanced members. Advanced gets Compare only (Agency is its one upgrade). Agency Unlimited always comes with a social accounts stepper (25 to 9,999).",
    options: [
      { value: "compare", label: "Compare" },
      { value: "compare-dark", label: "Compare · Dark" },
      { value: "cards", label: "Cards" },
      { value: "focus", label: "Focus" },
    ],
    defaultValue: "compare",
    defaultByUser: {} as Record<string, string>,
    onlyFor: ["standard", "advanced"] as readonly UserPlan[],
  },
  {
    id: "gateModal",
    label: "Feature gate design",
    description:
      "Locked features (Inbox, Approvals, Workspace…): unlock on the smallest plan that has it.",
    options: [
      { value: "spotlight", label: "Spotlight" },
      { value: "split", label: "Split" },
    ],
    defaultValue: "spotlight",
    defaultByUser: {} as Record<string, string>,
    onlyFor: ["standard", "advanced"] as readonly UserPlan[],
  },
  {
    id: "featureAddon",
    label: "Feature add-on design",
    description:
      "Add-ons their plan can't take yet (Listening, White-label, SSO): the plan they need plus the add-on, in one checkout.",
    options: [
      { value: "bundle", label: "Bundle" },
      { value: "path", label: "One step" },
      { value: "preview", label: "Preview" },
    ],
    defaultValue: "bundle",
    defaultByUser: {} as Record<string, string>,
    onlyFor: ["standard", "advanced"] as readonly UserPlan[],
  },
  {
    id: "lifetimeModal",
    label: "Add-ons modal design",
    description:
      "Lifetime Deal members: a plain list, a bento grid, or cards in the style of the other upgrade modals (scrolling rows, zoned sliders).",
    options: [
      { value: "list", label: "List" },
      { value: "bento", label: "Bento" },
      { value: "cards", label: "Cards" },
      { value: "cards-toggle", label: "Cards · Toggle" },
      { value: "cards-compact", label: "Cards · One screen" },
    ],
    defaultValue: "cards-toggle",
    defaultByUser: {} as Record<string, string>,
    onlyFor: ["lifetime"] as readonly UserPlan[],
  },
  {
    id: "pausedScreen",
    label: "Paused screen",
    description: "What a paused subscription sees instead of the dashboard.",
    options: [
      { value: "illustration", label: "Resume page" },
      { value: "paywall", label: "Paywall" },
    ],
    defaultValue: "illustration",
    defaultByUser: {} as Record<string, string>,
    onlyFor: PAID_PLANS,
  },
  {
    id: "session",
    label: "Session",
    description:
      "A user’s first session shows the Black Friday announcement; every session after gets a 30s snackbar, bottom right. Replay starts over from the first session.",
    options: [
      { value: "auto", label: "Auto" },
      { value: "first", label: "First" },
      { value: "returning", label: "Returning" },
      { value: "off", label: "Off" },
    ],
    defaultValue: "auto",
    defaultByUser: {} as Record<string, string>,
    onlyFor: [...PAID_PLANS, ...ACTIVE_TRIALS],
  },
  {
    id: "topBanner",
    label: "Persistent banner",
    description:
      "Thin strip across the top of every page. On a first session it drops in once the announcement is closed.",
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
    onlyFor: [...PAID_PLANS, ...ACTIVE_TRIALS],
  },
] as const;

/** A Black Friday surface opened on the dashboard (by the user, or from settings). */
export type Surface =
  | { kind: "intro" }
  | { kind: "upgrade" }
  | { kind: "gate"; gate: string }
  | { kind: "limit"; limit: string }
  | { kind: "addon"; addon: string }
  | { kind: "snackbar" };
export type DashView = "home" | "billing";

export type ChoiceId = (typeof CHOICES)[number]["id"];
type ChoiceState = {
  [C in (typeof CHOICES)[number] as C["id"]]: C["options"][number]["value"];
};
type UserChoices = Record<string, Partial<ChoiceState>>;
const USER_KEY = "cs-dashboard-user";
const USER_CHOICES_KEY = "cs-dashboard-user-choices";

function choicesFor(key: string, saved: UserChoices): ChoiceState {
  const out = Object.fromEntries(
    CHOICES.map((c) => [
      c.id,
      saved[key]?.[c.id] ?? c.defaultByUser[key] ?? c.defaultValue,
    ]),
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

const DEFAULTS = Object.fromEntries(
  VARIANTS.map((v) => [v.id, v.defaultValue]),
) as VariantState;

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
  /** Trial users' first-session Black Friday announcement; its button opens the paywall. */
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
  const [trialModalVariant, setTrialVariantState] =
    useState<TrialModalVariant>("plans");
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [surface, setSurface] = useState<Surface | null>(null);
  const [dashView, setDashView] = useState<DashView>("home");
  const [sessionReplay, setSessionReplay] = useState(0);
  const [activeModal, setActiveModal] = useState<ModalId | null>(null);
  const [arrivalModal, setArrivalState] = useState<ArrivalModal>("off");

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? "{}",
      ) as Partial<VariantState>;
      setValues((v) => ({ ...v, ...pick(saved) }));
    } catch {
      // Storage unavailable or corrupted: keep defaults.
    }
    try {
      const saved = JSON.parse(
        localStorage.getItem(USER_KEY) ?? "{}",
      ) as Partial<DashboardUser>;
      setUserState((u) => ({
        plan: USER_PLANS.some((p) => p.id === saved.plan)
          ? (saved.plan as UserPlan)
          : u.plan,
        // B&A Small is monthly only now: a saved annual one comes back as monthly.
        billing:
          saved.plan === "classic-ba-small"
            ? "monthly"
            : BILLING.some((b) => b.id === saved.billing)
              ? (saved.billing as Billing)
              : u.billing,
        status: STATUSES.some((st) => st.id === saved.status)
          ? (saved.status as Status)
          : u.status,
        role: ROLES.some((r) => r.id === saved.role)
          ? (saved.role as Role)
          : u.role,
      }));
      const savedChoices = JSON.parse(
        localStorage.getItem(USER_CHOICES_KEY) ?? "{}",
      ) as Record<string, Record<string, unknown>>;
      setUserChoices(pickUserChoices(savedChoices));
      const savedVariant = localStorage.getItem(TRIAL_VARIANT_KEY);
      if (TRIAL_MODAL_VARIANTS.some((v) => v.id === savedVariant))
        setTrialVariantState(savedVariant as TrialModalVariant);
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
    if (
      arrival === "off" ||
      window.location.pathname.startsWith("/dashboard") ||
      window.location.pathname.startsWith("/emails")
    )
      return;
    try {
      if (sessionStorage.getItem(ARRIVAL_SHOWN_KEY)) return;
      sessionStorage.setItem(ARRIVAL_SHOWN_KEY, "1");
    } catch {}
    const t = setTimeout(
      () => setActiveModal(arrival as ModalId),
      ARRIVAL_DELAY_MS,
    );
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
  const choices = useMemo(
    () => choicesFor(key, userChoices),
    [key, userChoices],
  );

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
      for (const k of Object.keys(sessionStorage))
        if (k.startsWith("cs-bf-banner-closed-")) sessionStorage.removeItem(k);
      // Members' "Request sent" too, so the flow can be walked again (see lib/requests).
      localStorage.removeItem("cs-member-requests");
      window.dispatchEvent(new Event("cs-requests-reset"));
    } catch {}
    resetArrivals();
    setSurface(null);
    setTrialIntroOpen(false);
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
    [
      values,
      setVariant,
      user,
      setUser,
      choices,
      setChoice,
      trialModalOpen,
      trialIntroOpen,
      trialModalVariant,
      setTrialModalVariant,
      paywallOpen,
      surface,
      dashView,
      sessionReplay,
      replaySession,
      reset,
      activeModal,
      openModal,
      closeModal,
      arrivalModal,
      setArrivalModal,
    ],
  );
  return (
    <VariantsContext.Provider value={ctx}>{children}</VariantsContext.Provider>
  );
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
function pickUserChoices(
  saved: Record<string, Record<string, unknown>>,
): UserChoices {
  const out: Record<string, Record<string, string>> = {};
  for (const [key, values] of Object.entries(saved)) {
    for (const c of CHOICES) {
      const v = values?.[c.id];
      if (c.options.some((o) => o.value === v))
        (out[key] ??= {})[c.id] = v as string;
    }
  }
  return out as UserChoices;
}

export function useVariants() {
  const ctx = useContext(VariantsContext);
  if (!ctx)
    throw new Error("useVariants must be used inside <VariantsProvider>");
  return ctx;
}

export function useVariant(id: VariantId) {
  return useVariants().values[id];
}

export function useChoice<C extends ChoiceId>(id: C): ChoiceState[C] {
  return useVariants().choices[id];
}
