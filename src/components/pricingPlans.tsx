"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

// Plan data for the landing pricing section. The dashboard's Black Friday plans modal reads the
// same cards, so prices, quotas and the social-account stepper stay in sync.

const A = "/assets/pricing";

export type Period = "monthly" | "quarterly" | "yearly";

export const PERIODS: { id: Period; label: string; badge?: string; badgeClass?: string }[] = [
  { id: "monthly", label: "Monthly" },
  {
    id: "quarterly",
    label: "Quarterly",
    badge: "-35%",
    badgeClass: "bg-gradient-to-r from-[#0099ff] to-[#086eb1]",
  },
  {
    id: "yearly",
    label: "Yearly",
    badge: "-50%",
    badgeClass: "bg-gradient-to-r from-[#950054] to-[#ee0086]",
  },
];

/** Period shown in the design; selected by default. */
export const DEFAULT_PERIOD: Period = "yearly";

export type PeriodPrice = {
  /** Struck-through regular price per month (omit to hide). */
  oldPrice?: number;
  /** Discounted price per month (shown rounded down). */
  price: number;
  /** Button label for this period, overriding the plan's `cta`. */
  cta?: string;
  /** Line under the price, e.g. "$228 billed annually". */
  billed: string;
  /** Green line under the CTA, e.g. "$834 saved" (omit to hide). */
  saved?: string;
  /** Discount badge next to the plan name (omit to hide). */
  discount?: string;
};

export type Quota =
  | { kind: "text"; icon: string; strong?: string; text: string; info?: boolean }
  | { kind: "stepper"; icon: string; text: string; initial: number; info?: boolean };

/** A feature line; `icons` renders a small overlapping row of network logos after it. */
export type Feature = string | { text: string; icons: { src: string; name: string }[] };

export type AddOn = { icon: string; name: string; info?: boolean };

export type Plan = {
  id: string;
  name: string;
  tagline: string;
  highlighted?: boolean;
  /** Ribbon on top of the highlighted card. */
  ribbon?: string;
  /** CTA button label. */
  cta: string;
  prices: Record<Period, PeriodPrice>;
  credits: string;
  quotas: Quota[];
  featuresHeading?: string;
  features: Feature[];
  addOns: AddOn[];
};


const SOCIAL_LISTENING: AddOn = { icon: `${A}/rss.svg`, name: "Social listening" };
const ADD_ONS: AddOn[] = [
  { ...SOCIAL_LISTENING, info: true },
  { icon: `${A}/palette.svg`, name: "White-label", info: true },
  { icon: `${A}/shield.svg`, name: "SSO (SAML)", info: true },
  { icon: `${A}/dollar-circle.svg`, name: "White-label reseller", info: true },
];

const CONTENT_LIBRARY_NETWORKS = [
  { src: "/assets/hero/facebook.svg", name: "Facebook" },
  { src: "/assets/hero/instagram.svg", name: "Instagram" },
  { src: "/assets/hero/youtube.svg", name: "YouTube" },
];

