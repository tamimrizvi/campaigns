"use client";
import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";
import { useVariants } from "@/lib/variants";
import { ALL_PLANS, type Period, type PlanColumn } from "./offers";
import { ModalFrame } from "./UpgradeModals";

// First-session modal for every active trial: all three plans at Black Friday prices. A sleek,
// mostly monochrome layout (grey cards, black buttons) with Black Friday named in the title and
// the one pink line under the toggle. It doesn't push the plan they're trying; Agency Unlimited,
// the biggest discount, is the outlined "Best value" card. Sized to fit the screen without
// scrolling: three cards from md up, a compact plan picker on phones. The
// [@media(max-height:800px)] classes tighten it on short laptop screens.

const UPGRADE_HREF = "/#pricing";

const PERIODS: { id: Period; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly" },
  { id: "yearly", label: "Yearly" },
];

// [headline, rest]; phones show only the headline so the line fits.
const PERIOD_LINE: Record<Period, [string, string]> = {
  yearly: ["Up to 50% off", " with yearly billing"],
  quarterly: ["Up to 35% off", " with quarterly billing"],
  monthly: ["Save up to 50%", " with yearly billing"],
};

// Short lists: the modal is for choosing, the full table is one click away.
const CARD: Record<PlanColumn["id"], { tagline: string; credits: string; features: string[] }> = {
  standard: {
    tagline: "For creators managing one brand.",
    credits: "25,225",
    features: ["5 social accounts", "1 workspace & 1 user", "Unlimited posting & analytics"],
  },
  advanced: {
    tagline: "For growing teams and small agencies.",
    credits: "53,550",
    features: ["Everything in Standard", "10 social accounts, 2 workspaces", "Social inbox & approvals"],
  },
  agency: {
    tagline: "For agencies running social for clients.",
    credits: "138,875",
    features: ["Everything in Advanced", "25 social accounts", "Unlimited workspaces & users"],
  },
};

const HIGHLIGHT: PlanColumn["id"] = "agency";

const shortName = (plan: PlanColumn) => plan.name.split(" ")[0];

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
      className="max-w-[1040px] overflow-hidden bg-[#f6f6f6]"
      closeClassName="top-2.5 right-3 size-8 bg-transparent md:top-5 md:right-5 md:size-9"
    >
      <div className="flex flex-col gap-4 px-5 pt-4 pb-4 md:gap-6 md:px-8 md:pt-9 md:pb-7 [@media(max-height:800px)]:md:gap-4 [@media(max-height:800px)]:md:pt-7 [@media(max-height:800px)]:md:pb-5">
        <header className="flex flex-col items-center gap-3 px-8 text-center md:gap-4 [@media(max-height:800px)]:md:gap-3">
          <h2 id="bf-plans-title" className="font-display text-[24px] leading-none font-semibold tracking-[-0.03em] text-black md:text-[34px] [@media(max-height:800px)]:md:text-[30px]">
            Black Friday Pricing
          </h2>
          <div className="flex flex-col items-center gap-2">
            <div role="radiogroup" aria-label="Billing period" className="flex rounded-full border border-black/10 bg-white p-1">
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
                      "cursor-pointer rounded-full px-4 py-1.5 text-[14px] font-medium transition-colors md:px-5",
                      active ? "bg-black text-white" : "text-black/60 hover:text-black",
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <Countdown period={period} />
          </div>
        </header>

        {/* md+: three cards side by side */}
        <div className="hidden gap-3 md:grid md:grid-cols-3">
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
          <p className="text-center text-[13px] text-black/60">
            <strong className="font-semibold text-black">{CARD[picked].credits}</strong> AI credits / month ·{" "}
            <Link href="/#compare-features" onClick={onClose} className="font-medium text-black underline underline-offset-4">
              All features
            </Link>
          </p>
          <GetButton plan={pickedPlan} onClose={onClose} />
        </div>

        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] text-black/55">
          <span>30-day money-back guarantee</span>
          {trialName && (
            <>
              <span aria-hidden className="hidden md:inline">·</span>
              <span>Your {trialName} trial work carries over</span>
            </>
          )}
          <span aria-hidden className="hidden md:inline">·</span>
          <Link href="/#compare-features" onClick={onClose} className="hidden text-black underline underline-offset-4 md:inline">
            Compare every feature
          </Link>
        </p>
      </div>
    </ModalFrame>
  );
}

/** "Up to 50% off with yearly billing · ends in 27d 11h 40m 05s", under the toggle. */
function Countdown({ period }: { period: Period }) {
  const { days, hours, minutes, seconds } = useCountdown();
  return (
    <p className="text-[13px] text-black/60 md:text-[14px]">
      <span className="font-medium text-[#b80068]">
        {PERIOD_LINE[period][0]}
        <span className="hidden sm:inline">{PERIOD_LINE[period][1]}</span>
      </span>
      <span className="hidden sm:inline"> · ends in </span>
      <span className="sm:hidden"> · </span>
      <span className="font-medium text-black tabular-nums">
        {days}d {hours}h {minutes}m <span className="hidden sm:inline">{seconds}s</span>
      </span>
    </p>
  );
}

