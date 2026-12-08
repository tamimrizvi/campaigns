"use client";
/* eslint-disable @next/next/no-img-element */
import { createContext, useContext, useState } from "react";
import { Sparkles } from "lucide-react";

import {
  AccountStepper,
  PERIODS,
  PLANS,
  type Period,
  type Plan,
  type Quota,
} from "@/components/pricingPlans";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";
import { useVariants, type UserPlan } from "@/lib/variants";
import { ModalFrame } from "./UpgradeModals";
import { openCheckout, toCheckoutPlan } from "@/lib/checkout";
import { useAgencyAccounts } from "@/components/Pricing";
import {
  AGENCY_ACCOUNTS,
  agencyAddOn,
} from "@/components/dashboard/bf/StandardUpgrade";
import type { PeriodPrice } from "@/components/pricingPlans";

// First-session modal for every active trial: all three plans at Black Friday prices. The cards
// read the landing pricing section's plan data (prices, quotas, the social-account stepper), so
// the two always match. A sleek layout with Black Friday named in the title, in two tones: light
// (the landing pricing colours) and dark (the campaign's black and magenta). It doesn't push the
// plan they're trying; the highlighted landing card (Agency Unlimited) is the "Best value".
// Sized to fit the screen without scrolling: three cards from md up, a compact plan picker on
// phones. Vertical spacing grows with screen height from the tight values at 720px (clamp), and
// the [@media(max-height:920px)] classes drop the taglines on short laptop screens.

const P = "/assets/pricing";

// [headline, rest]; phones show only the headline so the line fits.
const PERIOD_LINE: Record<Period, [string, string]> = {
  yearly: ["Up to 50% off", " with yearly billing"],
  quarterly: ["Up to 35% off", " with quarterly billing"],
  monthly: ["Save up to 50%", " with yearly billing"],
};

const TRIAL_PLAN: Partial<Record<UserPlan, string>> = {
  "trial-standard": "standard",
  "trial-advanced": "advanced",
  "trial-agency": "agency-unlimited",
};

const HIGHLIGHT = PLANS.find((p) => p.highlighted)?.id ?? "agency-unlimited";

const shortName = (plan: Plan) =>
  plan.highlighted ? plan.name : plan.name.split(" ")[0];

/* ------------------------------------------------------------------ */
/* Tones                                                               */
/* ------------------------------------------------------------------ */

const LIGHT = {
  dark: false,
  title: "text-black",
  strong: "text-black",
  body: "text-[#344054]",
  muted: "text-[#707070]",
  per: "text-[#848484]",
  pink: "text-[#b80068]",
  strike: "text-[rgba(183,10,13,0.5)]",
  toggle: "border-[#dfe3e8] bg-[#f3f4f6]",
  toggleOn: "bg-white text-[#1d6fdf] shadow-[0px_2px_4px_rgba(16,24,40,0.08)]",
  toggleOff: "text-[#5b6473] hover:bg-white/60",
  card: "border border-[#e6e8ee] bg-[#f7f7f7]",
  cardHl: "border-2 border-[#98085a] bg-[#f2ebef]",
  button: "border border-[#c3c3c3] bg-[#e7e7e7] text-black hover:bg-[#dedede]",
  chip: "bg-[rgba(159,212,248,0.3)] text-[#0061a2]",
  trial: "bg-black/[0.06] text-black/60",
  credits: "bg-white",
  divider: "border-black/10",
  icon: "",
  row: "border-[#e6e8ee] bg-[#f7f7f7]",
  rowOn: "border-[#1d6fdf] bg-white",
  rowHlOn: "border-[#98085a] bg-[#f2ebef]",
  radio: "border-[#c3c3c3]",
  radioOn: "border-[#1d6fdf]",
  dotOn: "bg-[#1d6fdf]",
  radioHl: "border-[#98085a]",
  dotHl: "bg-[#98085a]",
};

type Tone = typeof LIGHT;

