import type { Billing, DashboardUser, PaidPlan } from "@/lib/variants";

// Black Friday offers for existing paid users, from the "Plan Discounts (Existing Users)"
// tab of the discount sheet. Red (unused) rows are left out: Standard yearly doesn't get the
// quarterly upgrades, and Agency quarterly isn't offered a downgrade to Advanced.

export type OfferId = "advanced-quarterly" | "advanced-yearly" | "agency-quarterly" | "agency-yearly";

export type Offer = {
  id: OfferId;
  plan: PaidPlan;
  period: "quarterly" | "yearly";
  /** e.g. "40%" */
  discount: string;
  perMonth: number;
  /** Regular (catalogue) price per month on this plan. */
  regular: number;
  /** Charged when they switch. */
  upfront: string;
  billed: string;
  /** Saving vs the catalogue price over the billing period. */
  save: string;
};

export const OFFERS: Record<OfferId, Offer> = {
  "advanced-quarterly": {
    id: "advanced-quarterly",
    plan: "advanced",
    period: "quarterly",
    discount: "30%",
    perMonth: 48.3,
    regular: 69,
    upfront: "$144.90",
    billed: "$144.90 billed quarterly",
    save: "$62",
  },
  "advanced-yearly": {
    id: "advanced-yearly",
    plan: "advanced",
    period: "yearly",
    discount: "40%",
    perMonth: 41.4,
    regular: 69,
    upfront: "$496.80",
    billed: "$496.80 billed yearly",
    save: "$331",
  },
  "agency-quarterly": {
    id: "agency-quarterly",
    plan: "agency",
    period: "quarterly",
    discount: "35%",
    perMonth: 90.35,
    regular: 139,
    upfront: "$271.05",
    billed: "$271.05 billed quarterly",
    save: "$145",
  },
  "agency-yearly": {
    id: "agency-yearly",
    plan: "agency",
    period: "yearly",
    discount: "50%",
    perMonth: 69.5,
    regular: 139,
    upfront: "$834",
    billed: "$834 billed yearly",
    save: "$834",
  },
};

/** Which offers each paid segment gets, in the order they're listed. */
const OFFERS_BY_SEGMENT: Record<`${PaidPlan}-${Billing}`, OfferId[]> = {
  "standard-monthly": ["advanced-yearly", "agency-yearly", "advanced-quarterly", "agency-quarterly"],
  "standard-quarterly": ["advanced-yearly", "agency-yearly"],
  "standard-yearly": ["advanced-yearly", "agency-yearly"],
  "advanced-monthly": ["advanced-yearly", "agency-yearly", "advanced-quarterly", "agency-quarterly"],
  "advanced-quarterly": ["advanced-yearly", "agency-yearly"],
  "advanced-yearly": ["agency-yearly"],
  "agency-monthly": ["agency-yearly", "agency-quarterly"],
  "agency-quarterly": ["agency-yearly"],
  // Already on the top plan at the best price: no Black Friday upgrade.
  "agency-yearly": [],
};

export function offersFor(plan: PaidPlan, billing: Billing): Offer[] {
  return OFFERS_BY_SEGMENT[`${plan}-${billing}`].map((id) => OFFERS[id]);
}

/* ------------------------------------------------------------------ */
/* Plans                                                               */
/* ------------------------------------------------------------------ */

export const PLAN_NAMES: Record<PaidPlan, string> = {
  standard: "Standard",
  advanced: "Advanced",
  agency: "Agency Unlimited",
};

/** Short name for tight spots (column headers, chips). */
export const PLAN_SHORT: Record<PaidPlan, string> = { standard: "Standard", advanced: "Advanced", agency: "Agency" };

export type PlanSpec = {
  accounts: number;
  workspaces: string;
  users: string;
  credits: string;
  inbox: boolean;
  approvals: boolean;
  competitor: boolean;
  easyConnect: boolean;
  support: string;
};

