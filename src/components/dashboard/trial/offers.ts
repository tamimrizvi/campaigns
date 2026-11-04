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

export type KeepRow = { label: string; withPlan: string | true; afterTrial: string | false };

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
      yearly: { label: "Yearly", perMonth: 19, billed: "$228 billed yearly", dueToday: "$228", save: "Save $120", badge: "-34%" },
      quarterly: { label: "Quarterly", perMonth: 22, billed: "$66 billed quarterly", dueToday: "$66", save: "Save $21", badge: "-25%" },
      monthly: { label: "Monthly", perMonth: 29, billed: "$29 billed monthly", dueToday: "$29" },
    },
    keep: [
      { label: "Schedule & publish to 12 networks", withPlan: true, afterTrial: false },
      { label: "AI Studio for posts, captions & images", withPlan: true, afterTrial: false },
      { label: "Analytics & reports", withPlan: true, afterTrial: false },
      { label: "Your posts, drafts & connected accounts", withPlan: "Ready to use", afterTrial: "Saved, but locked" },
      { label: "Price", withPlan: "$19/mo", afterTrial: "$29/mo" },
    ],
    reasons: [
      "$19/mo instead of $29, billed yearly: you save $120",
      "Everything from your trial carries over",
      "When the timer hits zero, Standard goes back to $29/mo",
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
      yearly: { label: "Yearly", perMonth: 69, billed: "$834 billed yearly", dueToday: "$834", save: "Save $834", badge: "-50%" },
      quarterly: { label: "Quarterly", perMonth: 90, billed: "$271.05 billed quarterly", dueToday: "$271.05", save: "Save $145", badge: "-35%" },
      monthly: { label: "Monthly", perMonth: 139, billed: "$139 billed monthly", dueToday: "$139" },
    },
    keep: [
      { label: "Unlimited workspaces & users", withPlan: true, afterTrial: false },
      { label: "Client approvals & shared inbox", withPlan: true, afterTrial: false },
      { label: "AI Studio for posts, captions & images", withPlan: true, afterTrial: false },
      { label: "Your clients, posts & drafts", withPlan: "Ready to use", afterTrial: "Saved, but locked" },
      { label: "Price", withPlan: "$69/mo", afterTrial: "$139/mo" },
    ],
    reasons: [
      "$69/mo instead of $139, billed yearly: you save $834",
      "Every client you set up in your trial carries over",
      "When the timer hits zero, Agency Unlimited goes back to $139/mo",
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