// Black panel, magenta glow and pink accents, like the dashboard's Black Friday cards.
const DARK: Tone = {
  dark: true,
  title: "text-white",
  strong: "text-white",
  body: "text-white/75",
  muted: "text-white/55",
  per: "text-white/55",
  pink: "text-[#fcb5dd]",
  strike: "text-[rgba(252,181,221,0.5)]",
  toggle: "border-white/10 bg-white/10",
  toggleOn: "bg-white text-[#0f0f0f]",
  toggleOff: "text-white/70 hover:text-white",
  card: "border border-[#303030] bg-[#1b1b1b]",
  cardHl:
    "border-2 border-[#cb0976] bg-[linear-gradient(180deg,#3c0022_0%,#1b1b1b_55%)] shadow-[0_0_40px_rgba(203,9,118,0.25)]",
  button: "border border-white/20 bg-white/5 text-white hover:bg-white/10",
  chip: "bg-[#0099ff]/15 text-[#7cc4ff]",
  trial: "bg-white/10 text-white/70",
  credits: "bg-white/[0.06]",
  divider: "border-white/10",
  // The landing icons are dark ink; flip them to white.
  icon: "invert",
  row: "border-[#303030] bg-[#1b1b1b]",
  rowOn: "border-white bg-[#1b1b1b]",
  rowHlOn: "border-[#cb0976] bg-[#2a0a1c]",
  radio: "border-white/30",
  radioOn: "border-white",
  dotOn: "bg-white",
  radioHl: "border-[#ee0086]",
  dotHl: "bg-[#ee0086]",
};

const ToneCtx = createContext<Tone>(LIGHT);
/** The tag on the plan they're on: "Your trial", or "Reactivate plan" (cancel scheduled). */
const TagCtx = createContext("Your trial");
const useTone = () => useContext(ToneCtx);

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

/**
 * `note`: a line under the heading. `reactivate`: the plan card id a cancel-scheduled member is on
 * (tagged "Reactivate plan" in place of the trial's "Your trial").
 */