// Allowances from the pricing cards.
export const PLAN_SPECS: Record<PaidPlan, PlanSpec> = {
  standard: {
    accounts: 5,
    workspaces: "1",
    users: "1",
    credits: "25,225",
    inbox: false,
    approvals: false,
    competitor: false,
    easyConnect: false,
    support: "Standard",
  },
  advanced: {
    accounts: 10,
    workspaces: "2",
    users: "2",
    credits: "53,550",
    inbox: true,
    approvals: true,
    competitor: true,
    easyConnect: false,
    support: "Standard",
  },
  agency: {
    accounts: 25,
    workspaces: "Unlimited",
    users: "Unlimited",
    credits: "138,875",
    inbox: true,
    approvals: true,
    competitor: true,
    easyConnect: true,
    support: "Priority + live training",
  },
};

/** What they pay per month today (from the sheet's "Current Price"). */
// TODO: quarterly prices aren't in the sheet; these use the catalogue monthly rate.
export const CURRENT_PER_MONTH: Record<`${PaidPlan}-${Billing}`, number> = {
  "standard-monthly": 29,
  "standard-quarterly": 29,
  "standard-yearly": 19,
  "advanced-monthly": 69,
  "advanced-quarterly": 69,
  "advanced-yearly": 49,
  "agency-monthly": 139,
  "agency-quarterly": 139,
  "agency-yearly": 69.5,
};

export const fmtPrice = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

/**
 * Copy for one segment. Every surface uses the same UI and reads its words from here.
 * `featured` is the offer the copy pitches (preselected in the upgrade modal).
 */
export type SegmentCopy = {
  featured: OfferId;
  /** Small pill above headlines. */
  badge: string;
  /** Headline, then the pink line under it. */
  title: string;
  accent: string;
  /** One or two sentences under the headline. */
  body: string;
  /** Persistent top banner, one line. */
  bar: string;
  /** Returning-session snackbar. */
  snackTitle: string;
  snackBody: string;
  cta: string;
  /** Billing & plan page banner. */
  billingTitle: string;
  billingBody: string;
};

