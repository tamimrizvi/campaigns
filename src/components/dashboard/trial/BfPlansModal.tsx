"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Link from "next/link";
import { Clock, ShieldCheck, Sparkles } from "lucide-react";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";
import { useVariants } from "@/lib/variants";
import { ALL_PLANS, type Period, type PlanColumn } from "./offers";
import { ModalFrame } from "./UpgradeModals";

// First-session modal for every active trial: all three plans at Black Friday prices, in the
// light style of the landing page. It doesn't push the plan they're trying; Agency Unlimited,
// the biggest discount, is the one we highlight. Sized to fit the screen without scrolling:
// three cards from md up, a compact plan picker on phones. The [@media(max-height:800px)]
// classes tighten it on short laptop screens.

const UPGRADE_HREF = "/#pricing";
const P = "/assets/pricing";

const PERIODS: { id: Period; label: string; badge?: string; badgeClass?: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly", badge: "-35%", badgeClass: "bg-gradient-to-r from-[#0099ff] to-[#086eb1]" },
  { id: "yearly", label: "Yearly", badge: "-50%", badgeClass: "bg-gradient-to-r from-[#950054] to-[#ee0086]" },
];

// Short lists: the modal is for choosing, the full table is one click away.
const CARD: Record<PlanColumn["id"], { credits: string; features: string[] }> = {
  standard: { credits: "25,225", features: ["5 social accounts", "1 workspace & 1 user", "Unlimited posting & analytics"] },
  advanced: { credits: "53,550", features: ["Everything in Standard", "10 social accounts, 2 workspaces", "Social inbox & approvals"] },
  agency: { credits: "138,875", features: ["Everything in Advanced", "25 social accounts", "Unlimited workspaces & users"] },
};

const HIGHLIGHT: PlanColumn["id"] = "agency";

const ctaLabel = (plan: PlanColumn, period: Period) => {
  const p = plan.periods[period];
  return p.perMonth < plan.regular ? `Claim ${p.discount} off` : `Get ${plan.name}`;
};

export function BfPlansModal({ onClose }: { onClose: () => void }) {
  const { user } = useVariants();
  const [period, setPeriod] = useState<Period>("yearly");
  // Phones: one plan picked at a time, best value first.
  const [picked, setPicked] = useState<PlanColumn["id"]>(HIGHLIGHT);
  const trialPlan = user.plan.replace("trial-", "");
  const trialName = ALL_PLANS.find((p) => p.id === trialPlan)?.name;
  const pickedPlan = ALL_PLANS.find((p) => p.id === picked)!;

  return (
    <ModalFrame
      labelId="bf-plans-title"
      onClose={onClose}
      tone="light"
      className="max-w-[1040px] overflow-hidden"
      closeClassName="top-2.5 right-3 size-8 md:top-4 md:right-4 md:size-9"
    >
      <div className="flex flex-col gap-3 px-5 pt-4 pb-4 md:gap-5 md:px-8 md:pt-7 md:pb-6">
        {/* Kept short so the cards fill most of the modal: heading, toggle, one countdown line */}
        <header className="flex flex-col items-center gap-2.5 px-7 text-center md:gap-3 md:px-8">
          <h2 id="bf-plans-title" className="font-display text-[22px] leading-[1.1] font-bold tracking-[-0.03em] text-black md:text-[30px]">
            Up to <span className="bg-gradient-to-r from-[#950054] to-[#ee0086] bg-clip-text text-transparent">50% off</span> every plan
          </h2>
          <div role="radiogroup" aria-label="Billing period" className="flex w-full max-w-[420px] rounded-full border border-[#dfe3e8] bg-[#f3f4f6] p-0.5">
            {PERIODS.map((p) => {
              const active = p.id === period;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPeriod(p.id)}
                  className={cn(
                    "flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-1.5 py-1.5 text-[14px] font-semibold transition-colors",
                    active ? "bg-white text-[#1d6fdf] shadow-[0px_2px_4px_rgba(16,24,40,0.08)]" : "text-[#5b6473] hover:bg-white/60",
                  )}
                >
                  {p.label}
                  {/* Phones: each plan row shows its own discount, so the toggle stays uncluttered */}
                  {p.badge && <span className={cn("hidden rounded-[8px] px-1.5 py-0.5 text-[11px] font-semibold text-white italic md:inline", p.badgeClass)}>{p.badge}</span>}
                </button>
              );
            })}
          </div>
          <Countdown />
        </header>

        {/* md+: three cards side by side */}
        <div className="hidden gap-4 pt-2 md:grid md:grid-cols-3">
          {ALL_PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} period={period} trial={plan.id === trialPlan} onClose={onClose} />
          ))}
        </div>

        {/* Phones: pick a plan, one button */}
        <div className="flex flex-col gap-3 md:hidden">
          <div role="radiogroup" aria-label="Plan" className="flex flex-col gap-2 pt-1">
            {[...ALL_PLANS]
              .sort((a, b) => Number(b.id === HIGHLIGHT) - Number(a.id === HIGHLIGHT))
              .map((plan) => (
                <PlanRow
                  key={plan.id}
                  plan={plan}
                  period={period}
                  trial={plan.id === trialPlan}
                  selected={plan.id === picked}
                  onSelect={() => setPicked(plan.id)}
                />
              ))}
          </div>
          <p className="flex items-center justify-center gap-1.5 text-[13px] text-[#344054]">
            <Sparkles className="size-3.5 text-[#b80068]" />
            <strong className="font-bold text-black">{CARD[picked].credits}</strong> AI credits / month
            <span className="text-[#c3c3c3]">·</span>
            <Link href="/#compare-features" onClick={onClose} className="font-medium text-black underline underline-offset-4">
              All features
            </Link>
          </p>
          <CtaLink plan={pickedPlan} period={period} highlighted={picked === HIGHLIGHT} onClose={onClose} />
        </div>

        <div className="flex flex-col items-center gap-2 md:flex-row md:justify-center md:gap-3">
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] text-[#5b6473]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-[#16a34a]" />
              30-day money-back guarantee
            </span>
            <span aria-hidden className="hidden md:inline">•</span>
            <span>{trialName ? `Your ${trialName} trial work carries over` : "Cancel anytime"}</span>
            <span aria-hidden className="hidden md:inline">•</span>
            <Link href="/#compare-features" onClick={onClose} className="hidden font-medium text-black underline underline-offset-4 hover:text-[#950054] md:inline">
              Compare every feature
            </Link>
          </p>
          <span aria-hidden className="hidden text-[13px] text-[#5b6473] md:inline">•</span>
          <button type="button" onClick={onClose} className="cursor-pointer text-[13px] text-[#707070] hover:text-black hover:underline">
            Maybe later
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

/** "Black Friday ends in 27d 11h 40m 05s", one line under the toggle. */
function Countdown() {
  const { days, hours, minutes, seconds } = useCountdown();
  return (
    <p className="flex items-center gap-1.5 text-[13px] text-[#5b6473]">
      <Clock className="size-3.5 text-[#b80068]" />
      <span className="font-semibold text-[#b80068]">Black Friday</span> ends in
      <span className="font-semibold text-black tabular-nums">
        {days}d {hours}h {minutes}m {seconds}s
      </span>
    </p>
  );
}

function CtaLink({ plan, period, highlighted, onClose }: { plan: PlanColumn; period: Period; highlighted: boolean; onClose: () => void }) {
  const deal = plan.periods[period].perMonth < plan.regular;
  return (
    <a
      href={UPGRADE_HREF}
      onClick={onClose}
      className={cn(
        "flex h-12 w-full shrink-0 items-center justify-center gap-2.5 rounded-full text-[16px] font-medium transition",
        highlighted
          ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-white hover:brightness-110"
          : "bg-[#0f0f0f] text-white hover:bg-black/80",
      )}
    >
      {deal && <img src={`${P}/gift-white.svg`} alt="" aria-hidden className="size-5" />}
      {ctaLabel(plan, period)}
      <span className="md:hidden">on {plan.name.split(" ")[0]}</span>
    </a>
  );
}

function Price({ plan, period, size }: { plan: PlanColumn; period: Period; size: "lg" | "sm" }) {
  const p = plan.periods[period];
  const deal = p.perMonth < plan.regular;
  return (
    <p className="flex items-end gap-1.5">
      {deal && size === "lg" && (
        <s className={cn("leading-none font-medium text-[rgba(183,10,13,0.5)] tabular-nums", size === "lg" ? "text-[22px]" : "text-[15px]")}>
          <span className="sr-only">Regular price </span>${plan.regular}
        </s>
      )}
      <AnimatedNumber
        value={p.perMonth}
        prefix="$"
        className={cn("font-bold text-black", size === "lg" ? "text-[40px] leading-[32px] tracking-[-1.2px]" : "text-[24px] leading-[20px] tracking-[-0.5px]")}
      />
      <span className={cn("font-medium text-[#848484]", size === "lg" ? "text-[15px]" : "text-[12px]")}>/mo</span>
    </p>
  );
}

function DiscountChip({ plan, period, highlighted }: { plan: PlanColumn; period: Period; highlighted: boolean }) {
  const p = plan.periods[period];
  if (p.perMonth >= plan.regular || !p.discount) return null;
  return (
    <span
      className={cn(
        "rounded-[8px] px-2 py-1 text-[12px] leading-none font-semibold italic",
        highlighted ? "bg-gradient-to-r from-[#0099ff] to-[#086eb1] text-white" : "bg-[rgba(159,212,248,0.3)] text-[#0061a2]",
      )}
    >
      -{p.discount}
    </span>
  );
}

const TrialChip = () => (
  <span className="w-fit rounded-full bg-black/[0.06] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-[#5b6473]">Your trial</span>
);

function PlanCard({ plan, period, trial, onClose }: { plan: PlanColumn; period: Period; trial: boolean; onClose: () => void }) {
  const p = plan.periods[period];
  const hl = plan.id === HIGHLIGHT;
  const { credits, features } = CARD[plan.id];

  return (
    <article
      className={cn(
        "relative flex flex-col gap-4 rounded-[20px] p-5",
        "[@media(max-height:800px)]:gap-3 [@media(max-height:800px)]:py-4",
        hl ? "border-[3px] border-[#98085a] bg-[#f2ebef]" : "border border-[#e6e8ee] bg-[#f7f7f7]",
      )}
    >
      {hl && (
        <span className="absolute -top-[14px] left-1/2 -translate-x-1/2 rounded-[10px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-white italic">
          Best value · Lowest price ever
        </span>
      )}

      <header className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <h3 className="text-[20px] leading-7 font-bold text-black">{plan.name}</h3>
          <DiscountChip plan={plan} period={period} highlighted={hl} />
          {trial && (
            <span className="ml-auto">
              <TrialChip />
            </span>
          )}
        </div>
        <p className={cn("text-[14px] leading-5 text-[#707070]", "[@media(max-height:800px)]:hidden")}>{plan.tagline}</p>
      </header>

      <div className="flex flex-col gap-1.5">
        <Price plan={plan} period={period} size="lg" />
        <p className="text-[13px] leading-5 text-[#707070]">
          {p.billed}
          {p.save && <span className="text-shimmer font-semibold"> · {p.save.toLowerCase()}</span>}
        </p>
      </div>

      <CtaLink plan={plan} period={period} highlighted={hl} onClose={onClose} />

      <ul className={cn("flex flex-col gap-2 border-t border-black/10 pt-4", "[@media(max-height:800px)]:gap-1.5 [@media(max-height:800px)]:pt-3")}>
        <li className="flex items-center gap-2.5 text-[14px] leading-5 text-black">
          <Sparkles className="size-3.5 shrink-0 text-[#b80068]" />
          <span>
            <strong className="font-bold">{credits}</strong> AI credits / month
          </span>
        </li>
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-[14px] leading-5 text-black">
            <img src={`${P}/check.svg`} alt="" aria-hidden className="w-3.5 shrink-0 px-0.5" />
            {f}
          </li>
        ))}
      </ul>
    </article>
  );
}

