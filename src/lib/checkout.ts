"use client";

import { useSyncExternalStore } from "react";

// The checkout modal (Figma 59441:398577) opens from any button that takes payment: the landing
// plan cards, the API plan, the compare table, and the dashboard's upgrade, gate, limit and trial
// modals. Call openCheckout({ plan, period }) from anywhere; <CheckoutHost /> in the root layout
// renders it.

export type CheckoutPlan = "standard" | "advanced" | "agency" | "api";
export type CheckoutPeriod = "monthly" | "quarterly" | "yearly";
export type CheckoutRequest = { plan: CheckoutPlan; period: CheckoutPeriod };

type PeriodPrice = { perMonth: number; due: number; discount?: string };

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
      yearly: { perMonth: 41.4, due: 496.8, discount: "40%" },
    },
  },
  agency: {
    name: "Agency Unlimited",
    regular: 139,
    prices: {
      monthly: { perMonth: 139, due: 139 },
      quarterly: { perMonth: 90.35, due: 271.05, discount: "35%" },
      yearly: { perMonth: 69.5, due: 834, discount: "50%" },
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

export const PERIOD_MONTHS: Record<CheckoutPeriod, number> = { monthly: 1, quarterly: 3, yearly: 12 };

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