function GetButton({ plan, onClose }: { plan: PlanColumn; onClose: () => void }) {
  return (
    <a
      href={UPGRADE_HREF}
      onClick={onClose}
      className="flex h-11 w-full shrink-0 items-center justify-center rounded-full bg-black text-[15px] font-medium text-white transition hover:bg-black/80"
    >
      Get {plan.id === "agency" ? plan.name : shortName(plan)}
    </a>
  );
}

function Price({ plan, period, size }: { plan: PlanColumn; period: Period; size: "lg" | "sm" }) {
  const p = plan.periods[period];
  const deal = p.perMonth < plan.regular;
  return (
    <p className="flex items-baseline gap-1.5">
      {/* Phone rows are narrow: the discount chip says it there */}
      {deal && size === "lg" && (
        <s className={cn("font-medium text-black/35 tabular-nums", size === "lg" ? "text-[20px]" : "text-[13px]")}>
          <span className="sr-only">Regular price </span>${plan.regular}
        </s>
      )}
      <AnimatedNumber
        value={p.perMonth}
        prefix="$"
        className={cn("font-display font-semibold tracking-[-0.03em] text-black", size === "lg" ? "text-[40px] leading-none" : "text-[22px] leading-none")}
      />
      <span className={cn("font-medium text-black/80", size === "lg" ? "text-[17px]" : "text-[12px]")}>{size === "lg" ? "/month" : "/mo"}</span>
    </p>
  );
}

/** "-50%" next to the plan name, only on discounted periods. */
function Discount({ plan, period }: { plan: PlanColumn; period: Period }) {
  const p = plan.periods[period];
  if (p.perMonth >= plan.regular || !p.discount) return null;
  return <span className="rounded-full bg-[#b80068]/10 px-2 py-0.5 text-[11px] font-semibold text-[#b80068]">-{p.discount}</span>;
}

const TrialChip = () => (
  <span className="w-fit rounded-full bg-black/[0.06] px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-black/60">Your trial</span>
);

function PlanCard({ plan, period, trial, onClose }: { plan: PlanColumn; period: Period; trial: boolean; onClose: () => void }) {
  const p = plan.periods[period];
  const hl = plan.id === HIGHLIGHT;
  const { tagline, credits, features } = CARD[plan.id];

  return (
    <article
      className={cn(
        "relative flex flex-col gap-5 rounded-[24px] p-6 [@media(max-height:800px)]:gap-3.5 [@media(max-height:800px)]:py-5",
        hl ? "border-[1.5px] border-black bg-[#f6f6f6]" : "border-[1.5px] border-transparent bg-[#ebebeb]",
      )}
    >
      {hl && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-black px-3 py-1 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap text-white uppercase">
          Best value
        </span>
      )}

      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h3 className="text-[16px] font-semibold text-black">{plan.name}</h3>
          <Discount plan={plan} period={period} />
          {trial && (
            <span className="ml-auto">
              <TrialChip />
            </span>
          )}
        </div>
        <p className="text-[14px] text-black/55 italic">{tagline}</p>
      </header>

      <div className="flex flex-col gap-2">
        <Price plan={plan} period={period} size="lg" />
        <p className="text-[13px] text-black/55">
          {p.billed}
          {p.save && <> · {p.save.toLowerCase()}</>}
        </p>
      </div>

      <GetButton plan={plan} onClose={onClose} />

      <p className={cn("rounded-xl px-4 py-3 text-[14px] [@media(max-height:800px)]:py-2 text-black/60", hl ? "bg-[#ebebeb]" : "bg-[#f6f6f6]/70")}>
        <strong className="font-semibold text-black">{credits}</strong> AI credits / month
      </p>

      <ul className="flex flex-col gap-2.5 border-t border-black/10 pt-5 [@media(max-height:800px)]:gap-2 [@media(max-height:800px)]:pt-3">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-[14px] text-black">
            <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-black">
              <Check className="size-3 text-white" strokeWidth={3} />
            </span>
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
        "relative flex w-full cursor-pointer items-center gap-3 rounded-[18px] border-[1.5px] px-3.5 py-3 text-left transition",
        selected ? "border-black bg-[#f6f6f6]" : "border-transparent bg-[#ebebeb]",
      )}
    >
      {hl && (
        <span className="absolute -top-2.5 right-3 rounded-full bg-black px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-white uppercase">
          Best value
        </span>
      )}
      <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border-2", selected ? "border-black" : "border-black/25")}>
        {selected && <span className="size-2.5 rounded-full bg-black" />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-1.5">
          <span className="text-[15px] font-semibold whitespace-nowrap text-black">{plan.name}</span>
          <Discount plan={plan} period={period} />
        </span>
        {trial ? <TrialChip /> : <span className="truncate text-[12px] text-black/55">{plan.periods[period].billed}</span>}
      </span>
      <Price plan={plan} period={period} size="sm" />
    </button>
  );
}
