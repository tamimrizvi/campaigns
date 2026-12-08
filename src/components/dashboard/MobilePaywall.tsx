"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Clock, X } from "lucide-react";

import {
  PERIODS,
  PLANS,
  type Feature,
  type Period,
} from "@/components/pricingPlans";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { openCheckout, toCheckoutPlan } from "@/lib/checkout";
import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";
import { useVariants } from "@/lib/variants";
import { isUpgradeFor, paywallPeriod, yourPlanCard } from "./bf/segments";

// The paywall on phones: one plan card at a time, swiped sideways with dots under them, and a
// single button pinned to the bottom that follows the card in view (like a native upgrade sheet).
// Opens on Agency Unlimited, the best value. Paid members see only what's above their plan.

const PERIOD_NOUN: Record<Period, string> = {
  monthly: "month",
  quarterly: "quarter",
  yearly: "year",
};
const PERIOD_MONTHS: Record<Period, number> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};

const featureText = (f: Feature) => (typeof f === "string" ? f : f.text);

/** The plan's allowances as short lines ("25 social accounts", "Unlimited workspaces"), with its AI credits. */
const allowances = (plan: (typeof PLANS)[number]) => [
  ...plan.quotas
    .map((q) =>
      q.kind === "stepper"
        ? `${q.initial} ${q.text}`
        : `${q.strong ?? ""}${q.text}`.trim(),
    )
    .filter((t) => !/API requests/.test(t)),
  `${plan.credits} AI credits / month`,
];

