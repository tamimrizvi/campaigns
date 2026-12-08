"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useId, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronRight,
  Code,
  Copy,
  Crown,
  Ellipsis,
  ExternalLink,
  GitBranch,
  Images,
  Minus,
  Plus,
  KeyRound,
  MoreVertical,
  RotateCcw,
  Stamp,
  Terminal,
  Bot,
  TriangleAlert,
  X,
  Check,
} from "lucide-react";

import { DealModalView } from "@/components/modals/DealModal";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { openCheckout } from "@/lib/checkout";
import { cents, cn } from "@/lib/utils";
import { useChoice, useVariants, userKey } from "@/lib/variants";
import { claimArrival, type ArrivalMode } from "../bf/arrival";
import { BannerCountdown, BannerGlows } from "../bf/BlackFriday";
import PastDue, { Banner as PastDueBanner, BannerButton } from "../PastDue";
import { introContent } from "../bf/intro";
import {
  API_INTRO,
  API_OFFERS,
  API_PAST_DUE_INTRO,
  API_TRIAL_INTRO,
  PLAN_ENDS,
  apiOffersFor,
  type ApiOffer,
} from "../bf/segments";
import { BfSnackbar } from "../bf/Snackbar";
import { AddOnsModal } from "../bf/AddOns";
import type { LimitId } from "../bf/segments";
import ApiBillingPage from "./ApiBillingPage";
import { Frame, OfferTimer, PINK_BUTTON } from "../bf/StandardUpgrade";

// The Social Media API plan's own dashboard (API key, docs, CLI), with its Black Friday
// touchpoints: the top banner, Upgrade in the header, the first-session announcement, the
// returning-session snackbar and the API upgrade modal. API Black Friday is longer billing only:
// monthly → quarterly or yearly, quarterly → yearly; yearly members see none of it.
// States: cancel scheduled keeps the same offers, worded as keeping the plan before it ends;
// past due swaps the banner for "payment failed" with yearly at half price through checkout (or
// update the card), and opens with that as the first-session announcement. Paused, churned and
// ended trials don't get this dashboard at all (see ApiStates).

const ARRIVAL_DELAY_MS = 1500;

function useApiOffers() {
  const { user } = useVariants();
  // API trials see every period; paid members only the longer ones.
  return apiOffersFor(user.plan === "trial-api" ? "monthly" : user.billing);
}

