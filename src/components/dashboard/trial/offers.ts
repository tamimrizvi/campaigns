import type { UserPlan } from "@/lib/variants";

export type Period = "yearly" | "quarterly" | "monthly";

export type PeriodOffer = {
  label: string;
  /** Price per month on this billing period. */
  perMonth: number;
  billed: string;
  /** Amount charged when they upgrade. */
  dueToday: string;
  save?: string;
  badge?: string;
};

export type KeepRow = {
  label: string;
  withPlan: string | true;
  afterTrial: string | false;
};

export type ValuePropIcon =
  | "networks"
  | "ai"
  | "brand"
  | "evergreen"
  | "analytics"
  | "clients"
  | "approvals"
  | "carry";

/** A headline benefit for the Picker + compare list: what the plan gives them vs once the trial ends. */
export type ValueProp = {
  icon: ValuePropIcon;
  title: string;
  description: string;
  /** What's left once the trial ends: nothing, or still there but locked. */
  afterTrial: "none" | "locked";
};

export type TrialOffer = {
  plan: string;
  trialBadge: string;
  /** Regular monthly price, struck through next to the deal price. */
  regular: number;
  /** Headline discount, e.g. "34%". */
  discount: string;
  periods: Record<Period, PeriodOffer>;
  /** "With <plan>" vs "When your trial ends" rows for the Keep vs lose modal. */
  keep: KeepRow[];
  /** Short reasons to buy now, used by several modals. */
  reasons: string[];
  /** Biggest value props, as rows with icons (Picker + compare). */
  valueProps: ValueProp[];
  testimonial: { quote: string; name: string; role: string; avatar: string };
};

// Same prices as the pricing cards (Standard quarterly is still a placeholder there too).
export const TRIAL_OFFERS: Partial<Record<UserPlan, TrialOffer>> = {
  "trial-standard": {
    plan: "Standard",
    trialBadge: "Your Standard trial",
    regular: 29,
    discount: "34%",
    periods: {
      yearly: {
        label: "Yearly",
        perMonth: 19,
        billed: "$228 for your first year",
        dueToday: "$228",
        save: "Save $120",
        badge: "-34%",
      },
      quarterly: {
        label: "Quarterly",
        perMonth: 22,
        billed: "$66 for your first quarter",
        dueToday: "$66",
        save: "Save $21",
        badge: "-25%",
      },
      monthly: {
        label: "Monthly",
        perMonth: 29,
        billed: "$29 billed monthly",
        dueToday: "$29",
      },
    },
    keep: [
      {
        label: "Schedule & publish to 12 networks",
        withPlan: true,
        afterTrial: false,
      },
      {
        label: "AI Studio for posts, captions & images",
        withPlan: true,
        afterTrial: false,
      },
      { label: "Analytics & reports", withPlan: true, afterTrial: false },
      {
        label: "Your posts, drafts & connected accounts",
        withPlan: "Ready to use",
        afterTrial: "Saved, but locked",
      },
      { label: "Price", withPlan: "$19/mo", afterTrial: "$29/mo" },
    ],
    reasons: [
      "$19/mo instead of $29, billed yearly: you save $120 your first year",
      "Everything from your trial carries over",
      "When the timer hits zero, Standard goes back to $29/mo",
    ],
    valueProps: [
      {
        icon: "networks",
        title: "Publish to 12 social networks",
        description:
          "Plan everything in one calendar and publish customized posts everywhere",
        afterTrial: "none",
      },
      {
        icon: "ai",
        title: "A month of posts in minutes",
        description:
          "Turn one idea into ready-to-post content with OpenAI, Claude and Gemini models",
        afterTrial: "none",
      },
      {
        icon: "brand",
        title: "AI that knows your brand",
        description:
          "Brand voice and knowledge, so every draft already sounds like you",
        afterTrial: "none",
      },
      {
        icon: "analytics",
        title: "Analytics you don’t need to decode",
        description: "Reports that practically write themselves",
        afterTrial: "none",
      },
      {
        icon: "carry",
        title: "Everything from your trial",
        description: "Posts, drafts and connected accounts carry straight over",
        afterTrial: "locked",
      },
    ],
    testimonial: {
      quote:
        "ContentStudio is better than the big boys. I love the way all of the social/content marketing modules are tightly integrated.",
      name: "Dennis Lewis",
      role: "Advisor at Image protect",
      avatar: "/assets/testimonials/dennis-lewis.png",
    },
  },
  "trial-agency": {
    plan: "Agency Unlimited",
    trialBadge: "Your Agency trial",
    regular: 139,
    discount: "50%",
    periods: {
      yearly: {
        label: "Yearly",
        perMonth: 70,
        billed: "$834 for your first year",
        dueToday: "$834",
        save: "Save $834",
        badge: "-50%",
      },
      quarterly: {
        label: "Quarterly",
        perMonth: 91,
        billed: "$271.05 for your first quarter",
        dueToday: "$271.05",
        save: "Save $145",
        badge: "-35%",
      },
      monthly: {
        label: "Monthly",
        perMonth: 139,
        billed: "$139 billed monthly",
        dueToday: "$139",
      },
    },
    keep: [
      {
        label: "Unlimited workspaces & users",
        withPlan: true,
        afterTrial: false,
      },
      {
        label: "Client approvals & shared inbox",
        withPlan: true,
        afterTrial: false,
      },
      {
        label: "AI Studio for posts, captions & images",
        withPlan: true,
        afterTrial: false,
      },
      {
        label: "Your clients, posts & drafts",
        withPlan: "Ready to use",
        afterTrial: "Saved, but locked",
      },
      { label: "Price", withPlan: "$70/mo", afterTrial: "$139/mo" },
    ],
    reasons: [
      "$70/mo instead of $139, billed yearly: you save $834 your first year",
      "Every client you set up in your trial carries over",
      "When the timer hits zero, Agency Unlimited goes back to $139/mo",
    ],
    valueProps: [
      {
        icon: "networks",
        title: "Publish to 12 social networks",
        description:
          "Plan everything in one calendar and publish customized posts everywhere",
        afterTrial: "none",
      },
      {
        icon: "ai",
        title: "A month of posts in minutes",
        description:
          "Turn one idea into ready-to-post content with OpenAI, Claude and Gemini models",
        afterTrial: "none",
      },
      {
        icon: "brand",
        title: "AI that knows your brand",
        description:
          "Brand voice and knowledge, so every draft already sounds like you",
        afterTrial: "none",
      },
      {
        icon: "evergreen",
        title: "Your best posts repost themselves",
        description: "Evergreen campaigns keep every client’s feed busy",
        afterTrial: "none",
      },
      {
        icon: "clients",
        title: "Unlimited workspaces & users",
        description: "One home for every client, with your whole team on board",
        afterTrial: "none",
      },
      {
        icon: "approvals",
        title: "Client approvals & shared inbox",
        description: "Clients approve in one click; replies live in one inbox",
        afterTrial: "none",
      },
      {
        icon: "carry",
        title: "Everything from your trial",
        description: "Clients, posts, drafts and accounts carry straight over",
        afterTrial: "locked",
      },
    ],
    testimonial: {
      quote:
        "Before ContentStudio, getting client approvals was a hassle with spreadsheets and missed replies. Now, clients get instant notifications and can easily view and approve posts without us chasing them.",
      name: "Angela R.",
      role: "Agency Owner",
      avatar: "/assets/testimonials/angela-r.png",
    },
  },
};