export function BfPlansModal({
  onClose,
  tone = "light",
  note,
  reactivate,
}: {
  onClose: () => void;
  tone?: "light" | "dark";
  note?: string;
  reactivate?: string;
}) {
  const { user, setPaywallOpen } = useVariants();
  const [period, setPeriod] = useState<Period>("yearly");
  // "All features" / "Compare every feature": the full paywall, in place of this modal.
  const openPaywall = () => {
    onClose();
    setPaywallOpen(true);
  };
  // Phones: one plan picked at a time, best value first.
  const [picked, setPicked] = useState(reactivate ?? HIGHLIGHT);
  const trialPlan = reactivate ?? TRIAL_PLAN[user.plan];
  const trialName = reactivate
    ? undefined
    : PLANS.find((p) => p.id === trialPlan)?.name;
  const pickedPlan = PLANS.find((p) => p.id === picked)!;
  const t = tone === "dark" ? DARK : LIGHT;

  return (
    <ToneCtx.Provider value={t}>
      <TagCtx.Provider value={reactivate ? "Reactivate plan" : "Your trial"}>
        <ModalFrame
          labelId="bf-plans-title"
          onClose={onClose}
          tone={tone}
          className="font-scope-dm max-w-[1120px] overflow-hidden"
          closeClassName="top-2.5 right-3 size-8 bg-transparent md:top-5 md:right-5 md:size-9"
        >
          {t.dark && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <img
                src="/assets/paywall/glow.svg"
                alt=""
                className="absolute -top-[340px] left-1/2 w-[1400px] max-w-none -translate-x-1/2 opacity-60"
              />
            </div>
          )}
          <div className="relative flex flex-col gap-3 px-5 pt-4 pb-4 md:gap-[clamp(16px,calc(16px_+_(100vh_-_720px)_*_0.06),36px)] md:px-10 md:pt-[clamp(24px,calc(24px_+_(100vh_-_720px)_*_0.06),52px)] md:pb-[clamp(20px,calc(20px_+_(100vh_-_720px)_*_0.05),36px)]">
            <header className="flex flex-col items-center gap-3 px-8 text-center md:gap-[clamp(12px,calc(12px_+_(100vh_-_720px)_*_0.03),20px)]">
              <h2
                id="bf-plans-title"
                className={cn(
                  "font-display text-[22px] leading-[1.15] font-semibold text-balance md:leading-none tracking-[-0.03em] md:text-[34px] [@media(max-height:920px)]:md:text-[26px]",
                  t.title,
                )}
              >
                Cyber Monday:{" "}
                <span
                  className={
                    t.dark
                      ? "text-[#fcb5dd]"
                      : "bg-gradient-to-r from-[#950054] to-[#ee0086] bg-clip-text text-transparent"
                  }
                >
                  our lowest prices ever
                </span>
              </h2>
              {note && (
                <p
                  className={cn(
                    "-mt-1 text-[13px]",
                    t.dark ? "text-white/60" : "text-[#5b6473]",
                  )}
                >
                  {note}
                </p>
              )}
              <div className="flex flex-col items-center gap-2 md:gap-2.5">
                <Countdown period={period} />
                <div
                  role="radiogroup"
                  aria-label="Billing period"
                  className={cn("flex rounded-full border p-0.5", t.toggle)}
                >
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
                          "flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[14px] font-semibold transition-colors",
                          active ? t.toggleOn : t.toggleOff,
                        )}
                      >
                        {p.label}
                        {/* Phones: each plan row shows its own discount */}
                        {p.badge && (
                          <span
                            className={cn(
                              "hidden rounded-[8px] px-1.5 py-0.5 text-[11px] font-semibold text-white italic md:inline",
                              p.badgeClass,
                            )}
                          >
                            {p.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </header>

            {/* md+: three cards side by side */}
            <div className="hidden gap-5 md:grid md:grid-cols-3">
              {PLANS.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  period={period}
                  trial={plan.id === trialPlan}
                  onClose={onClose}
                />
              ))}
            </div>

            {/* Phones: pick a plan, one button */}
            <div className="flex flex-col gap-2.5 md:hidden">
              <div
                role="radiogroup"
                aria-label="Plan"
                className="flex flex-col gap-2 pt-1"
              >
                {[...PLANS]
                  .sort(
                    (a, b) =>
                      Number(b.id === HIGHLIGHT) - Number(a.id === HIGHLIGHT),
                  )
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
              {/* The picked plan's social accounts (stepper on Agency, like the landing card) */}
              <ul className="flex justify-center">
                <QuotaLine key={picked} quota={pickedPlan.quotas[0]} />
              </ul>
              <p
                className={cn(
                  "-mt-1 flex items-center justify-center gap-1.5 text-[13px]",
                  t.body,
                )}
              >
                <SparkleIcon className="size-3.5" />
                <strong className={cn("font-semibold", t.strong)}>
                  {pickedPlan.credits}
                </strong>{" "}
                AI credits / month ·{" "}
                <button
                  type="button"
                  onClick={openPaywall}
                  className={cn(
                    "cursor-pointer font-medium underline underline-offset-4",
                    t.strong,
                  )}
                >
                  All features
                </button>
              </p>
              <GetButton plan={pickedPlan} period={period} onClose={onClose} />
            </div>

            <p
              className={cn(
                "flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px]",
                t.muted,
              )}
            >
              <span>30-day money-back guarantee</span>
              {trialName && (
                <>
                  <span aria-hidden className="hidden md:inline">
                    ·
                  </span>
                  <span>Your {trialName} trial work carries over</span>
                </>
              )}
              <span aria-hidden className="hidden md:inline">
                ·
              </span>
              <button
                type="button"
                onClick={openPaywall}
                className={cn(
                  "cursor-pointer hidden underline underline-offset-4 md:inline",
                  t.strong,
                )}
              >
                Compare every feature
              </button>
            </p>
          </div>
        </ModalFrame>
      </TagCtx.Provider>
    </ToneCtx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

/** "Up to 50% off with yearly billing · ends in 27d 11h 40m 05s", above the toggle. */
function Countdown({ period }: { period: Period }) {
  const t = useTone();
  const { days, hours, minutes, seconds } = useCountdown();
  return (
    <p className={cn("text-[13px] md:text-[14px]", t.muted)}>
      <span className={cn("font-medium", t.pink)}>
        {PERIOD_LINE[period][0]}
        <span className="hidden sm:inline">{PERIOD_LINE[period][1]}</span>
      </span>
      <span className="hidden sm:inline"> · ends in </span>
      <span className="sm:hidden"> · </span>
      <span className={cn("font-medium tabular-nums", t.strong)}>
        {days}d {hours}h {minutes}m{" "}
        <span className="hidden sm:inline">{seconds}s</span>
      </span>
    </p>
  );
}

/** The landing page's sparkle on light; a pink icon on dark. */
function SparkleIcon({ className }: { className?: string }) {
  const t = useTone();
  return t.dark ? (
    <Sparkles className={cn("text-[#fcb5dd]", className)} />
  ) : (
    <img src={`${P}/sparkle.svg`} alt="" aria-hidden className={className} />
  );
}

/** Same label and gift icon as the landing card's button. */
function GetButton({
  plan,
  period,
  onClose,
  extra = 0,
}: {
  plan: Plan;
  period: Period;
  onClose: () => void;
  /** Extra social accounts picked on Agency Unlimited. */
  extra?: number;
}) {
  const t = useTone();
  const hl = plan.id === HIGHLIGHT;
  // Cancel scheduled: the plan they're on brings their subscription back.
  const reactivating =
    useContext(TagCtx) === "Reactivate plan" && plan.id === "standard";
  const label = reactivating
    ? "Reactivate my current plan"
    : period === "monthly"
      ? `Get ${shortName(plan)}`
      : (plan.prices[period].cta ?? plan.cta);
  return (
    <button
      type="button"
      onClick={() => {
        onClose();
        openCheckout({
          plan: toCheckoutPlan(plan.id),
          period,
          addOn: agencyAddOn(extra),
        });
      }}
      className={cn(
        "flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full text-[15px] font-medium transition",
        hl
          ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-white hover:brightness-110"
          : t.button,
      )}
    >
      {period !== "monthly" && (
        <img
          src={`${P}/${hl || t.dark ? "gift-white" : "gift-dark"}.svg`}
          alt=""
          aria-hidden
          className="size-5"
        />
      )}
      {label}
    </button>
  );
}

function Price({
  plan,
  period,
  size,
  price,
}: {
  plan: Plan;
  period: Period;
  size: "lg" | "sm";
  /** The price with extra accounts on it, in place of the plan's own. */
  price?: PeriodPrice;
}) {
  const t = useTone();
  const p = price ?? plan.prices[period];
  return (
    <p className="flex items-baseline gap-1.5">
      {/* Phone rows are narrow: the discount chip says it there */}
      {p.oldPrice !== undefined && size === "lg" && (
        <s className={cn("text-[20px] font-medium tabular-nums", t.strike)}>
          <span className="sr-only">Regular price </span>${p.oldPrice}
        </s>
      )}
      {/* data-deal-price: the highlighted plan's price, which the Cyber Monday themes light up
          (cyber.css). A wrapper, so it doesn't fight the number's own count animation. */}
      <span data-deal-price={plan.id === HIGHLIGHT ? "" : undefined}>
        <AnimatedNumber
          value={p.price}
          prefix="$"
          className={cn(
            "font-bold tracking-[-0.03em]",
            t.strong,
            size === "lg"
              ? "text-[40px] leading-none"
              : "text-[22px] leading-none",
          )}
        />
      </span>
      <span
        className={cn(
          "font-medium",
          t.per,
          size === "lg" ? "text-[17px]" : "text-[12px]",
        )}
      >
        {size === "lg" ? "/month" : "/mo"}
      </span>
    </p>
  );
}

/** "-50%" next to the plan name, only on discounted periods. */
function Discount({ plan, period }: { plan: Plan; period: Period }) {
  const t = useTone();
  const d = plan.prices[period].discount;
  if (!d) return null;
  return (
    <span
      className={cn(
        "rounded-[8px] px-2 py-1 text-[11px] leading-none font-semibold italic",
        plan.id === HIGHLIGHT
          ? "bg-gradient-to-r from-[#0099ff] to-[#086eb1] text-white"
          : t.chip,
      )}
    >
      {d}
    </span>
  );
}

function TrialChip() {
  const t = useTone();
  const label = useContext(TagCtx);
  return (
    <span
      className={cn(
        "w-fit rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        t.trial,
      )}
    >
      {label}
    </span>
  );
}

/** One quota line from the landing card: icon, text, and the stepper where the card has one. */
function QuotaLine({
  quota,
  accounts,
}: {
  quota: Quota;
  /** Agency Unlimited: the card prices the accounts picked. */
  accounts?: { value: number; onChange: (n: number) => void };
}) {
  const t = useTone();
  return (
    <li
      className={cn(
        "flex items-center gap-2 text-[14px] leading-5 font-medium",
        t.strong,
      )}
    >
      <span className="flex size-[18px] shrink-0 items-center justify-center">
        <img
          src={quota.icon}
          alt=""
          aria-hidden
          className={cn("size-4", t.icon)}
        />
      </span>
      {quota.kind === "stepper" ? (
        <>
          <AccountStepper
            initial={quota.initial}
            label={quota.text}
            compact
            dark={t.dark}
            {...(accounts
              ? { ...accounts, min: AGENCY_ACCOUNTS, max: 9999 }
              : {})}
          />
          <span>{quota.text}</span>
        </>
      ) : (
        <span>
          {quota.strong && (
            <strong className="font-bold">{quota.strong}</strong>
          )}
          {quota.text}
        </span>
      )}
    </li>
  );
}

function PlanCard({
  plan,
  period,
  trial,
  onClose,
}: {
  plan: Plan;
  period: Period;
  trial: boolean;
  onClose: () => void;
}) {
  const t = useTone();
  const hl = plan.id === HIGHLIGHT;
  // Agency Unlimited: its accounts stepper (in the quotas) prices the accounts picked.
  const a = useAgencyAccounts(plan, period);
  const p = a.price;

  return (
    <article
      className={cn(
        "relative flex flex-col rounded-[24px] px-7 gap-[clamp(10px,calc(10px_+_(100vh_-_720px)_*_0.05),26px)] py-[clamp(14px,calc(14px_+_(100vh_-_720px)_*_0.04),30px)]",
        hl ? t.cardHl : t.card,
      )}
    >
      {hl && plan.ribbon && (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-[10px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-white italic">
          {/* Monthly is full price, so it can't be the lowest price ever */}
          Best value{period !== "monthly" && ` · ${plan.ribbon}`}
        </span>
      )}

      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h3 className={cn("text-[18px] font-bold", t.strong)}>{plan.name}</h3>
          <Discount plan={plan} period={period} />
          {trial && (
            <span className="ml-auto">
              <TrialChip />
            </span>
          )}
        </div>
        <p
          className={cn(
            "text-[14px] [@media(max-height:920px)]:hidden",
            t.muted,
          )}
        >
          {plan.tagline}
        </p>
      </header>

      <div className="flex flex-col gap-2 [@media(max-height:920px)]:gap-1">
        <Price plan={plan} period={period} size="lg" price={p} />
        <p className={cn("text-[13px]", t.muted)}>{p.billed}</p>
      </div>

      {/* "save $X" sits under the button, as on the landing card. The line keeps its height on
          monthly (no saving) so the cards don't jump when switching period. */}
      <div className="flex flex-col items-center gap-1.5 [@media(max-height:920px)]:gap-1">
        <GetButton
          plan={plan}
          period={period}
          onClose={onClose}
          extra={a.extra}
        />
        <p className="h-5 text-[14px] leading-5 font-semibold [@media(max-height:920px)]:h-4 [@media(max-height:920px)]:text-[13px] [@media(max-height:920px)]:leading-4">
          {p.saved && <span className="text-shimmer">{p.saved}</span>}
        </p>
      </div>

      {/* Quotas and AI credits, straight from the landing card */}
      <ul
        className={cn(
          "flex flex-col border-t gap-[clamp(8px,calc(8px_+_(100vh_-_720px)_*_0.03),16px)] pt-[clamp(12px,calc(12px_+_(100vh_-_720px)_*_0.03),24px)]",
          t.divider,
        )}
      >
        {plan.quotas.map((q) => (
          <QuotaLine
            key={q.icon + q.text + ("strong" in q ? q.strong : "")}
            quota={q}
            accounts={
              a.agency && q.kind === "stepper"
                ? { value: a.accounts, onChange: a.setAccounts }
                : undefined
            }
          />
        ))}
        <li
          className={cn(
            "flex items-center gap-2 text-[14px] leading-5",
            t.body,
          )}
        >
          <span className="flex size-[18px] shrink-0 items-center justify-center">
            <SparkleIcon className="size-4" />
          </span>
          <span>
            <strong className={cn("font-bold", t.strong)}>
              {plan.credits}
            </strong>{" "}
            AI credits / month
          </span>
        </li>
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
  plan: Plan;
  period: Period;
  trial: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = useTone();
  const hl = plan.id === HIGHLIGHT;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "relative flex w-full cursor-pointer items-center gap-3 rounded-[18px] border-[1.5px] px-3.5 py-2.5 text-left transition",
        selected ? (hl ? t.rowHlOn : t.rowOn) : t.row,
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
          selected ? (hl ? t.radioHl : t.radioOn) : t.radio,
        )}
      >
        {selected && (
          <span
            className={cn("size-2.5 rounded-full", hl ? t.dotHl : t.dotOn)}
          />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-1.5">
          <span
            className={cn("text-[15px] font-bold whitespace-nowrap", t.strong)}
          >
            {plan.name}
          </span>
          <Discount plan={plan} period={period} />
        </span>
        {trial ? (
          <TrialChip />
        ) : (
          <span className={cn("truncate text-[12px]", t.muted)}>
            {plan.prices[period].billed}
          </span>
        )}
      </span>
      <Price plan={plan} period={period} size="sm" />
    </button>
  );
}