export default function ApiDashboard() {
  const offers = useApiOffers();
  const deal = offers.length > 0;
  const { dashView, user } = useVariants();
  const pastDue = user.plan === "api" && user.status === "past-due";

  return (
    <div className="flex min-h-svh bg-[#f4f6f9] font-sans text-[#1f2937]">
      <ApiSidebar />
      <main className="min-w-0 flex-1">
        {pastDue ? (
          <ApiPastDueBanner />
        ) : deal ? (
          <ApiBfBanner />
        ) : (
          <ApiPlanBanner />
        )}
        {dashView === "billing" ? (
          <ApiBillingPage />
        ) : (
          <div className="mx-auto flex max-w-[884px] flex-col gap-4 px-4 pt-5 pb-24 md:px-6">
            <HeaderCard deal={deal && !pastDue} />
            <Card className="py-3">
              <Tabs items={["API", "Webhooks"]} />
            </Card>
            <KeyCard />
            <DocsCard />
          </div>
        )}
      </main>
      <ApiSurfaces />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Black Friday                                                        */
/* ------------------------------------------------------------------ */

/**
 * A past-due API plan: the same screen a past-due app plan lands on (Manage Workspaces, with the
 * payment-failed banner across the top and the first-session announcement), with the API's own
 * banner and announcement, so the offer is the API's.
 */
export function ApiPastDue() {
  return <PastDue banner={<ApiPastDueBanner />} intro={<ApiSurfaces />} />;
}

/** Past due: the failed payment and the way back, in place of the Black Friday strip. */
function ApiPastDueBanner() {
  const { user, setUser } = useVariants();
  const offers = useApiOffers();
  const updateCard = () => setUser({ ...user, status: "active" });
  const text =
    "min-w-0 text-[13px] leading-4 sm:text-base sm:leading-normal lg:whitespace-nowrap";

  // Yearly: no Black Friday on the API, so it's just the card.
  if (!offers.length)
    return (
      <PastDueBanner tone="alert">
        <p className={text}>
          <span className="font-bold">
            Your last payment didn’t go through.
          </span>{" "}
          Update your card to keep your API key working.
        </p>
        <BannerButton onClick={updateCard}>Update card</BannerButton>
      </PastDueBanner>
    );
  return (
    <PastDueBanner tone="deal">
      <p className={text}>
        <span className="font-bold">Payment failed.</span> Restart the API
        yearly for <span className="font-bold">50% off your first year</span>{" "}
        <span className="text-white/75">
          or{" "}
          <button
            type="button"
            onClick={updateCard}
            className="cursor-pointer underline underline-offset-2 hover:text-white"
          >
            update your card
          </button>
        </span>
      </p>
      <BannerButton
        onClick={() => openCheckout({ plan: "api", period: "yearly" })}
      >
        Restart at 50% off
      </BannerButton>
    </PastDueBanner>
  );
}

/** The top strip for monthly and quarterly API members, like the app's Black Friday banner. */
function ApiBfBanner() {
  const { user, setSurface } = useVariants();
  const trial = user.plan === "trial-api";
  const cancelling = !trial && user.status === "cancel-scheduled";
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  return (
    <div className="drop-in relative z-20 flex items-center justify-center overflow-hidden bg-[#b80068] py-1.5 pr-10 pl-3 text-white sm:px-12">
      <BannerGlows />
      <div className="relative flex min-w-0 items-center gap-3 md:gap-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/assets/banner/hourglass.svg"
            alt=""
            aria-hidden
            className="banner-hourglass hidden size-6 shrink-0 sm:block"
          />
          <BannerCountdown className="hidden sm:flex" />
          <p className="min-w-0 text-[13px] leading-4 tracking-[0.3px] sm:text-base sm:leading-normal sm:tracking-[0.48px] lg:whitespace-nowrap">
            <span className="font-bold">Cyber Monday:</span>{" "}
            {trial ? (
              <>
                keep the API after your trial for{" "}
                <span className="font-bold">up to 50% off</span>
              </>
            ) : cancelling ? (
              <>
                keep the API for <span className="font-bold">50% off</span>{" "}
                before your plan ends {PLAN_ENDS}
              </>
            ) : (
              <>
                go yearly and save{" "}
                <span className="font-bold">50% on the API</span>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSurface({ kind: "upgrade" })}
          className="banner-cta relative shrink-0 cursor-pointer overflow-hidden rounded-full bg-white px-3 py-1 text-[13px] font-medium tracking-[0.48px] whitespace-nowrap text-black transition hover:bg-[#fdf1f7] sm:px-4 sm:py-1.5 sm:text-base"
        >
          Claim now
        </button>
      </div>
      <button
        type="button"
        onClick={() => setClosed(true)}
        aria-label="Close banner"
        className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white sm:right-3"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/** First session: the announcement; later sessions: the snackbar. Both open the upgrade modal. */
function ApiSurfaces() {
  const { user, surface, setSurface, sessionReplay } = useVariants();
  const offers = useApiOffers();
  const mode = useChoice("session") as ArrivalMode;
  const key = userKey(user);

  useEffect(() => {
    if (!offers.length) return;
    const t = setTimeout(() => {
      const kind = claimArrival(key, mode);
      if (kind) setSurface({ kind });
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(t);
    // `offers` follows the billing period, which the key covers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, mode, sessionReplay, setSurface]);

  const close = () => setSurface(null);
  // Limits work on every billing period (a purchase, not a Black Friday nudge).
  if (surface?.kind === "limit")
    return (
      <AddOnsModal
        plan="api"
        billing={user.billing}
        limit={(surface.limit.replace("topup:", "") || "requests") as LimitId}
        reached={!surface.limit.startsWith("topup:")}
        onClose={close}
      />
    );
  const trial = user.plan === "trial-api";
  if (!surface || !offers.length || (!trial && user.billing === "yearly"))
    return null;
  // Past due: only the first-session announcement, and its button goes to checkout (new card).
  if (!trial && user.status === "past-due")
    return surface.kind === "intro" ? (
      <DealModalView
        content={{
          ...introContent(API_PAST_DUE_INTRO, () =>
            openCheckout({ plan: "api", period: "yearly" }),
          ),
          badges: ["Payment failed"],
          title: "Your last payment didn’t go through.",
          dismissLabel: "Not now",
        }}
        labelId="api-intro-title"
        onClose={close}
        sheet
      />
    ) : null;
  const cancelling = !trial && user.status === "cancel-scheduled";
  const paidIntro = API_INTRO[user.billing as "monthly" | "quarterly"];
  if (surface.kind === "intro")
    return (
      <DealModalView
        content={introContent(
          trial
            ? API_TRIAL_INTRO
            : cancelling
              ? {
                  ...paidIntro,
                  line2: `Keep the API, [${user.billing === "monthly" ? "up to 50% off" : "half price"}].`,
                }
              : paidIntro,
          () => setSurface({ kind: "upgrade" }),
        )}
        labelId="api-intro-title"
        onClose={close}
        sheet
      />
    );
  if (surface.kind === "snackbar")
    return (
      <BfSnackbar
        onClaim={() => setSurface({ kind: "upgrade" })}
        onClose={close}
      />
    );
  if (surface.kind === "upgrade")
    return trial ? (
      <ApiPlansModal onClose={close} />
    ) : (
      <ApiUpgradeModal offers={offers} onClose={close} />
    );
  return null;
}

/**
 * Same API, longer billing. Monthly members pick yearly (preselected, 50% off) or quarterly
 * (30% off); quarterly members get yearly. Light, like the other upgrade modals; the picked row
 * in the campaign's magenta. Members have a card on file, so it upgrades at once.
 */
function ApiUpgradeModal({
  offers,
  onClose,
}: {
  offers: ApiOffer[];
  onClose: () => void;
}) {
  const { user } = useVariants();
  const [period, setPeriod] = useState<ApiOffer["period"]>("yearly");
  const offer = offers.find((o) => o.period === period) ?? offers[0];
  const first =
    offer.period === "yearly" ? "your first year" : "your first quarter";
  // More requests and accounts on top of the plan; the discount covers the whole price.
  const [steps, setSteps] = useState(0);
  const [seats, setSeats] = useState(0);
  const extrasMonthly =
    steps * API_SIZE.requests.monthly + seats * API_SIZE.accounts.monthly;
  const pctOf = (o: ApiOffer) => parseInt(o.discount, 10) / 100;
  const extrasName = [
    steps > 0 &&
      `${(steps * API_SIZE.requests.step).toLocaleString("en-US")} extra API requests`,
    seats > 0 && `${seats} extra social account${seats === 1 ? "" : "s"}`,
  ]
    .filter(Boolean)
    .join(" and ");
  const saved =
    offer.save +
    Math.round(
      extrasMonthly * pctOf(offer) * (offer.period === "yearly" ? 12 : 3),
    );

  return (
    <Frame
      labelId="api-upgrade-title"
      onClose={onClose}
      width="max-w-[520px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="flex flex-col gap-5 px-5 pt-6 pb-5 md:px-7 md:pt-7 md:pb-6">
        <header className="flex flex-col gap-3 pr-8">
          <span className="flex items-center gap-2.5">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#f2f2f2] text-[#0d0f15]">
              <Code className="size-6" strokeWidth={1.75} />
            </span>
            <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-[12px] font-semibold text-white italic">
              Cyber Monday offer
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <h2
              id="api-upgrade-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              <span className="block">
                {user.billing === "monthly"
                  ? "Same API, for less."
                  : "Go yearly on the API."}
              </span>
              <span key={offer.period} className="swap-in block text-[#9d1462]">
                {offer.discount === "50%"
                  ? `Half price, ${first}.`
                  : `${offer.discount} off ${first}.`}
              </span>
            </h2>
            <p className="text-[14px] leading-5 tracking-[-0.01em] text-[#5b6473]">
              Switch your billing and keep everything: your key, webhooks and
              integrations keep working.
            </p>
          </div>
        </header>

        {/* The billing periods on offer */}
        <div
          role="radiogroup"
          aria-label="Billing"
          className="flex flex-col gap-2"
        >
          {offers.map((o) => {
            const on = o.period === offer.period;
            return (
              <button
                key={o.period}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setPeriod(o.period)}
                className={cn(
                  "flex w-full cursor-pointer flex-col gap-1.5 rounded-[16px] border px-3.5 py-2.5 text-left transition",
                  on
                    ? "border-[#f3c4de] bg-[#fbeef4] shadow-[0_2px_8px_rgba(184,0,104,0.08)]"
                    : "border-[#ececf0] bg-white hover:border-[#d0d4da]",
                )}
              >
                <span className="flex w-full items-center gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px]",
                      on ? "border-[#b80068]" : "border-[#c3c3c3]",
                    )}
                  >
                    {on && (
                      <span className="size-2 rounded-full bg-[#b80068]" />
                    )}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="text-[14px] font-semibold text-black">
                        {o.period === "yearly" ? "Yearly" : "Quarterly"}
                      </span>
                      <span
                        className={cn(
                          "rounded-[8px] px-1.5 py-0.5 text-[11px] leading-none font-semibold text-white italic",
                          o.period === "yearly"
                            ? "bg-gradient-to-r from-[#950054] to-[#ee0086]"
                            : "bg-gradient-to-r from-[#0099ff] to-[#086eb1]",
                        )}
                      >
                        -{o.discount}
                      </span>
                    </span>
                    <span className="text-[12px] text-[#707070] tabular-nums">
                      {extrasMonthly > 0
                        ? `$${o.perMonth} plan + $${cents(extrasMonthly * (1 - pctOf(o)))} extras a month`
                        : o.billed}
                    </span>
                  </span>
                  <span className="flex flex-col items-end">
                    <s className="text-[12px] text-[rgba(183,10,13,0.5)] tabular-nums">
                      ${o.regular + extrasMonthly}
                    </s>
                    <span className="flex items-baseline text-[20px] leading-none font-semibold text-black tabular-nums">
                      <AnimatedNumber
                        value={o.perMonth + extrasMonthly * (1 - pctOf(o))}
                        prefix="$"
                      />
                      <span className="text-[12px] font-medium text-[#848484]">
                        /mo
                      </span>
                    </span>
                  </span>
                </span>
                {o.period === "yearly" && (
                  <span className="w-full rounded-[6px] bg-[#d5e6fa] px-3.5 py-1 text-[11px] font-medium text-[#1b4d8a]">
                    Our lowest API price ever
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* How big: more requests and more accounts, side by side under the billing periods */}
        <div className="grid grid-cols-2 gap-2">
          <SizeStepper
            label="API requests"
            included={API_SIZE.requests.included}
            step={API_SIZE.requests.step}
            monthly={API_SIZE.requests.monthly}
            each="per 1,000"
            max={
              (API_SIZE.requests.max - API_SIZE.requests.included) /
              API_SIZE.requests.step
            }
            value={steps}
            onChange={setSteps}
          />
          <SizeStepper
            label="Social accounts"
            included={API_SIZE.accounts.included}
            step={1}
            monthly={API_SIZE.accounts.monthly}
            each="each"
            max={API_SIZE.accounts.max - API_SIZE.accounts.included}
            value={seats}
            onChange={setSeats}
          />
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              openCheckout({
                plan: "api",
                period: offer.period,
                addOn:
                  extrasMonthly > 0
                    ? {
                        name: extrasName,
                        monthly: extrasMonthly,
                        discounted: true,
                        line: `Your ${extrasName} are ready to use.`,
                      }
                    : undefined,
              });
            }}
            className={cn(
              "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition",
              PINK_BUTTON,
            )}
          >
            Switch to {offer.period}
            <ArrowRight className="size-4" />
          </button>
          <p
            key={offer.period}
            className="text-shimmer text-[13px] font-semibold"
          >
            save ${saved.toLocaleString("en-US")} on {first}
          </p>
        </div>
        <OfferTimer inline className="justify-center" />
      </div>
    </Frame>
  );
}

/** Everything the API plan includes: the same on every billing period. */
const API_INCLUDES = [
  "3,000 API requests a month",
  "1 workspace & 1 user",
  "15 GB media storage",
  "Dedicated API dashboard & request logs",
  "Zapier, Make, n8n, Pabbly",
  "Usage alerts at 80% & 90%",
];

const API_SCHEDULES: {
  period: "monthly" | "quarterly" | "yearly";
  label: string;
  perMonth: number;
  billed: string;
  offer?: ApiOffer;
}[] = [
  {
    period: "monthly",
    label: "Monthly",
    perMonth: 19,
    billed: "$19 billed monthly",
  },
  {
    period: "quarterly",
    label: "Quarterly",
    perMonth: API_OFFERS.quarterly.perMonth,
    billed: API_OFFERS.quarterly.billed,
    offer: API_OFFERS.quarterly,
  },
  {
    period: "yearly",
    label: "Yearly",
    perMonth: API_OFFERS.yearly.perMonth,
    billed: API_OFFERS.yearly.billed,
    offer: API_OFFERS.yearly,
  },
];

// How far the API plan can be sized up when it's bought: what it includes, the most they can
// take, and what each step costs a month (the add-ons' regular prices, no Black Friday discount).
// TODO: placeholder ceilings and prices.
const API_SIZE = {
  requests: { included: 3000, step: 1000, max: 50000, monthly: 5 },
  accounts: { included: 10, max: 50, monthly: 5 },
};

/**
 * One thing to size up, as a compact card: minus, the total (typed directly), plus. `value` is
 * the number of steps added on top of what's included.
 */
function SizeStepper({
  label,
  included,
  step,
  monthly,
  each,
  max,
  value,
  onChange,
}: {
  label: string;
  included: number;
  /** How much one step adds. */
  step: number;
  /** What one step costs a month, before the discount. */
  monthly: number;
  /** "per 1,000", "each". */
  each: string;
  /** The most steps they can add. */
  max: number;
  value: number;
  onChange: (n: number) => void;
}) {
  const id = useId();
  const n = (x: number) => x.toLocaleString("en-US");
  const total = included + value * step;
  const clamp = (x: number) => Math.min(max, Math.max(0, x));
  // What's in the box while they type; it settles to a valid amount when they leave it.
  const [draft, setDraft] = useState<string | null>(null);
  const set = (x: number) => {
    setDraft(null);
    onChange(clamp(x));
  };
  // A typed total, rounded to the nearest step.
  const toSteps = (typed: string) =>
    Math.round((Number(typed) - included) / step);
  const button =
    "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#1f2937] transition hover:bg-black/[0.06] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-[16px] border px-3 py-2.5 transition-colors",
        value > 0
          ? "border-[#347452] bg-[#f1f7f3]"
          : "border-[#ececf0] bg-[#fafafa]",
      )}
    >
      <label htmlFor={id} className="flex flex-col">
        <span className="text-[14px] font-semibold text-black">{label}</span>
        <span className="text-[12px] text-[#707070] tabular-nums">
          {n(included)} included · ${monthly}/mo {each}
        </span>
      </label>
      <div className="flex items-center justify-between rounded-full border border-[#dfe3e8] bg-white p-0.5">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= 0}
          onClick={() => set(value - 1)}
          className={button}
        >
          <Minus className="size-4" />
        </button>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={draft ?? n(total)}
          onFocus={() => setDraft(String(total))}
          onChange={(e) => {
            const typed = e.target.value.replace(/[^0-9]/g, "").slice(0, 6);
            setDraft(typed);
            // An amount in range counts as they type; anything else waits until they leave.
            const x = toSteps(typed);
            if (x >= 0 && x <= max) onChange(x);
          }}
          onBlur={() => {
            if (draft !== null) set(toSteps(draft || String(included)));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "ArrowUp") set(value + 1);
            if (e.key === "ArrowDown") set(value - 1);
          }}
          className="w-full min-w-0 bg-transparent text-center text-[15px] font-semibold text-black tabular-nums outline-none"
        />
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => set(value + 1)}
          className={button}
        >
          <Plus className="size-4" />
        </button>
      </div>
      <span className="text-[11px] text-[#848484] tabular-nums">
        {value > 0
          ? `+${n(value * step)} extra`
          : `Up to ${n(included + max * step)}`}
      </span>
    </div>
  );
}

/** One thing to size up: what they'd have in total, what it adds a month, and a slider. */
function SizeSlider({
  label,
  unit,
  included,
  step,
  monthly,
  each,
  max,
  value,
  onChange,
}: {
  label: string;
  /** After the total: "requests a month", "accounts". */
  unit: string;
  included: number;
  /** How much one step of the slider adds. */
  step: number;
  /** What one step costs a month. */
  monthly: number;
  /** "per 1,000 requests", "per account". */
  each: string;
  /** The most steps they can add. */
  max: number;
  value: number;
  onChange: (n: number) => void;
}) {
  const n = (x: number) => x.toLocaleString("en-US");
  const fill = (value / max) * 100;
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-[18px] border px-4 py-3 transition-colors",
        value > 0
          ? "border-[#347452] bg-[#f1f7f3]"
          : "border-[#ececf0] bg-[#fafafa]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-[14px] font-semibold text-black">{label}</span>
          <span className="text-[12px] text-[#707070] tabular-nums">
            {n(included)} included · ${monthly}/mo {each}
          </span>
        </span>
        <span className="flex flex-col items-end">
          <span className="text-[18px] leading-6 font-semibold text-black tabular-nums">
            {n(included + value * step)}
          </span>
          <span className="text-[12px] text-[#707070] tabular-nums">
            {value > 0 ? `+${n(value * step)} extra` : unit}
          </span>
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        aria-label={label}
        aria-valuetext={`${n(included + value * step)} ${unit}`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ltd-range h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none"
        style={{
          background: `linear-gradient(90deg, #b80068 ${fill}%, #e6e8ee ${fill}%)`,
        }}
      />
      <div className="flex justify-between text-[11px] text-[#848484] tabular-nums">
        <span>{n(included)}</span>
        <span>{n(included + max * step)}</span>
      </div>
    </div>
  );
}

/**
 * The API's plans: how big (more requests, more accounts), then the three billing periods as
 * cards and what every one includes. Shared by the plans modal and the cancelled-plan paywall.
 */
export function ApiPlanCards({ onPick }: { onPick?: () => void }) {
  // Extra 1,000-request steps and extra accounts, on top of what the plan includes.
  const [steps, setSteps] = useState(0);
  const [seats, setSeats] = useState(0);
  const extraRequests = steps * API_SIZE.requests.step;
  const extrasMonthly =
    steps * API_SIZE.requests.monthly + seats * API_SIZE.accounts.monthly;
  const extrasName = [
    steps > 0 && `${extraRequests.toLocaleString("en-US")} extra API requests`,
    seats > 0 && `${seats} extra social account${seats === 1 ? "" : "s"}`,
  ]
    .filter(Boolean)
    .join(" and ");
  return (
    <>
      <div className="grid gap-3 md:grid-cols-3">
        {API_SCHEDULES.map((p) => {
          const best = p.period === "yearly";
          // Black Friday takes the same share off the extras as off the plan.
          const pct = p.offer ? parseInt(p.offer.discount, 10) / 100 : 0;
          const extrasNow = extrasMonthly * (1 - pct);
          const extrasSaved = Math.round(
            extrasMonthly * pct * (p.period === "yearly" ? 12 : 3),
          );
          return (
            <div
              key={p.period}
              className={cn(
                "relative flex flex-col gap-3 rounded-[20px] border p-4",
                best
                  ? "border-[#f3c4de] bg-[#fbeef4] shadow-[0_6px_20px_rgba(184,0,104,0.1)]"
                  : "border-[#ececf0] bg-white",
              )}
            >
              {best && (
                <span className="absolute -top-2.5 left-4 rounded-[8px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2 py-0.5 text-[11px] font-semibold text-white italic">
                  Best value
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <span className="text-[15px] font-semibold text-black">
                  {p.label}
                </span>
                {p.offer && (
                  <span
                    className={cn(
                      "rounded-[8px] px-1.5 py-0.5 text-[11px] leading-none font-semibold text-white italic",
                      best
                        ? "bg-gradient-to-r from-[#950054] to-[#ee0086]"
                        : "bg-gradient-to-r from-[#0099ff] to-[#086eb1]",
                    )}
                  >
                    -{p.offer.discount}
                  </span>
                )}
              </span>
              <span className="flex items-baseline gap-1.5">
                {p.offer && (
                  <s className="text-[14px] text-[rgba(183,10,13,0.5)] tabular-nums">
                    ${19 + extrasMonthly}
                  </s>
                )}
                <span className="text-[34px] leading-none font-semibold tracking-[-0.02em] text-black tabular-nums">
                  ${cents(p.perMonth + extrasNow)}
                </span>
                <span className="text-[13px] font-medium text-[#848484]">
                  /mo
                </span>
              </span>
              <span className="text-[12px] text-[#707070] tabular-nums">
                {extrasMonthly > 0
                  ? `$${p.perMonth} plan + $${cents(extrasNow)} extras a month`
                  : p.billed}
              </span>
              <button
                type="button"
                onClick={() => {
                  onPick?.();
                  openCheckout({
                    plan: "api",
                    period: p.period,
                    addOn:
                      extrasMonthly > 0
                        ? {
                            name: extrasName,
                            monthly: extrasMonthly,
                            discounted: true,
                            line: `Your ${extrasName} are ready to use.`,
                          }
                        : undefined,
                  });
                }}
                className={cn(
                  "mt-auto flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full text-[14px] font-medium transition",
                  best
                    ? PINK_BUTTON
                    : "border border-[#e6e8ee] bg-white text-black hover:border-[#c9ced6]",
                )}
              >
                {p.offer ? `Get ${p.offer.discount} off` : "Get monthly"}
              </button>
              <span
                className={cn(
                  "h-4 text-center text-[12px] font-semibold",
                  p.offer ? "text-shimmer" : "invisible",
                )}
              >
                {p.offer
                  ? `save $${p.offer.save + extrasSaved} on your first ${p.period === "yearly" ? "year" : "quarter"}`
                  : "."}
              </span>
            </div>
          );
        })}
      </div>

      {/* How big: more requests and more accounts, under the plans they change the price of */}
      <div className="grid gap-3 md:grid-cols-2">
        <SizeSlider
          label="API requests"
          unit="requests a month"
          included={API_SIZE.requests.included}
          step={API_SIZE.requests.step}
          monthly={API_SIZE.requests.monthly}
          each="per 1,000 requests"
          max={
            (API_SIZE.requests.max - API_SIZE.requests.included) /
            API_SIZE.requests.step
          }
          value={steps}
          onChange={setSteps}
        />
        <SizeSlider
          label="Social accounts"
          unit="accounts"
          included={API_SIZE.accounts.included}
          step={1}
          monthly={API_SIZE.accounts.monthly}
          each="per account"
          max={API_SIZE.accounts.max - API_SIZE.accounts.included}
          value={seats}
          onChange={setSeats}
        />
      </div>
      <p className="-mt-2 text-center text-[12px] text-[#707070]">
        Your Cyber Monday discount applies to the whole price, extras included.
      </p>

      {/* The value: the same on every period, so it's listed once */}
      <div className="flex flex-col gap-2.5 rounded-[18px] border border-[#ececf0] bg-[#fafafa] p-4">
        <p className="text-[13px] font-semibold text-black">
          Every plan includes
        </p>
        <ul className="grid gap-x-4 gap-y-2 text-[13px] text-[#1f2937] sm:grid-cols-2 md:grid-cols-3">
          {API_INCLUDES.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check
                className="size-3.5 shrink-0 text-[#347452]"
                strokeWidth={3}
              />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/**
 * API trial: the three billing periods side by side, like the plans modal. The plan is the same on
 * each, so what it includes is shown once under the cards; yearly is the best value.
 */
export function ApiPlansModal({
  onClose,
  lead = "Keep the API,",
}: {
  onClose: () => void;
  /** Start of the headline, before "up to 50% off". */
  lead?: string;
}) {
  return (
    <Frame
      labelId="api-plans-title"
      onClose={onClose}
      width="max-w-[880px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="flex flex-col gap-5 px-5 pt-6 pb-6 md:px-8 md:pt-8">
        <header className="flex flex-col items-center gap-2 px-8 text-center">
          <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-[12px] font-semibold text-white italic">
            Cyber Monday offer
          </span>
          <h2
            id="api-plans-title"
            className="text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] text-black md:text-[30px]"
          >
            {lead}{" "}
            <span className="bg-gradient-to-r from-[#950054] to-[#ee0086] bg-clip-text text-transparent">
              up to 50% off
            </span>
          </h2>
          <p className="text-[14px] text-[#5b6473]">
            Same API on every plan. Pick how you’d like to be billed.
          </p>
        </header>

        <ApiPlanCards onPick={onClose} />

        <OfferTimer inline className="justify-center" />
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* The API dashboard (from the product)                                */
/* ------------------------------------------------------------------ */

function ApiSidebar() {
  const { user, dashView, setDashView } = useVariants();
  const items = [
    { label: "API", icon: Code, active: true },
    { label: "Publisher", icon: CalendarDays },
    { label: "Library", icon: Images },
    { label: "More", icon: Ellipsis },
  ];
  return (
    <aside className="sticky top-0 hidden h-svh w-[70px] shrink-0 flex-col items-center border-r border-[#e9ecf1] bg-white py-3 md:flex">
      <span className="flex flex-col items-center gap-1">
        <span className="flex size-7 items-center justify-center rounded-full bg-[#e5e7eb] text-[11px] font-semibold text-[#4b5563]">
          K
        </span>
        <span className="max-w-[64px] truncate text-[10px] text-[#3a3f47]">
          Kayu Social
        </span>
      </span>
      <nav aria-label="Main" className="mt-4 flex flex-col items-center gap-3">
        {items.map(({ label, icon: Icon, active }) => (
          <a
            key={label}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (active) setDashView("home");
            }}
            className="flex flex-col items-center gap-1 text-[11px] text-[#3a3f47]"
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-xl",
                active && dashView !== "billing"
                  ? "bg-[#2f6fed] text-white shadow-[0_4px_10px_rgba(47,111,237,0.35)]"
                  : "text-[#6b7280]",
              )}
            >
              <Icon className="size-[18px]" strokeWidth={1.75} />
            </span>
            {label}
          </a>
        ))}
      </nav>
      <div className="mt-auto flex flex-col items-center gap-4 text-[#6b7280]">
        <GitBranch className="size-[18px]" />
        <Stamp className="size-[18px]" />
        <span className="relative">
          <Bell className="size-[18px]" />
          <span className="absolute -top-2 -right-2 rounded-full bg-[#ef4444] px-1 text-[9px] font-semibold text-white">
            11
          </span>
        </span>
        {/* Avatar: Settings → Billing & Plan, as in the product */}
        <button
          type="button"
          // Trials have no billing yet.
          onClick={() => user.plan !== "trial-api" && setDashView("billing")}
          aria-label="Billing & Plan"
          className="size-7 cursor-pointer rounded-full bg-[#d1d5db] ring-[#2f6fed] hover:ring-2"
        />
      </div>
    </aside>
  );
}

/** The plan's own strip (yearly members, who have no Black Friday). */
function ApiPlanBanner() {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  return (
    <div className="relative flex items-center justify-center gap-2 bg-[#fde7d2] py-2.5 pr-10 pl-3 text-[13px] font-semibold text-[#1f2937]">
      <span className="size-2 rounded-full bg-[#f97316]" />
      You’re currently on the API Plan. Need more features?
      <a
        href="#"
        onClick={(e) => e.preventDefault()}
        className="text-[#2f6fed]"
      >
        Explore Full Suite
      </a>
      <span className="font-normal text-[#6b7280]">or</span>
      <a
        href="#"
        onClick={(e) => e.preventDefault()}
        className="text-[#2f6fed]"
      >
        Upgrade plan
      </a>
      <button
        type="button"
        onClick={() => setClosed(true)}
        aria-label="Close banner"
        className="absolute right-3 cursor-pointer text-[#4b5563]"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[14px] border border-[#eceef2] bg-white px-5 py-4",
        className,
      )}
    >
      {children}
    </section>
  );
}

function Tabs({ items }: { items: string[] }) {
  return (
    <div className="flex w-fit gap-1 rounded-xl bg-[#f3f4f6] p-1 text-[13px]">
      {items.map((t, i) => (
        <span
          key={t}
          className={cn(
            "rounded-lg px-3 py-1.5",
            i === 0
              ? "bg-white font-medium shadow-[0_1px_2px_rgba(16,24,40,0.08)]"
              : "text-[#4b5563]",
          )}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function HeaderCard({ deal }: { deal: boolean }) {
  const { user, setSurface } = useVariants();
  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 md:flex-nowrap">
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#eef2ff] text-[#2f6fed]">
          <Code className="size-4" />
        </span>
        <span className="flex flex-col gap-1">
          <span className="text-[15px] font-semibold">API</span>
          <span className="text-[12px] text-[#4b5563]">
            Manage your API key, monitor usage, and connect integrations.
          </span>
          {/* Usage sits under the subline, so the right side is just the buttons */}
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#4b5563]">
            Requests Used:
            <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-[11px] font-semibold text-[#1f2937]">
              84 / 3,000
            </span>
            <span className="text-[11px] text-[#6b7280]">
              {user.plan === "trial-api"
                ? "· Trial ends in 5 days"
                : "· Resets on November 1, 2026"}
            </span>
          </span>
        </span>
      </span>
      <span className="flex shrink-0 flex-wrap items-center gap-3">
        {/* Black Friday: the app's Upgrade button, for monthly and quarterly members */}
        {deal && (
          <button
            type="button"
            onClick={() => setSurface({ kind: "upgrade" })}
            className="flex h-10 items-center gap-2 rounded-xl border border-[#f3c4de] bg-[#fdeef6] pr-2 pl-3.5 text-sm font-semibold text-[#b80068] transition hover:border-[#eba6cc] hover:bg-[#fbe2ef]"
          >
            <Crown className="size-[18px]" />
            Upgrade
            <span className="rounded-[8px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-1.5 py-0.5 text-[11px] leading-[16.5px] font-semibold whitespace-nowrap text-white italic">
              50% off
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setSurface({ kind: "limit", limit: "topup:requests" })}
          className="h-10 rounded-xl bg-[#2f6fed] px-4 text-sm font-medium text-white transition hover:bg-[#245fd6]"
        >
          Increase Limit
        </button>
      </span>
    </Card>
  );
}

function KeyCard() {
  return (
    <Card className="flex flex-col gap-2">
      <p className="text-[11px] font-semibold tracking-[0.04em] text-[#374151]">
        YOUR API KEY
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-3 text-[13px]">
          <KeyRound className="size-4 text-[#d4a72c]" />
          cs************a8e
        </span>
        <button
          type="button"
          className="flex h-10 items-center gap-1.5 rounded-lg border border-[#e5e7eb] px-3 text-[13px] text-[#4b5563]"
        >
          <Copy className="size-4" /> Copy
        </button>
        <button
          type="button"
          className="flex h-10 items-center gap-1.5 rounded-lg bg-[#eef4ff] px-3 text-[13px] font-medium text-[#2f6fed]"
        >
          <RotateCcw className="size-4" /> Regenerate
        </button>
        <MoreVertical className="size-4 text-[#6b7280]" />
      </div>
      <p className="text-[11px] text-[#6b7280]">Created: Aug 29, 2026</p>
    </Card>
  );
}

function Code_({ children }: { children: ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-[#f3f4f6] px-3 py-2.5 font-mono text-[12.5px] leading-5 text-[#374151]">
      {children}
    </pre>
  );
}

function DocsCard() {
  return (
    <Card className="flex flex-col gap-4 py-5">
      <Tabs items={["API Docs", "Request Logs"]} />
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">About API Key</h2>
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="flex items-center gap-1 text-[12px] text-[#2f6fed]"
        >
          <ExternalLink className="size-3.5" /> Explore API Docs
        </a>
      </div>
      <div className="flex flex-col gap-1.5 text-[13px] text-[#4b5563]">
        <p className="font-semibold text-[#1f2937]">What is an API Key?</p>
        <p>
          A secret token that authenticates your requests to the ContentStudio
          API. Keep it secure and never share it in client-side code or public
          repositories.
        </p>
      </div>
      <div className="flex flex-col gap-2 rounded-xl bg-[#f9fafb] p-3 text-[13px] text-[#4b5563]">
        <p className="font-semibold text-[#1f2937]">How to authenticate?</p>
        <p>Include this header in every API request:</p>
        <Code_>{"X-API-Key: <YOUR_API_KEY>"}</Code_>
        <p>Example request to verify your key:</p>
        <Code_>
          {
            'curl -X GET \\\n  -H "X-API-Key: YOUR_API_KEY" \\\n  https://api.contentstudio.io/api/v1/me'
          }
        </Code_>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#eef0f4] pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">
            ContentStudio CLI &amp; Agent Access
          </h2>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-1 text-[12px] text-[#2f6fed]"
          >
            <ExternalLink className="size-3.5" /> View Documentation
          </a>
        </div>
        <p className="text-[12.5px] text-[#4b5563]">
          Install the official ContentStudio CLI, connect it with your API key,
          and use the same commands from scripts or shell-capable AI agents.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-2 rounded-xl bg-[#f9fafb] p-3 text-[12px] text-[#4b5563]">
            <p className="flex items-center gap-1.5 font-semibold text-[#1f2937]">
              <Terminal className="size-3.5" /> CLI Quickstart
            </p>
            <p>1. Install the CLI</p>
            <Code_>npm install -g contentstudio-cli</Code_>
            <p>2. Connect your account</p>
            <Code_>contentstudio auth:login --api-key cs_xxxxx</Code_>
            <p>3. Run your first command</p>
            <Code_>contentstudio workspaces:list</Code_>
          </div>
          <div className="flex flex-col gap-2 rounded-xl bg-[#f9fafb] p-3 text-[12px] text-[#4b5563]">
            <p className="flex items-center gap-1.5 font-semibold text-[#1f2937]">
              <Bot className="size-3.5" /> AI Agent Setup
            </p>
            <p>
              Use the standalone ContentStudio skill so supported agent tools
              can discover the same CLI commands.
            </p>
            <Code_>npx skills add contentstudioio/contentstudio</Code_>
            <p className="flex items-center gap-1.5 rounded-lg border border-[#fde2b8] bg-[#fff7ed] px-2.5 py-2 text-[11px]">
              <TriangleAlert className="size-3.5 text-[#f59e0b]" /> Install the
              CLI first, then add the skill to your agent tool.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#eef0f4] pt-4">
        <h2 className="text-[15px] font-semibold">
          Content Creation &amp; Automation Tools
        </h2>
        <div className="flex items-center gap-3 overflow-hidden">
          {["CLI & Skills", "API", "OpenClaw", "Zapier"].map((t) => (
            <span
              key={t}
              className="flex h-[120px] w-[160px] shrink-0 flex-col items-center justify-center gap-3 rounded-2xl border border-[#eceef2] text-[12px] font-medium"
            >
              <span className="flex size-11 items-center justify-center rounded-full border border-[#eceef2] text-[#7b5cf0]">
                <Code className="size-5" />
              </span>
              {t}
            </span>
          ))}
          <ChevronRight className="size-5 shrink-0 text-[#6b7280]" />
        </div>
      </div>
    </Card>
  );
}
