"use client";

import { useSyncExternalStore } from "react";

// The checkout modal (Figma 59441:398577) opens from any button that takes payment: the landing
// plan cards, the API plan, the compare table, and the dashboard's upgrade, gate, limit and trial
// modals. Call openCheckout({ plan, period }) from anywhere; <CheckoutHost /> in the root layout
// renders it.

export type CheckoutPlan = "standard" | "advanced" | "agency" | "api";
export type CheckoutPeriod = "monthly" | "quarterly" | "yearly";
/** `addOn`: a feature add-on bought with the plan (the plan + add-on modal). */
export type PlanCheckoutRequest = {
  plan: CheckoutPlan;
  period: CheckoutPeriod;
  /** `line`: what the success modal says about it, in place of "<name> is on too." */
  /** `discounted`: the plan's Black Friday discount covers it too (`monthly` is the regular price). */
  addOn?: {
    name: string;
    monthly: number;
    line?: string;
    discounted?: boolean;
  };
  /** A paused subscription picked up as it was: their usual price, no Black Friday saving. */
  resume?: boolean;
};

/** A basket of recurring add-ons with no plan change (Lifetime Deal members). Yearly takes each
 * line's Black Friday discount for the first year; monthly is the regular price. */
export type CheckoutLine = { label: string; monthly: number; pct: number };
export type AddOnsCheckoutRequest = {
  title: string;
  period: "monthly" | "yearly";
  lines: CheckoutLine[];
};
export type CheckoutRequest = PlanCheckoutRequest | AddOnsCheckoutRequest;
export const isAddOnsCheckout = (
  r: CheckoutRequest,
): r is AddOnsCheckoutRequest => "lines" in r;

/** `renewal`: what the period costs after the Black Friday one, where that is not the full price. */
type PeriodPrice = {
  perMonth: number;
  due: number;
  discount?: string;
  renewal?: number;
};

export const CHECKOUT_PLANS: Record<
  CheckoutPlan,
  { name: string; regular: number; prices: Record<CheckoutPeriod, PeriodPrice> }
> = {
  standard: {
    name: "Standard",
    regular: 29,
    prices: {
      monthly: { perMonth: 29, due: 29 },
      quarterly: { perMonth: 22, due: 66, discount: "25%" },
      yearly: { perMonth: 19, due: 228, discount: "34%" },
    },
  },
  advanced: {
    name: "Advanced",
    regular: 69,
    prices: {
      monthly: { perMonth: 69, due: 69 },
      quarterly: { perMonth: 48.3, due: 144.9, discount: "30%" },
      yearly: { perMonth: 41.4, due: 496.8, discount: "40%", renewal: 588 },
    },
  },
  agency: {
    name: "Agency Unlimited",
    regular: 139,
    prices: {
      monthly: { perMonth: 139, due: 139 },
      quarterly: { perMonth: 90.35, due: 271.05, discount: "35%" },
      yearly: { perMonth: 69.5, due: 834, discount: "50%", renewal: 1188 },
    },
  },
  api: {
    name: "Social Media API",
    regular: 19,
    prices: {
      monthly: { perMonth: 19, due: 19 },
      quarterly: { perMonth: 13, due: 39, discount: "30%" },
      yearly: { perMonth: 9.5, due: 114, discount: "50%" },
    },
  },
};

export const PERIOD_MONTHS: Record<CheckoutPeriod, number> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

/** Plan ids used elsewhere ("agency-unlimited", "Agency Unlimited", "trial-agency") → checkout ids. */
export function toCheckoutPlan(id: string): CheckoutPlan {
  const s = id.toLowerCase();
  if (s.includes("agency")) return "agency";
  if (s.includes("advanced")) return "advanced";
  if (s.includes("api")) return "api";
  return "standard";
}

let current: CheckoutRequest | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function openCheckout(req: CheckoutRequest) {
  current = req;
  emit();
}

export function closeCheckout() {
  current = null;
  emit();
}

export function useCheckout() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null,
  );
}
