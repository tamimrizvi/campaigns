import {
  isPaid,
  type Billing,
  type DashboardUser,
  type PaidPlan,
} from "@/lib/variants";

// Black Friday offers for existing paid users, from the "Plan Discounts (Existing Users)"
// tab of the discount sheet. Red (unused) rows are left out: Standard yearly doesn't get the
// quarterly upgrades, and Agency quarterly isn't offered a downgrade to Advanced.

export type OfferId =
  | "standard-quarterly"
  | "standard-yearly"
  | "advanced-quarterly"
  | "advanced-yearly"
  | "agency-quarterly"
  | "agency-yearly";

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
  // Standard's own Black Friday prices: only offered to Standard members keeping their plan.
  "standard-quarterly": {
    id: "standard-quarterly",
    plan: "standard",
    period: "quarterly",
    discount: "25%",
    perMonth: 22,
    regular: 29,
    upfront: "$66",
    billed: "$66 for your first quarter",
    save: "$21",
  },
  "standard-yearly": {
    id: "standard-yearly",
    plan: "standard",
    period: "yearly",
    discount: "34%",
    perMonth: 19,
    regular: 29,
    upfront: "$228",
    billed: "$228 for your first year",
    save: "$120",
  },
  "advanced-quarterly": {
    id: "advanced-quarterly",
    plan: "advanced",
    period: "quarterly",
    discount: "30%",
    perMonth: 48.3,
    regular: 69,
    upfront: "$144.90",
    billed: "$144.90 for your first quarter",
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
    billed: "$496.80 for your first year",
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
    billed: "$271.05 for your first quarter",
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
    billed: "$834 for your first year",
    save: "$834",
  },
};