/* ------------------------------------------------------------------ */
/* All-plans comparison (shown to Advanced trial users)                */
/* ------------------------------------------------------------------ */

export type PlanColumn = {
  id: "standard" | "advanced" | "agency";
  name: string;
  tagline: string;
  regular: number;
  periods: Record<
    Period,
    { perMonth: number; billed: string; save?: string; discount?: string }
  >;
  features: string[];
};

// Prices and allowances match the pricing cards on the landing page.
export const ALL_PLANS: PlanColumn[] = [
  {
    id: "standard",
    name: "Standard",
    tagline: "For solo creators managing one brand",
    regular: 29,
    periods: {
      yearly: {
        perMonth: 19,
        billed: "$228 for your first year",
        save: "Save $120",
        discount: "34%",
      },
      quarterly: {
        perMonth: 22,
        billed: "$66 for your first quarter",
        save: "Save $21",
        discount: "25%",
      },
      monthly: { perMonth: 29, billed: "$29 billed monthly" },
    },
    features: [
      "5 social accounts",
      "1 workspace & 1 user",
      "Unlimited posting",
      "25,225 AI credits / month",
      "Planner & analytics",
    ],
  },
  {
    id: "advanced",
    name: "Advanced",
    tagline: "For growing teams and small agencies",
    regular: 69,
    periods: {
      yearly: {
        perMonth: 42,
        billed: "$496.80 for your first year",
        save: "Save $331",
        discount: "40%",
      },
      quarterly: {
        perMonth: 49,
        billed: "$144.90 for your first quarter",
        save: "Save $62",
        discount: "30%",
      },
      monthly: { perMonth: 69, billed: "$69 billed monthly" },
    },
    features: [
      "10 social accounts",
      "2 workspaces & 2 users",
      "Social inbox",
      "Approval workflows",
      "53,550 AI credits / month",
    ],
  },
  {
    id: "agency",
    name: "Agency Unlimited",
    tagline: "For agencies running social for clients",
    regular: 139,
    periods: {
      yearly: {
        perMonth: 70,
        billed: "$834 for your first year",
        save: "Save $834",
        discount: "50%",
      },
      quarterly: {
        perMonth: 91,
        billed: "$271.05 for your first quarter",
        save: "Save $145",
        discount: "35%",
      },
      monthly: { perMonth: 139, billed: "$139 billed monthly" },
    },
    features: [
      "25 social accounts",
      "Unlimited workspaces & users",
      "Everything in Advanced",
      "138,875 AI credits / month",
      "Priority support & live training",
    ],
  },
];

/** Biggest discount on each billing period, for the toggle badges. */
export const PERIOD_BADGES: Partial<Record<Period, string>> = {
  yearly: "up to -50%",
  quarterly: "up to -35%",
};