const SEGMENT_COPY: Partial<Record<`${PaidPlan}-${Billing}`, SegmentCopy>> = {
  "standard-monthly": {
    featured: "advanced-yearly",
    badge: "Black Friday · for Standard members",
    title: "You’ve outgrown one brand.",
    accent: "Get Advanced at 40% off",
    body: "Double your accounts, add a teammate and answer every comment from one inbox, for $12.40 more than you pay today.",
    bar: "Black Friday for Standard members: Advanced is 40% off, just $12.40 more than you pay now.",
    snackTitle: "Advanced is 40% off for you",
    snackBody: "10 accounts, a teammate and a social inbox for $41.40/mo.",
    cta: "Upgrade & save $331",
    billingTitle: "Upgrade to Advanced for $12.40 more a month",
    billingBody: "Black Friday only: 40% off Advanced, billed yearly. Your posts, accounts and settings move over as they are.",
  },
  "standard-quarterly": {
    featured: "advanced-yearly",
    badge: "Black Friday · for Standard members",
    title: "Your next step, at 40% off.",
    accent: "Get Advanced for $41.40/mo",
    body: "10 social accounts, 2 workspaces, a social inbox and approvals. Lock in the Black Friday price for a full year.",
    bar: "Black Friday for Standard members: Advanced at 40% off, locked in for a year.",
    snackTitle: "Advanced is 40% off for you",
    snackBody: "Twice the accounts, plus inbox and approvals. Locked in for a year.",
    cta: "Upgrade & save $331",
    billingTitle: "Move up to Advanced at 40% off",
    billingBody: "Switch from quarterly Standard to yearly Advanced and lock in $41.40/mo. Everything you’ve set up moves with you.",
  },
  "standard-yearly": {
    featured: "advanced-yearly",
    badge: "Black Friday · for Standard members",
    title: "Your year on Standard, upgraded.",
    accent: "Advanced at 40% off",
    body: "Get double the accounts, a second workspace and a teammate, plus inbox and approvals, at the lowest price Advanced will see this year.",
    bar: "Black Friday for Standard members: Advanced at 40% off. Lowest price of the year.",
    snackTitle: "Upgrade to Advanced at 40% off",
    snackBody: "Double the accounts, plus inbox and approvals, for $41.40/mo.",
    cta: "Upgrade & save $331",
    billingTitle: "Upgrade your year to Advanced, 40% off",
    billingBody: "Double the accounts, plus inbox and approvals, at the Black Friday price. Everything you’ve set up moves with you.",
  },
  "advanced-monthly": {
    featured: "advanced-yearly",
    badge: "Black Friday · for Advanced members",
    title: "Keep Advanced. Pay 40% less.",
    accent: "$41.40/mo instead of $69",
    body: "Switch to yearly and keep $331 this year. Same plan, same workspaces, nothing to set up again.",
    bar: "Black Friday: switch Advanced to yearly and pay $41.40/mo instead of $69.",
    snackTitle: "You’re paying $27.60/mo too much",
    snackBody: "Switch Advanced to yearly at 40% off and keep $331.",
    cta: "Switch & save $331",
    billingTitle: "Pay $41.40/mo instead of $69",
    billingBody: "Switch your Advanced plan to yearly at 40% off. Same plan, same features, $331 back this year.",
  },
  "advanced-quarterly": {
    featured: "advanced-yearly",
    badge: "Black Friday · for Advanced members",
    title: "Your Advanced plan, 40% cheaper.",
    accent: "Lock in $41.40/mo for a year",
    body: "Go yearly at the Black Friday price. Same plan and features, no price change for 12 months.",
    bar: "Black Friday: lock Advanced in at $41.40/mo for a year (40% off).",
    snackTitle: "Lock Advanced in at 40% off",
    snackBody: "Go yearly at $41.40/mo before Black Friday ends.",
    cta: "Switch & save $331",
    billingTitle: "Lock in Advanced at 40% off",
    billingBody: "Switch from quarterly to yearly and pay $41.40/mo for the next 12 months. Nothing else changes.",
  },
  "advanced-yearly": {
    featured: "agency-yearly",
    badge: "Black Friday · for Advanced members",
    title: "No more workspace limits.",
    accent: "Agency Unlimited at 50% off",
    body: "Unlimited workspaces and users, 25 accounts and priority support for $20.50 more a month than you pay today.",
    bar: "Black Friday for Advanced members: Agency Unlimited at half price, $20.50 more a month.",
    snackTitle: "Go unlimited for $20.50 more",
    snackBody: "Agency Unlimited is 50% off: every client, every teammate.",
    cta: "Upgrade & save $834",
    billingTitle: "Go unlimited for $20.50 more a month",
    billingBody: "Agency Unlimited is 50% off for Black Friday: unlimited workspaces and users. Everything you’ve set up moves with you.",
  },
  "agency-monthly": {
    featured: "agency-yearly",
    badge: "Black Friday · for Agency members",
    title: "Keep Agency. Pay half.",
    accent: "$69.50/mo instead of $139",
    body: "Switch to yearly and keep $834 this year. Every client, workspace and teammate stays exactly where they are.",
    bar: "Black Friday: switch Agency Unlimited to yearly and pay half, $69.50/mo.",
    snackTitle: "Half price on your plan",
    snackBody: "Switch Agency Unlimited to yearly and keep $834.",
    cta: "Switch & save $834",
    billingTitle: "Pay half for the same plan",
    billingBody: "Switch Agency Unlimited to yearly at 50% off: $69.50/mo instead of $139. Your clients won’t notice a thing.",
  },
  "agency-quarterly": {
    featured: "agency-yearly",
    badge: "Black Friday · for Agency members",
    title: "Half price, for a whole year.",
    accent: "Agency Unlimited at $69.50/mo",
    body: "Go yearly at 50% off and lock the price in for 12 months. Same plan, same clients, nothing to move.",
    bar: "Black Friday: lock Agency Unlimited in at 50% off for a full year.",
    snackTitle: "Lock in 50% off for a year",
    snackBody: "Go yearly on Agency Unlimited at $69.50/mo.",
    cta: "Switch & save $834",
    billingTitle: "Lock in 50% off for 12 months",
    billingBody: "Switch from quarterly to yearly at the Black Friday price. $69.50/mo, locked in.",
  },
};