function PlanRow({
  plan,
  period,
  trial,
  selected,
  onSelect,
}: {
  plan: PlanColumn;
  period: Period;
  trial: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const hl = plan.id === HIGHLIGHT;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "relative flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition",
        selected ? (hl ? "border-[#98085a] bg-[#f2ebef] ring-1 ring-[#98085a]" : "border-black bg-[#f7f7f7] ring-1 ring-black") : "border-[#e6e8ee] bg-[#f7f7f7]",
      )}
    >
      {hl && (
        <span className="absolute -top-2.5 right-3 rounded-[8px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2 py-0.5 text-[11px] font-semibold text-white italic">
          Best value
        </span>
      )}
      <span
        aria-hidden
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
          selected ? (hl ? "border-[#98085a]" : "border-black") : "border-[#c3c3c3]",
        )}
      >
        {selected && <span className={cn("size-2.5 rounded-full", hl ? "bg-[#98085a]" : "bg-black")} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-1.5">
          <span className="text-[15px] font-bold whitespace-nowrap text-black">{plan.name}</span>
          <DiscountChip plan={plan} period={period} highlighted={hl} />
        </span>
        {trial ? <TrialChip /> : <span className="truncate text-[12px] text-[#707070]">{plan.periods[period].billed}</span>}
      </span>
      <Price plan={plan} period={period} size="sm" />
    </button>
  );
}