export default function MobilePaywall({
  title = "Upgrade",
  onClose,
}: {
  title?: string;
  onClose?: () => void;
}) {
  const { user } = useVariants();
  const offered = (p: Period) =>
    PLANS.filter((plan) => isUpgradeFor(user, plan.id, p));
  // Periods with nothing to offer drop out of the toggle (Agency monthly: quarterly and yearly).
  const periods = PERIODS.filter((p) => offered(p.id).length > 0);
  const [chosen, setPeriod] = useState<Period>(paywallPeriod(user));
  const period = periods.some((p) => p.id === chosen)
    ? chosen
    : (periods.at(-1)?.id ?? "yearly");
  const plans = offered(period);
  // Paused members open on their own plan (to resume); everyone else on the best value.
  // ...on the billing period they were on; on any other, the same plan is an upgrade.
  const theirs = yourPlanCard(user);
  const yours = theirs && theirs.period === period ? theirs : undefined;
  const start = Math.max(
    0,
    plans.findIndex((p) =>
      yours ? toCheckoutPlan(p.id) === yours.plan : p.highlighted,
    ),
  );
  const [picked, setIndex] = useState(start);
  const index = Math.min(picked, plans.length - 1);
  // Which card's full feature list is open (one at a time).
  const [expanded, setExpanded] = useState<string | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const plan = plans[index];
  const price = plan.prices[period];

  // Open on the best-value card, then follow whichever card is centred.
  useEffect(() => {
    const el = track.current;
    const card = el?.children[start] as HTMLElement | undefined;
    if (el && card)
      el.scrollLeft = card.offsetLeft - (el.clientWidth - card.clientWidth) / 2;
  }, [start]);
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const centre = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    [...el.children].forEach((c, i) => {
      const card = c as HTMLElement;
      const d = Math.abs(card.offsetLeft + card.clientWidth / 2 - centre);
      const bestCard = el.children[best] as HTMLElement;
      if (d < Math.abs(bestCard.offsetLeft + bestCard.clientWidth / 2 - centre))
        best = i;
    });
    setIndex(best);
  };
  const goTo = (i: number) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card)
      el.scrollTo({
        left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2,
        behavior: "smooth",
      });
  };

  const regularTotal = (price.oldPrice ?? price.price) * PERIOD_MONTHS[period];

  return (
    <div className="font-scope-dm flex min-h-full flex-1 flex-col bg-[#f5f5f7] text-black">
      {/* Header */}
      <header className="relative flex h-14 shrink-0 items-center justify-center px-4">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-2 left-3 flex size-10 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)]"
          >
            <X className="size-5" />
          </button>
        )}
        <h2 id="mobile-paywall-title" className="text-[17px] font-semibold">
          {title}
        </h2>
      </header>

      <div className="flex flex-col items-center gap-3 px-4 pb-2">
        <EndsIn />
        <div
          role="radiogroup"
          aria-label="Billing period"
          className="flex rounded-full border border-[#dfe3e8] bg-white p-0.5"
        >
          {periods.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={p.id === period}
              onClick={() => {
                setPeriod(p.id);
                // The card list can change with the period: go back to the best-value card.
                const next = offered(p.id);
                const i = Math.max(
                  0,
                  next.findIndex((c) => c.highlighted),
                );
                setIndex(i);
                requestAnimationFrame(() => goTo(i));
              }}
              className={cn(
                "flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors",
                p.id === period ? "bg-[#111] text-white" : "text-[#5b6473]",
              )}
            >
              {p.label}
              {p.badge && (
                <span
                  className={cn(
                    "rounded-[6px] px-1 py-px text-[10px] font-semibold text-white italic",
                    p.badgeClass,
                  )}
                >
                  {p.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Plan cards, swiped sideways */}
      <div
        ref={track}
        onScroll={onScroll}
        className="flex shrink-0 snap-x snap-mandatory items-start gap-3 overflow-x-auto px-[7%] pt-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {plans.map((p) => {
          const pp = p.prices[period];
          const features = p.features.map(featureText);
          const open = expanded === p.id;
          return (
            <article
              key={p.id}
              aria-label={p.name}
              className={cn(
                "relative flex w-[86%] shrink-0 snap-center flex-col gap-4 rounded-[20px] border bg-white px-5 py-[18px]",
                p.highlighted
                  ? "border-[#98085a]/40 shadow-[0_6px_20px_rgba(152,8,90,0.1)]"
                  : "border-[#e6e8ee]",
              )}
            >
              {yours?.plan === toCheckoutPlan(p.id) && (
                <span className="absolute -top-2.5 right-5 rounded-[8px] bg-[#1d6fdf] px-2 py-0.5 text-[11px] font-semibold text-white">
                  {yours.tag}
                </span>
              )}
              {p.highlighted && (
                <span className="absolute -top-2.5 left-5 rounded-[8px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2 py-0.5 text-[11px] font-semibold text-white italic">
                  Best value
                </span>
              )}
              {/* Snapshot: name, price, what it holds */}
              <div className="flex flex-col gap-1.5">
                <h3 className="text-[20px] font-medium tracking-[-0.01em] whitespace-nowrap">
                  {p.name}
                </h3>
                <p className="flex items-baseline gap-2 text-[34px] leading-none tracking-[-0.02em]">
                  {pp.oldPrice !== undefined && (
                    <s className="text-[18px] tracking-normal text-[rgba(183,10,13,0.5)] tabular-nums">
                      ${pp.oldPrice}
                    </s>
                  )}
                  <AnimatedNumber
                    value={pp.price}
                    prefix="$"
                    className="font-semibold"
                  />
                  <span className="text-[15px] tracking-normal text-[#707070]">
                    / mo.
                  </span>
                  {pp.discount && (
                    <span className="ml-1 self-center rounded-[6px] tracking-normal bg-[rgba(159,212,248,0.3)] px-1.5 py-0.5 text-[11px] font-semibold text-[#0061a2] italic">
                      {pp.discount}
                    </span>
                  )}
                </p>
                <p className="text-[13px] text-[#707070]">{pp.billed}</p>
              </div>
              <ul className="flex flex-col gap-2 rounded-[14px] bg-[#f7f7f9] px-3.5 py-3 text-[14px] font-medium">
                {allowances(p).map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <Check
                      className="size-3.5 shrink-0 text-[#2e7d4f]"
                      strokeWidth={3}
                    />
                    {a}
                  </li>
                ))}
              </ul>
              {/* Features fold away so the snapshot fits without scrolling */}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? null : p.id)}
                  className="flex cursor-pointer items-center justify-between text-left text-[13px] font-medium text-[#5b6473]"
                >
                  {p.featuresHeading ?? "What you get:"}
                  <span className="flex items-center gap-1 text-[12px] text-[#1d6fdf]">
                    {open ? "Hide" : `See all ${features.length}`}
                    <ChevronDown
                      className={cn(
                        "size-3.5 transition-transform",
                        open && "rotate-180",
                      )}
                    />
                  </span>
                </button>
                {open && (
                  <ul className="swap-in flex flex-col gap-1.5 text-[14px]">
                    {features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 size-3.5 shrink-0 text-[#5b6473]"
                          strokeWidth={2}
                        />
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Dots */}
      <div
        className={cn(
          "flex justify-center gap-1.5 py-3",
          plans.length < 2 && "invisible",
        )}
        role="tablist"
        aria-label="Plans"
      >
        {plans.map((p, i) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={p.name}
            onClick={() => goTo(i)}
            className={cn(
              "size-1.5 cursor-pointer rounded-full transition-colors",
              i === index ? "bg-black" : "bg-black/15",
            )}
          />
        ))}
      </div>

      {/* Keeps the button at the bottom on tall screens; on short ones the cards scroll under it */}
      <div className="flex-1" />

      {/* Pinned button and the small print */}
      <div className="sticky bottom-0 flex flex-col items-center gap-3 bg-[#f5f5f7] px-4 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => {
            onClose?.();
            openCheckout({ plan: toCheckoutPlan(plan.id), period });
          }}
          className="h-12 w-full cursor-pointer rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-[16px] font-medium text-white"
        >
          {yours?.plan === toCheckoutPlan(plan.id)
            ? yours.cta
            : `Subscribe to ${plan.name}`}
          {price.saved && (
            <span className="font-normal text-white/80"> · {price.saved}</span>
          )}
        </button>
        <p className="text-center text-[11px] leading-4 text-[#707070]">
          {price.discount
            ? `Cyber Monday price for your first ${PERIOD_NOUN[period]}, then $${regularTotal.toLocaleString("en-US")}/${PERIOD_NOUN[period]}. `
            : `Renews monthly until canceled. `}
          Cancel anytime in Settings. Usage subject to the{" "}
          <span className="font-medium text-black">Terms of Service</span> and{" "}
          <span className="font-medium text-black">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}

function EndsIn() {
  const { days, hours, minutes, seconds } = useCountdown();
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-[#fbe4f0] px-3 py-1 text-[12px] font-medium text-[#98085a]">
      <Clock className="size-3.5" />
      Cyber Monday ends in
      <span className="font-semibold tabular-nums">
        {days}d {hours}h {minutes}m {seconds}s
      </span>
    </span>
  );
}