export const PLANS: Plan[] = [
  {
    id: "standard",
    name: "Standard",
    tagline: "For solo creators  managing one brand",
    cta: "Claim your deal",
    prices: {
      // TODO: monthly & quarterly prices are placeholders (design only shows yearly).
      monthly: { price: 29, billed: "$29 billed monthly" },
      quarterly: {
        oldPrice: 29,
        price: 22,
        billed: "$66 billed quarterly",
        saved: "save $21",
        discount: "-25%",
      },
      yearly: {
        oldPrice: 29,
        price: 19,
        billed: "$228 billed annually",
        saved: "save $120",
        discount: "-34%",
      },
    },
    credits: "25,225",
    quotas: [
      { kind: "text", icon: `${A}/at-sign.svg`, strong: "5", text: " social accounts", info: true },
      { kind: "text", icon: `${A}/infinity.svg`, text: "Unlimited posting" },
      { kind: "text", icon: `${A}/workspace.svg`, strong: "1", text: " workspace" },
      { kind: "text", icon: `${A}/users.svg`, strong: "1", text: " user" },
      { kind: "text", icon: `${A}/workspace.svg`, text: "1500 API requests / month" },
    ],
    features: [
      "Multi-view content planner",
      "Social media analytics",
      "AI Models",
      "AI brand knowledge & voice",
      "X threads",
      "MCP Integration",
      { text: "Content library", icons: CONTENT_LIBRARY_NETWORKS },
      "Audio library",
    ],
    addOns: [],
  },
  {
    id: "advanced",
    name: "Advanced",
    tagline: "For growing teams and small agencies",
    cta: "Claim your deal",
    prices: {
      // From the discount pricing sheet: $69/mo regular, 30% off quarterly, 40% off yearly.
      monthly: { price: 69, billed: "$69 billed monthly" },
      quarterly: {
        oldPrice: 69,
        price: 48, // $48.30
        billed: "$144.90 billed quarterly",
        saved: "save $62",
        discount: "-30%",
        cta: "Get 30% off",
      },
      yearly: {
        oldPrice: 69,
        price: 41, // $41.40
        billed: "$496.80 billed annually",
        saved: "save $331",
        discount: "-40%",
        cta: "Get 40% off",
      },
    },
    credits: "53,550",
    quotas: [
      { kind: "text", icon: `${A}/at-sign.svg`, strong: "10", text: " social accounts", info: true },
      { kind: "text", icon: `${A}/infinity.svg`, text: "Unlimited posting" },
      { kind: "text", icon: `${A}/workspace.svg`, strong: "2", text: " workspaces", info: true },
      { kind: "text", icon: `${A}/users.svg`, strong: "2", text: " users", info: true },
      { kind: "text", icon: `${A}/workspace.svg`, text: "3000 API requests / month" },
    ],
    featuresHeading: "Everything in Standard, plus:",
    features: [
      "Social inbox",
      "Approval Workflows",
      "Ads analytics",
      "Competitor analytics",
      "Campaign and label analytics",
    ],
    addOns: [SOCIAL_LISTENING],
  },
  {
    id: "agency-unlimited",
    name: "Agency Unlimited",
    tagline: "For agencies running social for multiple clients",
    highlighted: true,
    ribbon: "Our lowest price ever",
    cta: "Claim your deal",
    prices: {
      // From the discount pricing sheet: $139/mo regular, 35% off quarterly, 50% off yearly.
      monthly: { price: 139, billed: "$139 billed monthly" },
      quarterly: {
        oldPrice: 139,
        price: 90, // $90.35
        billed: "$271.05 billed quarterly",
        saved: "save $145",
        discount: "-35%",
      },
      yearly: {
        oldPrice: 139,
        price: 69, // $69.50
        billed: "$834 billed annually",
        saved: "save $834",
        discount: "-50%",
      },
    },
    credits: "138,875",
    quotas: [
      { kind: "stepper", icon: `${A}/at-sign.svg`, text: "social accounts", initial: 25, info: true },
      { kind: "text", icon: `${A}/infinity.svg`, text: "Unlimited posting" },
      { kind: "text", icon: `${A}/infinity.svg`, strong: "Unlimited", text: " workspaces" },
      { kind: "text", icon: `${A}/infinity.svg`, strong: "Unlimited", text: " users" },
      { kind: "text", icon: `${A}/workspace.svg`, text: "7500 API requests / month" },
    ],
    featuresHeading: "Everything in ‘Advanced’, plus:",
    features: ["EasyConnect", "Live training", "Priority Support"],
    addOns: ADD_ONS,
  },
];

/** Social-account count with -/+ buttons. `compact` for the plans modal, `dark` for dark panels. */
export function AccountStepper({
  initial,
  label,
  compact,
  dark,
}: {
  initial: number;
  label: string;
  compact?: boolean;
  dark?: boolean;
}) {
  const [count, setCount] = useState(initial);
  const clamp = (n: number) => Math.min(999, Math.max(1, n));
  const box = compact ? "h-7" : "h-8";
  const edge = dark ? "border-white/20 hover:bg-white/10" : "border-[#ced4da] hover:bg-white";
  const icon = compact ? "size-2.5" : "size-3";
  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        aria-label={`Fewer ${label}`}
        onClick={() => setCount((c) => clamp(c - 1))}
        className={cn("flex cursor-pointer items-center justify-center rounded-l-[10px] border", box, compact ? "w-7" : "w-8", edge)}
      >
        {dark ? <Minus className={cn(icon, "text-white")} strokeWidth={3} /> : <img src={`${A}/minus.svg`} alt="" aria-hidden className={icon} />}
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={999}
        aria-label={`Number of ${label}`}
        value={count}
        onChange={(e) => setCount(clamp(Number(e.target.value) || 1))}
        className={cn(
          "[appearance:textfield] border text-center font-semibold outline-none focus:border-[#950054] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          box,
          compact ? "w-9 text-[13px]" : "w-10 text-[14px]",
          dark ? "border-white/20 bg-white/5 text-white" : "border-[#ced4da] bg-white text-black",
        )}
      />
      <button
        type="button"
        aria-label={`More ${label}`}
        onClick={() => setCount((c) => clamp(c + 1))}
        className={cn("flex cursor-pointer items-center justify-center rounded-r-[10px] border", box, compact ? "w-7" : "w-8", edge)}
      >
        {dark ? <Plus className={cn(icon, "text-white")} strokeWidth={3} /> : <img src={`${A}/plus.svg`} alt="" aria-hidden className={icon} />}
      </button>
    </div>
  );
}