/** Which offers each paid segment gets, in the order they're listed. */
const OFFERS_BY_SEGMENT: Record<`${PaidPlan}-${Billing}`, OfferId[]> = {
  "standard-monthly": [
    "advanced-yearly",
    "agency-yearly",
    "advanced-quarterly",
    "agency-quarterly",
  ],
  "standard-quarterly": ["advanced-yearly", "agency-yearly"],
  "standard-yearly": ["advanced-yearly", "agency-yearly"],
  // Advanced members are pushed to Agency Unlimited only. Monthly's best case: Agency yearly
  // for about what they pay for Advanced today ($70 vs $69).
  "advanced-monthly": ["agency-yearly", "agency-quarterly"],
  "advanced-quarterly": ["agency-yearly"],
  "advanced-yearly": ["agency-yearly"],
  // Agency members are sold the yearly discount only.
  "agency-monthly": ["agency-yearly"],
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
export const PLAN_SHORT: Record<PaidPlan, string> = {
  standard: "Standard",
  advanced: "Advanced",
  agency: "Agency",
};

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

/** Monthly prices show in whole dollars, rounded up ($42 → $42). */
export const fmtPrice = (n: number) => `$${Math.ceil(n)}`;
/** Amounts actually charged keep their cents ($496.80). */
export const fmtAmount = (n: number) =>
  `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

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
  /** First-session Black Friday announcement. */
  intro: IntroCopy;
};

/**
 * First-session announcement (Figma 59539:5722): "Black Friday offer" badge, "Our best offer of
 * the year is live." then a second line where [bracketed] words turn pink, three bullets with
 * optional icon groups, the countdown and one button. Closing it brings in the top banner.
 */
export type IntroCopy = {
  line2: string;
  bullets: { text: string; icons?: "networks" | "ai" }[];
  cta: string;
};

/** Every trial plan gets the same announcement; its button opens the paywall. */
export const TRIAL_INTRO: IntroCopy = {
  line2: "Up to [50% off] every plan.",
  bullets: [
    {
      text: "Plan a month of posts in one sitting, across 11 networks",
      icons: "networks",
    },
    {
      text: "AI that writes in your brand’s voice, not a generic one",
      icons: "ai",
    },
    { text: "Your best posts repost themselves on a schedule" },
  ],
  cta: "Save up to 50%",
};

const SEGMENT_COPY: Partial<Record<`${PaidPlan}-${Billing}`, SegmentCopy>> = {
  "standard-monthly": {
    featured: "advanced-yearly",
    badge: "Cyber Monday · for Standard members",
    title: "You’ve outgrown one brand.",
    accent: "Get Advanced at 40% off",
    body: "Double your accounts, add a teammate and answer every comment from one inbox, for $13 a month more in your first year.",
    bar: "Cyber Monday for Standard members: Advanced is 40% off your first year, just $13 a month more.",
    snackTitle: "Advanced is 40% off for you",
    snackBody:
      "10 accounts, a teammate and a social inbox for $42/mo your first year.",
    cta: "Upgrade & save $331",
    billingTitle: "Advanced for $13 more a month, first year",
    billingBody:
      "Cyber Monday only: 40% off Advanced for your first year, billed yearly. Your posts, accounts and settings move over as they are.",
    intro: {
      line2: "Advanced at [40% off].",
      bullets: [
        {
          text: "10 social accounts, 2 workspaces and a teammate",
          icons: "networks",
        },
        { text: "Every comment and DM in one inbox" },
        { text: "Just $13/mo more for your first year" },
      ],
      cta: "Save 40% on Advanced",
    },
  },
  "standard-quarterly": {
    featured: "advanced-yearly",
    badge: "Cyber Monday · for Standard members",
    title: "Your next step, at 40% off.",
    accent: "Advanced for $42/mo, first year",
    body: "10 social accounts, 2 workspaces, a social inbox and approvals, at the Cyber Monday price for your whole first year.",
    bar: "Cyber Monday for Standard members: Advanced at 40% off your first year.",
    snackTitle: "Advanced is 40% off for you",
    snackBody:
      "Twice the accounts, plus inbox and approvals. 40% off your first year.",
    cta: "Upgrade & save $331",
    billingTitle: "Move up to Advanced at 40% off",
    billingBody:
      "Switch from quarterly Standard to yearly Advanced at $42/mo for your first year. Everything you’ve set up moves with you.",
    intro: {
      line2: "Advanced at [40% off].",
      bullets: [
        {
          text: "Twice the social accounts, plus a second workspace",
          icons: "networks",
        },
        { text: "A social inbox and approvals for your team" },
        { text: "$42/mo for your whole first year" },
      ],
      cta: "Save 40% on Advanced",
    },
  },
  "standard-yearly": {
    featured: "advanced-yearly",
    badge: "Cyber Monday · for Standard members",
    title: "Your year on Standard, upgraded.",
    accent: "Advanced at 40% off",
    body: "Get double the accounts, a second workspace and a teammate, plus inbox and approvals, at 40% off your first year.",
    bar: "Cyber Monday for Standard members: Advanced at 40% off. Lowest price of the year.",
    snackTitle: "Upgrade to Advanced at 40% off",
    snackBody:
      "Double the accounts, plus inbox and approvals, for $42/mo your first year.",
    cta: "Upgrade & save $331",
    billingTitle: "Upgrade your year to Advanced, 40% off",
    billingBody:
      "Double the accounts, plus inbox and approvals, at the Cyber Monday price. Everything you’ve set up moves with you.",
    intro: {
      line2: "Upgrade your year, [40% off].",
      bullets: [
        {
          text: "Double the social accounts and add a teammate",
          icons: "networks",
        },
        { text: "Inbox, approvals and competitor analytics" },
        { text: "40% off for your whole first year" },
      ],
      cta: "Save 40% on Advanced",
    },
  },
  "advanced-monthly": {
    featured: "agency-yearly",
    badge: "Cyber Monday · for Advanced members",
    title: "Go unlimited for what you pay now, first year.",
    accent: "$70/mo your first year",
    body: "Unlimited workspaces and teammates, 25 social accounts and priority support, for about what you pay for Advanced today.",
    bar: "Cyber Monday for Advanced members: Agency Unlimited for the price of Advanced, $70/mo your first year.",
    snackTitle: "Agency for the price of Advanced, first year",
    snackBody:
      "Unlimited workspaces and teammates for $70/mo your first year, billed yearly.",
    cta: "Upgrade & save $834",
    billingTitle:
      "Agency Unlimited for the price of Advanced in your first year",
    billingBody:
      "Cyber Monday only: Agency Unlimited at 50% off for your first year, $70/mo billed yearly. Everything you’ve set up moves with you.",
    intro: {
      line2: "Agency for [Advanced’s price].",
      bullets: [
        { text: "Unlimited workspaces and teammates: one home per client" },
        { text: "25 social accounts and priority support", icons: "networks" },
        { text: "$70/mo your first year, about what you pay today" },
      ],
      cta: "Go unlimited",
    },
  },
  "advanced-quarterly": {
    featured: "agency-yearly",
    badge: "Cyber Monday · for Advanced members",
    title: "No more workspace limits.",
    accent: "Agency Unlimited at 50% off",
    body: "Unlimited workspaces and users, 25 accounts and priority support, at half price for your first year.",
    bar: "Cyber Monday for Advanced members: Agency Unlimited at half price your first year, $70/mo.",
    snackTitle: "Go unlimited, half price your first year",
    snackBody: "Agency Unlimited is 50% off: every client, every teammate.",
    cta: "Upgrade & save $834",
    billingTitle: "Go unlimited at 50% off",
    billingBody:
      "Agency Unlimited is 50% off your first year, $70/mo billed yearly. Everything you’ve set up moves with you.",
    intro: {
      line2: "Go unlimited at [50% off].",
      bullets: [
        { text: "Unlimited workspaces and users: one home per client" },
        { text: "25 social accounts and priority support", icons: "networks" },
        { text: "$70/mo for your whole first year" },
      ],
      cta: "Save 50% on Agency",
    },
  },
  "advanced-yearly": {
    featured: "agency-yearly",
    badge: "Cyber Monday · for Advanced members",
    title: "No more workspace limits.",
    accent: "Agency Unlimited at 50% off",
    body: "Unlimited workspaces and users, 25 accounts and priority support for $21 more a month in your first year.",
    bar: "Cyber Monday for Advanced members: Agency Unlimited at half price your first year, $21 more a month.",
    snackTitle: "Go unlimited for $21 more",
    snackBody: "Agency Unlimited is 50% off: every client, every teammate.",
    cta: "Upgrade & save $834",
    billingTitle: "Go unlimited for $21 more a month, first year",
    billingBody:
      "Agency Unlimited is 50% off for Cyber Monday: unlimited workspaces and users. Everything you’ve set up moves with you.",
    intro: {
      line2: "Go unlimited at [50% off].",
      bullets: [
        { text: "Unlimited workspaces and users: one home per client" },
        { text: "25 social accounts and priority support", icons: "networks" },
        { text: "Just $21/mo more for your first year" },
      ],
      cta: "Save 50% on Agency",
    },
  },
  "agency-monthly": {
    featured: "agency-yearly",
    badge: "Cyber Monday · for Agency members",
    title: "Keep Agency. Pay half.",
    accent: "$70/mo your first year, not $139",
    body: "Switch to yearly and save $834 on your first year. Every client, workspace and teammate stays exactly where they are.",
    bar: "Cyber Monday: switch Agency Unlimited to yearly and pay half your first year, $70/mo.",
    snackTitle: "Half price for your first year",
    snackBody:
      "Switch Agency Unlimited to yearly and save $834 on your first year.",
    cta: "Switch & save $834",
    billingTitle: "Pay half for your first year",
    billingBody:
      "Switch Agency Unlimited to yearly at 50% off your first year: $70/mo instead of $139. Your clients won’t notice a thing.",
    intro: {
      line2: "Your first year at [half price].",
      bullets: [
        { text: "$70/mo instead of $139 for your first year" },
        { text: "Save $834 on your first year" },
        { text: "Every client, workspace and teammate stays put" },
      ],
      cta: "Save $834 on your first year",
    },
  },
  "agency-quarterly": {
    featured: "agency-yearly",
    badge: "Cyber Monday · for Agency members",
    title: "Half price, your first year.",
    accent: "Agency Unlimited at $70/mo",
    body: "Go yearly and pay half for your first 12 months. Same plan, same clients, nothing to move.",
    bar: "Cyber Monday: Agency Unlimited at 50% off your first year when you go yearly.",
    snackTitle: "50% off your first year",
    snackBody: "Go yearly on Agency Unlimited at $70/mo your first year.",
    cta: "Switch & save $834",
    billingTitle: "50% off your first 12 months",
    billingBody:
      "Switch from quarterly to yearly at the Cyber Monday price: $70/mo for your first year.",
    intro: {
      line2: "[50% off] your first year.",
      bullets: [
        { text: "$70/mo for your first 12 months" },
        { text: "Same plan, same clients, nothing to move" },
        { text: "The lowest price Agency Unlimited has ever had" },
      ],
      cta: "Lock in 50% off",
    },
  },
};

export function segmentCopy(
  plan: PaidPlan,
  billing: Billing,
  status?: string,
): SegmentCopy | undefined {
  // Cancel scheduled: keep their own plan for less, when Black Friday makes it cheaper than now.
  if (status === "cancel-scheduled") {
    const keep = keepCopy(plan, billing);
    if (keep) return keep;
  }
  return SEGMENT_COPY[`${plan}-${billing}`];
}

/* ------------------------------------------------------------------ */
/* Cancel scheduled: keep your plan                                     */
/* ------------------------------------------------------------------ */

// Their plan ends on Dec 12. Black Friday brings them back to it for less: their own plan billed
// yearly at the Black Friday price, when that's cheaper than what they pay now. If it isn't
// (Standard yearly), they get the active flow instead: the upgrade. Agency Unlimited yearly has
// nothing above it, so it always gets its own plan at the Black Friday price.
// Taking the offer cancels the old subscription and starts a new one straight away.

export const PLAN_ENDS = "Dec 12";
export const NEW_SUBSCRIPTION_LINE =
  "We’ll cancel your current subscription and start the new one today.";

/** Their own plan's yearly offer, if Black Friday makes it cheaper than what they pay now. */
export function keepOffer(plan: PaidPlan, billing: Billing): Offer | undefined {
  const o = OFFERS[`${plan}-yearly`];
  // Agency Unlimited yearly: the top plan, so their own plan at the discount is the way back.
  if (plan === "agency" && billing === "yearly") return o;
  return o.perMonth < CURRENT_PER_MONTH[`${plan}-${billing}`] ? o : undefined;
}

function keepCopy(plan: PaidPlan, billing: Billing): SegmentCopy | undefined {
  const o = keepOffer(plan, billing);
  if (!o) return;
  const name = PLAN_NAMES[plan];
  const short = PLAN_SHORT[plan];
  return {
    featured: o.id,
    badge: "Cyber Monday · before your plan ends",
    title: `Reactivate ${name}.`,
    accent: `${o.discount} off your first year`,
    body: `Your plan ends on ${PLAN_ENDS}. Reactivate ${short} at ${o.discount} off your first year, and everything you’ve set up stays. ${NEW_SUBSCRIPTION_LINE}`,
    bar: `Cyber Monday: reactivate ${short} at ${o.discount} off your first year, before it ends ${PLAN_ENDS}.`,
    snackTitle: `Reactivate ${short} for less`,
    snackBody: `${o.discount} off your first year, before your plan ends.`,
    cta: "Reactivate my current plan",
    billingTitle: `Reactivate ${name} at ${o.discount} off`,
    billingBody: `Your plan ends on ${PLAN_ENDS}. Reactivate it at the Cyber Monday price for your first year instead. ${NEW_SUBSCRIPTION_LINE}`,
    intro: {
      line2: `Reactivate ${short} at [${o.discount} off].`,
      bullets: [
        { text: "Your posts, accounts and settings stay right where they are" },
        {
          text: `${o.discount} off your first year, $${Math.ceil(o.perMonth)}/mo billed yearly`,
          icons: "networks",
        },
        {
          text: "Your old subscription is cancelled; the new one starts today",
        },
      ],
      cta: `Reactivate my plan at ${o.discount} off`,
    },
  };
}

/** Coupon banner on the paywall: churned users get a win-back; active users the plain deal. */
export type PaywallCopy = {
  badge: string;
  title: [string, string];
  offer: [string, string, string];
  note: string;
};

export function paywallCopy(user: DashboardUser): PaywallCopy | undefined {
  const trial = TRIAL_BASE[user.plan];
  if (trial)
    return {
      badge: `Cyber Monday · Your ${PLAN_SHORT[trial]} trial`,
      title: ["Keep everything from your trial.", ""],
      offer: ["Up to ", "50%", " off every plan."],
      note: "Your posts, accounts and settings carry over as they are. Your Cyber Monday price is locked in for your first term.",
    };
  if (user.plan === "trial-deleted")
    return {
      badge: "Your account is closed",
      title: ["Changed your mind?", "Come back for less."],
      offer: ["Start again at up to ", "50%", " off."],
      note: "Pick a plan to reopen your account. Your Cyber Monday price is locked in for your first term.",
    };
  if (!isPaid(user.plan)) return;
  const name = PLAN_NAMES[user.plan];
  if (user.status === "churned") {
    return {
      badge: `Your ${name} plan was cancelled`,
      title: ["We kept everything.", "Come back for less."],
      offer: ["Restart at up to ", "50%", " off."],
      note: "Your posts, accounts and analytics history are still here. Pick a plan and carry on where you left off.",
    };
  }
  if (user.status === "paused") {
    return {
      badge: `Your ${name} plan is paused`,
      title: ["Everything’s where you left it.", "Resume for less."],
      offer: ["Come back at up to ", "50%", " off."],
      note: "Pick a plan to switch publishing, automations and analytics back on. Your discount covers your first term.",
    };
  }
  const copy = segmentCopy(user.plan, user.billing);
  if (!copy) return;
  return {
    badge: copy.badge,
    title: [copy.title, ""],
    offer: [
      "",
      OFFERS[copy.featured].discount,
      ` off ${PLAN_SHORT[OFFERS[copy.featured].plan]}.`,
    ],
    note: "Pick your plan below. Your posts, accounts and settings carry over as they are.",
  };
}

/* ------------------------------------------------------------------ */
/* Feature gates & usage limits                                        */
/* ------------------------------------------------------------------ */

export type GateId =
  "inbox" | "approvals" | "competitor" | "workspaces" | "users" | "easyConnect";

export const GATES: Record<
  GateId,
  {
    label: string;
    title: string;
    description: string;
    needs: (p: PaidPlan) => PaidPlan | null;
  }
> = {
  inbox: {
    label: "Social inbox",
    title: "Social inbox",
    description:
      "Every comment, DM and mention from every account in one place, so nothing gets missed.",
    needs: (p) => (PLAN_SPECS[p].inbox ? null : "advanced"),
  },
  approvals: {
    label: "Approval workflows",
    title: "Approval workflows",
    description:
      "Send posts to clients or teammates for a one-click approve before they go live.",
    needs: (p) => (PLAN_SPECS[p].approvals ? null : "advanced"),
  },
  competitor: {
    label: "Competitor analytics",
    title: "Competitor analytics",
    description:
      "See what’s working for competitors and benchmark your growth against theirs.",
    needs: (p) => (PLAN_SPECS[p].competitor ? null : "advanced"),
  },
  workspaces: {
    label: "Add a workspace",
    title: "More workspaces",
    description:
      "Give every brand or client its own workspace, with its own accounts, calendar and team.",
    needs: (p) =>
      p === "standard" ? "advanced" : p === "advanced" ? "agency" : null,
  },
  users: {
    label: "Invite a teammate",
    title: "More team members",
    description:
      "Bring your team in to plan, write and publish together, with roles and permissions.",
    needs: (p) =>
      p === "standard" ? "advanced" : p === "advanced" ? "agency" : null,
  },
  easyConnect: {
    label: "EasyConnect",
    title: "EasyConnect",
    description:
      "Send clients a link and they connect their own social accounts. No password sharing.",
    needs: (p) => (PLAN_SPECS[p].easyConnect ? null : "agency"),
  },
};

export function gatesFor(plan: PaidPlan): GateId[] {
  return (Object.keys(GATES) as GateId[]).filter((g) => GATES[g].needs(plan));
}

export type LimitId = "accounts" | "credits" | "requests";

export const LIMITS: Record<LimitId, { label: string }> = {
  accounts: { label: "Social accounts" },
  credits: { label: "AI credits" },
  // API plan only.
  requests: { label: "API requests" },
};

/** Usage limits only push to a bigger plan, so Agency (already the biggest) has none. */
export function limitTarget(plan: PaidPlan): PaidPlan | null {
  return plan === "standard"
    ? "advanced"
    : plan === "advanced"
      ? "agency"
      : null;
}

/** Best offer for a target plan among the segment's offers (yearly first). */
export function offerForPlan(
  user: { plan: PaidPlan; billing: Billing },
  target: PaidPlan,
): Offer | undefined {
  return offersFor(user.plan, user.billing).find((o) => o.plan === target);
}

/* ------------------------------------------------------------------ */
/* Paywall: only what's above the plan they're on                      */
/* ------------------------------------------------------------------ */

const PLAN_RANK: Record<PaidPlan, number> = {
  standard: 0,
  advanced: 1,
  agency: 2,
};
const BILLING_RANK: Record<Billing, number> = {
  monthly: 0,
  quarterly: 1,
  yearly: 2,
};

/** A pricing card id ("agency-unlimited") as a paid plan. */
const cardPlan = (id: string): PaidPlan =>
  id.includes("agency")
    ? "agency"
    : id.includes("advanced")
      ? "advanced"
      : "standard";

/**
 * Whether the paywall offers this plan and period: a higher plan on the same or a longer billing
 * period, or their own plan on a longer one (Advanced monthly sees Advanced quarterly and yearly,
 * then Agency; Standard yearly sees yearly plans only). Paused members see their own plan, to
 * resume, and the ones above it. Trials and churned users have no plan to climb from, so they
 * see everything.
 */
export function isUpgradeFor(
  user: DashboardUser,
  cardId: string,
  period: Billing,
): boolean {
  if (!isPaid(user.plan) || user.status === "churned") return true;
  const step = PLAN_RANK[cardPlan(cardId)] - PLAN_RANK[user.plan];
  const longer = BILLING_RANK[period] - BILLING_RANK[user.billing];
  // Paused: their own plan to resume and the ones above it, on their billing period or a longer
  // one. Never a smaller plan or a shorter period.
  if (user.status === "paused") return step >= 0 && longer >= 0;
  return (step > 0 && longer >= 0) || (step === 0 && longer > 0);
}

/** The paywall opens on a paid member's own billing period (for paused ones, the one they'd resume
 * on); trials and churned users on yearly. */
export const paywallPeriod = (user: DashboardUser): Billing =>
  isPaid(user.plan) && user.status !== "churned" ? user.billing : "yearly";

/**
 * Past due (their last payment failed): their own plan restarted for less with a new card, when
 * Black Friday makes it cheaper than now (always, for Agency yearly); otherwise their segment's
 * upgrade.
 */
export function pastDueOffer(
  plan: PaidPlan,
  billing: Billing,
): { offer: Offer; restart: boolean } | undefined {
  const keep = keepOffer(plan, billing);
  if (keep) return { offer: keep, restart: true };
  const copy = segmentCopy(plan, billing);
  return copy ? { offer: OFFERS[copy.featured], restart: false } : undefined;
}

/** First-session announcement on the past-due screen: the failed payment, then the way back. */
export function pastDueIntro(
  plan: PaidPlan,
  billing: Billing,
): IntroCopy | undefined {
  const deal = pastDueOffer(plan, billing);
  if (!deal) return;
  const { offer: o, restart } = deal;
  const short = PLAN_SHORT[o.plan];
  return {
    line2: restart
      ? `Restart ${short} at [${o.discount} off].`
      : `Come back on ${short} at [${o.discount} off].`,
    bullets: [
      { text: "Your locked workspaces open again as soon as you pay" },
      {
        text: `${o.discount} off your first ${o.period === "yearly" ? "year" : "quarter"}, $${Math.ceil(o.perMonth)}/mo billed ${o.period}`,
      },
      {
        text: "Your posts, accounts and settings are still here",
        icons: "networks",
      },
    ],
    cta: `${restart ? "Restart" : "Upgrade"} at ${o.discount} off`,
  };
}

/** The same announcement for members without billing access: no plan, no price, no button. */
export const PAST_DUE_MEMBER_INTRO: IntroCopy = {
  line2: "Your admin can restart it [for less].",
  bullets: [
    { text: "Your locked workspaces open again once it’s paid" },
    { text: "It costs less than usual this Cyber Monday" },
    {
      text: "Your posts, accounts and settings are still here",
      icons: "networks",
    },
  ],
  cta: "Ask your admin",
};

/** The plan the paywall tags as theirs, with its own button: a paused member's plan ("Resume my
 * plan"). Trials get no such option: every plan is offered the same way. */
/** `period`: the only billing period it's their plan on (resuming is as it was; on any other
 * period the same plan is an upgrade like the rest). */
export type YourPlanCard = {
  plan: PaidPlan;
  tag: string;
  cta: string;
  period: Billing;
};

const TRIAL_BASE: Partial<Record<string, PaidPlan>> = {
  "trial-standard": "standard",
  "trial-advanced": "advanced",
  "trial-agency": "agency",
};

/** The plan an active trial is trying (undefined for everyone else). */
export const trialPlan = (plan: string): PaidPlan | undefined =>
  TRIAL_BASE[plan];

export function yourPlanCard(user: DashboardUser): YourPlanCard | undefined {
  if (isPaid(user.plan) && user.status === "paused")
    return {
      plan: user.plan,
      tag: "Your plan",
      cta: "Resume my plan",
      period: user.billing,
    };
}

/** Active Agency Unlimited yearly: nothing above it, so no paywall and no upgrade nudges. Once
 * it's cancelling, paused or past due, they're nudged back to their own plan at the discount. */
export const isTopPlan = (user: DashboardUser) =>
  user.plan === "agency" &&
  user.billing === "yearly" &&
  user.status === "active";

/* ------------------------------------------------------------------ */
/* Feature add-ons that need a bigger plan first                        */
/* ------------------------------------------------------------------ */

export type FeatureAddOnId = "listening" | "whiteLabel" | "sso";

export type FeatureAddOn = {
  name: string;
  /** The smallest plan that can take it. */
  minPlan: "advanced" | "agency";
  /** Price per month. TODO: placeholder prices, replace with the real add-on prices. */
  monthly: number;
  /** Outcome headline (Preview design). */
  pitch: string;
  description: string;
  bullets: [string, string, string];
};

export const FEATURE_ADDONS: Record<FeatureAddOnId, FeatureAddOn> = {
  listening: {
    name: "Social listening",
    minPlan: "advanced",
    monthly: 29,
    pitch: "Hear every mention of your brand",
    description:
      "Track mentions, keywords and competitors across social and the web, with sentiment, in one feed.",
    bullets: [
      "Mentions from social, news, blogs and forums",
      "Sentiment on every mention, so you spot issues early",
      "Alerts when a keyword or competitor spikes",
    ],
  },
  whiteLabel: {
    name: "White-label",
    minPlan: "agency",
    monthly: 99,
    pitch: "Make ContentStudio your own",
    description:
      "Your logo, colours and domain on everything clients see: the app, reports and emails.",
    bullets: [
      "Your brand on the app, reports and emails",
      "Your own domain, like social.youragency.com",
      "Clients never see ContentStudio",
    ],
  },
  sso: {
    name: "SSO (SAML)",
    minPlan: "agency",
    monthly: 49,
    pitch: "One secure sign-in for your whole team",
    description:
      "Your team signs in through Okta, Microsoft Entra or Google Workspace, and you control access from one place.",
    bullets: [
      "Sign in with Okta, Microsoft Entra or Google",
      "Add and remove people from your identity provider",
      "Enforce your security policies on every login",
    ],
  },
};

/** The plan they'd need to move to for this add-on, or null when theirs can already take it. */
export function addOnTarget(
  plan: PaidPlan,
  id: FeatureAddOnId,
): "advanced" | "agency" | null {
  const need = FEATURE_ADDONS[id].minPlan;
  return PLAN_RANK[plan] < PLAN_RANK[need] ? need : null;
}

export const FEATURE_ADDON_IDS = Object.keys(
  FEATURE_ADDONS,
) as FeatureAddOnId[];

/** Who can be offered an add-on: active paid members (none own one in the prototype). */
export const canBuyAddOns = (user: DashboardUser) =>
  isPaid(user.plan) && user.status !== "churned";

/* ------------------------------------------------------------------ */
/* Lifetime Deal: recurring add-ons, discounted for the first year      */
/* ------------------------------------------------------------------ */

// Lifetime Deal members paid once for the product, so Black Friday sells them add-ons instead of
// plans: more accounts, workspaces and team members (by quantity), and the feature add-ons
// (White-label, SSO, Social listening). Add-ons renew monthly or yearly; yearly billing takes the
// Black Friday discount for its first year.
// Prices and discounts are the final Lifetime Deal numbers; the allowances are still placeholders.

/** Percent off the first year, on yearly billing. */
export const LTD_DISCOUNT = 50;
/** Monthly billing takes 20 points less: 30% where yearly is 50%, and the same for each credit tier. */
const LTD_MONTHLY_GAP = 20;
/** The discount a yearly rate becomes on a billing period. */
export const ltdPct = (yearlyPct: number, period: "monthly" | "yearly") =>
  period === "yearly" ? yearlyPct : Math.max(0, yearlyPct - LTD_MONTHLY_GAP);
/** What the feature add-ons cost a Lifetime Deal member a month, before the discount.
 * TODO: Social listening isn't in the final price list; its price is the regular one. */
export const LTD_FEATURE_MONTHLY: Record<FeatureAddOnId, number> = {
  whiteLabel: 50,
  sso: 150,
  listening: 29,
};

export type LtdQtyId = "accounts" | "workspaces" | "team" | "storage";

export const LTD_QTY: Record<
  LtdQtyId,
  {
    label: string;
    one: string;
    included: number;
    monthly: number;
    max: number;
    /** How much one step adds, and its unit, when it isn't a plain count (storage: 1 GB a step,
     * priced per GB). */
    pack?: number;
    unit?: string;
  }
> = {
  accounts: {
    label: "Social accounts",
    one: "account",
    included: 10,
    monthly: 5,
    max: 50,
  },
  workspaces: {
    label: "Workspaces",
    one: "workspace",
    included: 2,
    monthly: 10,
    max: 20,
  },
  team: {
    label: "Team members",
    one: "member",
    included: 2,
    monthly: 10,
    max: 20,
  },
  // Priced per GB ($0.50 before the discount), added 1 GB at a time, up to 200 GB more. TODO: placeholder allowance.
  storage: {
    label: "Media storage",
    one: "GB",
    included: 15,
    monthly: 0.5,
    max: 200,
    pack: 1,
    unit: " GB",
  },
};
export const LTD_QTY_IDS = Object.keys(LTD_QTY) as LtdQtyId[];

/** What a month of an add-on costs on each billing period, in its first year. */
export const ltdPrice = (monthly: number, period: "monthly" | "yearly") =>
  monthly * (1 - ltdPct(LTD_DISCOUNT, period) / 100);

// API requests come in packs of 1,000, with a Black Friday discount that grows with the number of
// packs: the whole quantity takes the rate of the tier it lands in (30/40/50% yearly, 10/20/30%
// monthly). X posting has no discount, so it isn't sold here.
// The tiers: 1K–3K, 4K–6K and 7K+ requests.
export type LtdCreditId = "api";

export const LTD_CREDITS: Record<
  LtdCreditId,
  { label: string; pack: number; unit: string; monthly: number; max: number }
> = {
  api: {
    label: "API requests",
    pack: 1000,
    unit: "requests",
    monthly: 5,
    max: 40,
  },
};
export const LTD_CREDIT_IDS = Object.keys(LTD_CREDITS) as LtdCreditId[];

export const LTD_TIERS: { from: number; to: number | null; pct: number }[] = [
  // `pct` is the yearly rate; monthly is `ltdPct` of it.
  { from: 1, to: 3, pct: 30 },
  { from: 4, to: 6, pct: 40 },
  { from: 7, to: null, pct: 50 },
];

/** The tier a number of packs lands in (none at zero). */
export const ltdTier = (packs: number) =>
  LTD_TIERS.findLast((t) => packs >= t.from);

/** Each feature add-on's yearly discount for Lifetime Deal members. Social listening has none:
 * it's full price on both billing periods. */
export const LTD_FEATURE_PCT: Record<FeatureAddOnId, number> = {
  whiteLabel: LTD_DISCOUNT,
  sso: LTD_DISCOUNT,
  listening: 0,
};

/** First-session announcement for Lifetime Deal members. */
export const LTD_INTRO: IntroCopy = {
  line2: `Add-ons at [up to ${LTD_DISCOUNT}% off].`,
  bullets: [
    {
      text: "More social accounts, workspaces and team members",
      icons: "networks",
    },
    { text: "API requests: the more you add, the more you save" },
    { text: "Your lifetime deal stays exactly as it is" },
  ],
  cta: `Save ${LTD_DISCOUNT}% on add-ons`,
};

/* ------------------------------------------------------------------ */
/* Members without billing access                                       */
/* ------------------------------------------------------------------ */

// Members exist on Advanced (one extra seat) and Agency Unlimited (unlimited seats); Standard
// has a single seat, the owner. Collaborators and other members can't see billing: not their plan, not plan names, not prices.
// They're nudged on what they'd be able to do (the features and room the next plan brings), with
// the Black Friday discount as the reason their admin should say yes now. Every button sends their
// Super Admin a request instead of opening a paywall.

/** The workspace's Super Admin, who gets the requests. TODO: placeholder, comes from the workspace. */
export const SUPER_ADMIN = {
  name: "Alex Morgan",
  first: "Alex",
  initials: "AM",
};

/** What a member's request would unlock (never shown by name) and the discount their admin gets. */
export function memberTarget(user: {
  plan: PaidPlan;
  billing: Billing;
}): { plan: PaidPlan; discount: string } | null {
  const copy = segmentCopy(user.plan, user.billing);
  if (!copy) return null;
  const o = OFFERS[copy.featured];
  return { plan: o.plan, discount: o.discount };
}

/** First-session announcement for members: what they'd get, and the button asks the admin. */
export const MEMBER_INTRO: Record<"advanced" | "agency", IntroCopy> = {
  advanced: {
    line2: "Go unlimited, [50% off].",
    bullets: [
      { text: "Unlimited workspaces: one for every client" },
      { text: "Unlimited teammates, so everyone can join in" },
      { text: "25 social accounts and priority support", icons: "networks" },
    ],
    cta: "Ask your admin",
  },
  agency: {
    line2: "Help your team save [50%] in year one.",
    bullets: [
      { text: "Nothing changes for you or your team" },
      { text: "Your admin locks in the Cyber Monday price" },
      { text: "They can approve it in one click" },
    ],
    cta: "Tell your admin",
  },
};

/** Top banner for members, after "Black Friday:". */
export const MEMBER_BAR: Record<
  "advanced" | "agency",
  { lead: string; bold: string }
> = {
  advanced: {
    lead: "unlimited workspaces and teammates for your team, ",
    bold: "50% off",
  },
  agency: { lead: "help your team save ", bold: "50% in year one" },
};

/* ------------------------------------------------------------------ */
/* Social Media API plan                                                */
/* ------------------------------------------------------------------ */

// API users get Black Friday only on longer billing, as on the landing page: monthly → quarterly
// (30% off) or yearly (50% off); quarterly → yearly; yearly already has the best price, so none.
// The discount covers the first quarter or year only.

export type ApiOffer = {
  period: "quarterly" | "yearly";
  discount: string;
  perMonth: number;
  regular: number;
  upfront: number;
  billed: string;
  save: number;
};

export const API_OFFERS: Record<"quarterly" | "yearly", ApiOffer> = {
  quarterly: {
    period: "quarterly",
    discount: "30%",
    perMonth: 13,
    regular: 19,
    upfront: 39,
    billed: "$39 for your first quarter",
    save: 18,
  },
  yearly: {
    period: "yearly",
    discount: "50%",
    perMonth: 10,
    regular: 19,
    upfront: 114,
    billed: "$114 for your first year",
    save: 114,
  },
};

export function apiOffersFor(billing: Billing): ApiOffer[] {
  return billing === "monthly"
    ? [API_OFFERS.yearly, API_OFFERS.quarterly]
    : billing === "quarterly"
      ? [API_OFFERS.yearly]
      : [];
}

/** API trial: every billing period on offer, with Black Friday on quarterly and yearly. */
export const API_TRIAL_INTRO: IntroCopy = {
  line2: "Keep the API, [up to 50% off].",
  bullets: [
    { text: "Yearly: $10/mo instead of $19 for your first year" },
    { text: "Quarterly: 30% off your first quarter" },
    { text: "Your key, webhooks and integrations carry over" },
  ],
  cta: "Save up to 50%",
};

/** Past-due API members (monthly, quarterly): the failed payment, then yearly at half price. */
export const API_PAST_DUE_INTRO: IntroCopy = {
  line2: "Restart the API at [50% off].",
  bullets: [
    { text: "Your key, webhooks and integrations work again once you pay" },
    { text: "$10/mo instead of $19 for your first year, billed yearly" },
    { text: "Nothing to set up again" },
  ],
  cta: "Restart at 50% off",
};

/** First-session announcement for API users. */
export const API_INTRO: Record<"monthly" | "quarterly", IntroCopy> = {
  monthly: {
    line2: "Same API, [up to 50% off].",
    bullets: [
      { text: "Go yearly: $10/mo instead of $19 for your first year" },
      { text: "Or quarterly: 30% off your first quarter" },
      { text: "Same key, webhooks and integrations: nothing to redo" },
    ],
    cta: "Save 50% on the API",
  },
  quarterly: {
    line2: "Go yearly, [half price].",
    bullets: [
      { text: "$10/mo instead of $19 for your first year" },
      { text: "Same key, webhooks and integrations: nothing to redo" },
      { text: "Our lowest API price ever" },
    ],
    cta: "Save 50% on the API",
  },
};

/* ------------------------------------------------------------------ */
/* Paddle Classic                                                       */
/* ------------------------------------------------------------------ */

// Legacy Paddle Classic customers, migrated to Paddle Billing on their old plan, price and limits
// ("Paddle Classic Migration" tab of the discount sheet). Each Classic plan gets the upgrades of the
// current segment it lines up with (Starter monthly ≈ Standard monthly, B&A Small ≈ Advanced…), and
// the upgrade modal compares against their own plan. Of the Business & Agency plans only B&A Small
// monthly is here: its annual plan, and B&A Medium and Large, get no Black Friday offer.

export type ClassicId =
  | "classic-starter"
  | "classic-growth"
  | "classic-professional"
  | "classic-ba-small";

export type ClassicPlan = {
  name: string;
  /** Monthly and annual price ($/mo); missing = not sold on that period. */
  price: { monthly?: number; yearly?: number };
  accounts: number;
  /** The current plan it lines up with, for offers and copy. */
  base: "standard" | "advanced";
  /** Extra social accounts added to Agency Unlimited so they keep their limit. */
  extra: number;
};

export const CLASSIC_PLANS: Record<ClassicId, ClassicPlan> = {
  "classic-starter": {
    name: "Starter",
    price: { monthly: 25, yearly: 20 },
    accounts: 5,
    base: "standard",
    extra: 0,
  },
  "classic-growth": {
    name: "Growth",
    price: { yearly: 6.6 },
    accounts: 5,
    base: "standard",
    extra: 0,
  },
  "classic-professional": {
    name: "Professional",
    price: { monthly: 49, yearly: 39.2 },
    accounts: 10,
    base: "standard",
    extra: 0,
  },
  "classic-ba-small": {
    name: "B&A Small",
    price: { monthly: 99 },
    accounts: 25,
    base: "advanced",
    extra: 0,
  },
};

export const EXTRA_ACCOUNT_PRICE = 5;

/**
 * What a Classic plan offers in the comparison. Only social accounts are in the sheet; the rest
 * follows the current plan it lines up with. TODO: replace with the Classic plans' real allowances.
 */
export function classicSpec(c: ClassicPlan): PlanSpec {
  return { ...PLAN_SPECS[c.base], accounts: c.accounts };
}

/** Classic → the segment it matches (monthly or annual of the base plan). */
export function classicSegment(
  id: ClassicId,
  billing: Billing,
): { plan: "standard" | "advanced"; billing: Billing } {
  return {
    plan: CLASSIC_PLANS[id].base,
    billing: billing === "monthly" ? "monthly" : "yearly",
  };
}

/** The matched segment's offers, with Agency carrying extra accounts where the Classic plan had more. */
export function classicOffers(id: ClassicId, billing: Billing): Offer[] {
  const c = CLASSIC_PLANS[id];
  // Not sold on this billing period (B&A Small is monthly only): no offers or nudges.
  if (!c.price[billing === "monthly" ? "monthly" : "yearly"]) return [];
  const seg = classicSegment(id, billing);
  return offersFor(seg.plan, seg.billing).map((o) => {
    if (o.plan !== "agency" || !c.extra) return o;
    const add = c.extra * EXTRA_ACCOUNT_PRICE;
    const months = o.period === "yearly" ? 12 : 3;
    const perMonth = Math.round((o.perMonth + add) * 100) / 100;
    const upfront = fmtAmount(Math.round(perMonth * months * 100) / 100);
    return {
      ...o,
      perMonth,
      regular: o.regular + add,
      upfront,
      billed: `${upfront} for your first ${o.period === "yearly" ? "year" : "quarter"}`,
    };
  });
}

/** Their Black Friday copy: the matched segment's offer, spoken to their Classic plan. */
export function classicCopy(
  id: ClassicId,
  billing: Billing,
): SegmentCopy | undefined {
  const c = CLASSIC_PLANS[id];
  const offers = classicOffers(id, billing);
  const o = offers.find((x) => x.period === "yearly") ?? offers[0];
  if (!o) return;
  const to = PLAN_NAMES[o.plan];
  const short = PLAN_SHORT[o.plan];
  const keep =
    o.plan === "agency" && c.extra
      ? ` Includes ${c.extra} extra accounts, so you keep all ${c.accounts}.`
      : "";
  return {
    featured: o.id,
    badge: `Cyber Monday · for ${c.name} members`,
    title: `Your ${c.name} plan, upgraded.`,
    accent: `${short} at ${o.discount} off`,
    body: `Move from ${c.name} to ${to} at ${o.discount} off your first year. Everything you’ve set up comes with you.${keep}`,
    bar: `Cyber Monday for ${c.name} members: ${to} at ${o.discount} off your first year.`,
    snackTitle: `${short} is ${o.discount} off for you`,
    snackBody: `Move up from ${c.name} at ${o.discount} off your first year.`,
    cta: `Upgrade & save ${o.save}`,
    billingTitle: `Upgrade from ${c.name} to ${to}`,
    billingBody: `Cyber Monday only: ${o.discount} off ${to} for your first year.${keep}`,
    intro: {
      line2: `${short} at [${o.discount} off].`,
      bullets: [
        {
          text: `Move up from ${c.name}: everything you’ve set up comes with you`,
          icons: "networks",
        },
        { text: `${o.discount} off your first year, billed yearly` },
        {
          text: c.extra
            ? `Keep all ${c.accounts} social accounts, with ${c.extra} extra added`
            : "Bigger limits on accounts, AI credits and more",
        },
      ],
      cta: `Save ${o.discount} on ${short}`,
    },
  };
}