export function segmentCopy(plan: PaidPlan, billing: Billing): SegmentCopy | undefined {
  return SEGMENT_COPY[`${plan}-${billing}`];
}

/** Coupon banner on the paywall: churned users get a win-back; active users the plain deal. */
export type PaywallCopy = { badge: string; title: [string, string]; offer: [string, string, string]; note: string };

export function paywallCopy(user: DashboardUser): PaywallCopy | undefined {
  if (user.plan === "trial-standard" || user.plan === "trial-advanced" || user.plan === "trial-agency" || user.plan === "trial-expired") return;
  const name = PLAN_NAMES[user.plan];
  if (user.status === "churned") {
    return {
      badge: `Your ${name} plan was cancelled`,
      title: ["We kept everything.", "Come back for less."],
      offer: ["Restart at up to ", "50%", " off."],
      note: "Your posts, accounts and analytics history are still here. Pick a plan and carry on where you left off.",
    };
  }
  const copy = segmentCopy(user.plan, user.billing);
  if (!copy) return;
  return {
    badge: copy.badge,
    title: [copy.title, ""],
    offer: ["", OFFERS[copy.featured].discount, ` off ${PLAN_SHORT[OFFERS[copy.featured].plan]}.`],
    note: "Pick your plan below. Your posts, accounts and settings carry over as they are.",
  };
}

/* ------------------------------------------------------------------ */
/* Feature gates & usage limits                                        */
/* ------------------------------------------------------------------ */

export type GateId = "inbox" | "approvals" | "competitor" | "workspaces" | "users" | "easyConnect";

export const GATES: Record<GateId, { label: string; title: string; description: string; needs: (p: PaidPlan) => PaidPlan | null }> = {
  inbox: {
    label: "Social inbox",
    title: "Social inbox",
    description: "Every comment, DM and mention from every account in one place, so nothing gets missed.",
    needs: (p) => (PLAN_SPECS[p].inbox ? null : "advanced"),
  },
  approvals: {
    label: "Approval workflows",
    title: "Approval workflows",
    description: "Send posts to clients or teammates for a one-click approve before they go live.",
    needs: (p) => (PLAN_SPECS[p].approvals ? null : "advanced"),
  },
  competitor: {
    label: "Competitor analytics",
    title: "Competitor analytics",
    description: "See what’s working for competitors and benchmark your growth against theirs.",
    needs: (p) => (PLAN_SPECS[p].competitor ? null : "advanced"),
  },
  workspaces: {
    label: "Add a workspace",
    title: "More workspaces",
    description: "Give every brand or client its own workspace, with its own accounts, calendar and team.",
    needs: (p) => (p === "standard" ? "advanced" : p === "advanced" ? "agency" : null),
  },
  users: {
    label: "Invite a teammate",
    title: "More team members",
    description: "Bring your team in to plan, write and publish together, with roles and permissions.",
    needs: (p) => (p === "standard" ? "advanced" : p === "advanced" ? "agency" : null),
  },
  easyConnect: {
    label: "EasyConnect",
    title: "EasyConnect",
    description: "Send clients a link and they connect their own social accounts. No password sharing.",
    needs: (p) => (PLAN_SPECS[p].easyConnect ? null : "agency"),
  },
};

export function gatesFor(plan: PaidPlan): GateId[] {
  return (Object.keys(GATES) as GateId[]).filter((g) => GATES[g].needs(plan));
}

export type LimitId = "accounts" | "credits";

export const LIMITS: Record<LimitId, { label: string }> = {
  accounts: { label: "Social accounts" },
  credits: { label: "AI credits" },
};

/** Usage limits only push to a bigger plan, so Agency (already the biggest) has none. */
export function limitTarget(plan: PaidPlan): PaidPlan | null {
  return plan === "standard" ? "advanced" : plan === "advanced" ? "agency" : null;
}

/** Best offer for a target plan among the segment's offers (yearly first). */
export function offerForPlan(user: { plan: PaidPlan; billing: Billing }, target: PaidPlan): Offer | undefined {
  return offersFor(user.plan, user.billing).find((o) => o.plan === target);
}
