"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { ArrowLeft, Check, ChevronDown, Info, LayoutDashboard, Image as ImageIcon, Minus, Plus, Unplug, Users } from "lucide-react";

import Pricing, { Guarantee } from "@/components/Pricing";
import CompareFeatures from "@/components/CompareFeatures";
import DealCta from "@/components/DealCta";
import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";
import type { PaywallCopy } from "./bf/segments";

const A = "/assets/paywall";

/**
 * What a trial-expired user sees instead of the dashboard: the deal banner, plan cards,
 * the API plan, the feature comparison and the closing deal banner.
 */
export default function Paywall({ onBack, copy }: { onBack?: () => void; copy?: PaywallCopy }) {
  return (
    <div className="font-scope-dm min-h-svh bg-white">
      {/* Same container as the pricing cards below, so the coupon lines up with them. */}
      <div className="mx-auto max-w-[1312px] px-4 pt-4 md:px-8 md:pt-8">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 flex h-10 items-center gap-2 rounded-full border border-[#e6e8ee] px-4 text-sm font-semibold text-[#1f2937] transition hover:bg-[#f7f7f7]"
          >
            <ArrowLeft className="size-4" />
            Back to dashboard
          </button>
        )}
        {/* Opened from an active trial (onBack): the trial hasn't ended, so use the deal copy. */}
        <UnlockedBanner trialEnded={!onBack} copy={copy} />
      </div>
      <div className="pt-4 md:pt-8">
        <Pricing
          heading={null}
          guarantee={false}
        />
      </div>
      <ApiPlan />
      <Guarantee />
      <div className="flex justify-center pt-2 pb-4">
        <a
          href="#compare-features"
          className="flex h-10 items-center gap-2 rounded-full border border-[#e6e8ee] px-4 text-sm font-semibold text-[#1f2937] transition hover:bg-[#f7f7f7]"
        >
          See everything each plan unlocks
          <ChevronDown className="size-4" />
        </a>
      </div>
      {/* No navbar here, so the comparison header sticks flush to the top. */}
      <CompareFeatures stickyTop="top-0" />
      <DealCta />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Coupon banner: "Your trial is over…" for expired trials, the deal copy otherwise */
/* ------------------------------------------------------------------ */

// Coupon shape: a 24px-radius semicircle bitten out of each side, 77px from the top (as in the design).
const NOTCH = "radial-gradient(circle 24px at {x} 77px, transparent 23.5px, #000 24px)";
const COUPON_NOTCHES: React.CSSProperties = {
  maskImage: `${NOTCH.replace("{x}", "0")}, ${NOTCH.replace("{x}", "100%")}`,
  maskComposite: "intersect",
  WebkitMaskImage: `${NOTCH.replace("{x}", "0")}, ${NOTCH.replace("{x}", "100%")}`,
  WebkitMaskComposite: "source-in",
};

function UnlockedBanner({ trialEnded, copy }: { trialEnded: boolean; copy?: PaywallCopy }) {
  const { days, hours, minutes, seconds } = useCountdown();
  const units = [
    { value: days, label: "Days" },
    { value: hours, label: "Hours" },
    { value: minutes, label: "Minutes" },
    { value: seconds, label: "Seconds" },
  ];

  return (
    <section
      aria-labelledby="unlocked-title"
      className="relative flex flex-col items-center gap-6 overflow-hidden rounded-[24px] px-5 py-8 text-white md:rounded-[32px] md:px-10 xl:flex-row xl:gap-4 xl:px-5 xl:py-7"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgb(15,15,15) 0.97%, rgb(17,17,17) 18.91%, rgb(0,5,9) 47%, rgb(60,0,34) 96%)",
        ...COUPON_NOTCHES,
      }}
    >
      {/* Pink glow along the top edge */}
      <img aria-hidden src={`${A}/glow.svg`} alt="" className="pointer-events-none absolute -top-[262px] left-1/2 w-[1900px] max-w-none -translate-x-1/2" />
      <Decorations />

      <div className="relative flex w-full flex-col gap-4 xl:flex-1 xl:pl-14">
        <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-sm font-semibold italic">
          {copy?.badge ?? (trialEnded ? "Your free trial has ended" : "Limited time offer")}
        </span>
        <h2 id="unlocked-title" className="font-display text-[34px] leading-[1.15] font-semibold tracking-[-0.035em] md:text-[48px] md:leading-[56px] xl:text-[44px] xl:leading-[52px]">
          {copy ? (
            <>
              {copy.title[0]}
              {copy.title[1] && (
                <>
                  <br />
                  <span className="text-[#fcb5dd]">{copy.title[1]}</span>
                </>
              )}
            </>
          ) : trialEnded ? (
            <>
              Your trial is over.
              <br />
              <span className="xl:whitespace-nowrap">
                Your <span className="text-[#fcb5dd]">Black Friday</span> deal isn&apos;t.
              </span>
            </>
          ) : (
            <>
              <span className="xl:whitespace-nowrap">
                Your <span className="text-[#fcb5dd]">Black Friday</span> discount
              </span>
              <br />
              is unlocked.
            </>
          )}
        </h2>
        <p className="font-display font-semibold tracking-[-0.03em]">
          <span className="text-[26px] md:text-[36px]">{copy ? copy.offer[0] : trialEnded ? "Keep going at up to " : "Up to "}</span>
          <span className="text-[52px] leading-[48px] text-[#fcb5dd] md:text-[72px]">{copy ? copy.offer[1] : "50%"}</span>
          <span className="text-[26px] md:text-[36px]">{copy ? copy.offer[2] : trialEnded ? " off." : " off on every plan."}</span>
        </p>
        <p className="text-base text-white/75">
          {copy
            ? copy.note
            : trialEnded
            ? "Your posts, drafts and connected accounts are right where you left them."
            : "Everything from your trial carries over to whichever plan you pick."}
        </p>
      </div>

      <div className="relative flex w-full flex-col items-center gap-4 xl:w-[540px] xl:shrink-0 xl:pr-12">
        <p className="font-display text-base font-medium">Your discount expires in:</p>
        <div className="grid w-full grid-cols-4 gap-2 md:gap-4" aria-label="Time left in the offer">
          {units.map((u) => (
            <div
              key={u.label}
              className="flex h-[96px] flex-col items-center justify-center gap-1 rounded-[18px] border border-[#464646] md:h-[132px] md:rounded-[24px]"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(76,34,58,0.6) 100%), linear-gradient(90deg, #3e3e3e 0%, #3e3e3e 100%)",
              }}
            >
              <span className="font-display text-[36px] leading-none font-medium tracking-[-0.03em] tabular-nums md:text-[56px] md:leading-[64px]">{u.value}</span>
              <span className="font-display text-xs text-[#b3b1b1] md:text-sm">{u.label}</span>
            </div>
          ))}
        </div>
        <div className="flex max-w-full items-center gap-2 rounded-full bg-[#212121] py-0 pr-3">
          <ul className="flex shrink-0 items-center" aria-label="Supported platforms">
            {["facebook", "instagram", "youtube"].map((n, i) => (
              <li
                key={n}
                className={cn("flex size-9 items-center justify-center rounded-full bg-[#424242] p-1.5", i < 2 && "-mr-[15px]")}
                style={{ zIndex: i + 1 }}
              >
                <img src={`/assets/hero/${n}.svg`} alt={n} className="size-6" />
              </li>
            ))}
          </ul>
          <p className="font-display text-xs font-medium sm:text-sm">Plan, create and publish to 12 social media platforms</p>
        </div>
        <img aria-hidden src={`${A}/ribbon.png`} alt="" className="pointer-events-none absolute -top-6 right-2 hidden w-[86px] rotate-[53deg] xl:right-6 xl:block" />
      </div>
    </section>
  );
}

function Decorations() {
  const items = [
    { src: "/assets/hero/sparkle-top-right.png", className: "top-4 left-[20%] w-12" },
    { src: "/assets/hero/deco-tag-left.png", className: "top-4 left-[34%] w-14 rotate-[-10deg] opacity-60" },
    { src: "/assets/hero/sparkle-mid-left.png", className: "bottom-2 left-[48%] w-12" },
    { src: "/assets/hero/sparkle-bottom-right.png", className: "top-3 right-[34%] w-10" },
    { src: "/assets/hero/deco-gift-right.png", className: "-right-3 -bottom-6 w-16 opacity-60" },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
      {items.map((d) => (
        <img key={d.className} src={d.src} alt="" className={cn("absolute", d.className)} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Social media API plan                                               */
/* ------------------------------------------------------------------ */

type ApiPeriod = "monthly" | "quarterly" | "yearly";

// Only the yearly price is in the design; monthly and quarterly are placeholders.
const API_PRICES: Record<ApiPeriod, { was?: number; now: number; billed: string; saved?: string; cta: string }> = {
  monthly: { now: 19, billed: "$19 billed monthly", cta: "Get API plan" },
  quarterly: { was: 19, now: 13, billed: "$39 billed quarterly", saved: "save $18", cta: "Get 30% off" },
  yearly: { was: 19, now: 9, billed: "$114 billed annually", saved: "save $120", cta: "Get 50% off" },
};

const API_PERIODS: { id: ApiPeriod; label: string; badge?: string; badgeClass?: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly", badge: "-30%", badgeClass: "bg-[#2487ff]" },
  { id: "yearly", label: "Yearly", badge: "-50%", badgeClass: "bg-[#b60167]" },
];

const INCLUDED = [
  { icon: Users, label: "1 workspace & 1 user", tip: "The API plan runs in a single workspace with one seat." },
  { icon: ImageIcon, label: "15 GB media storage", tip: "Shared storage for every image and video you upload or publish through the API." },
  { icon: LayoutDashboard, label: "Dedicated API dashboard", tip: "Generate and revoke your API key, and monitor usage, rate limits and request logs." },
  { icon: Unplug, label: "Zapier, Make, n8n, Pabbly" },
];

const OTHER_FEATURES = [
  { label: "API key management & activity logs", tip: "Create, revoke or regenerate your key and secret, and review a log of every request." },
  { label: "Usage alerts at 80% & 90%" },
  { label: "Content library", tip: "A central store for reusable media and content that both the API and the app can pull from." },
  { label: "Publisher module", tip: "Create, list, filter, update and delete posts across networks through the API." },
  { label: "Flexible API request add-ons", tip: "Add 1,000 requests at a time from your billing page, with no plan change required." },
  { label: "Secure API key management", tip: "Your key authenticates every request through a single X API Key header." },
];

function ApiPlan() {
  const [period, setPeriod] = useState<ApiPeriod>("yearly");
  const price = API_PRICES[period];

  return (
    <section aria-labelledby="api-plan-title" className="mx-auto max-w-[1312px] px-4 py-10 md:px-8">
      <div className="grid gap-8 rounded-[32px] border border-[#e6e8ee] bg-[#f7f7f7] p-5 md:p-8 lg:grid-cols-[1fr_458px] lg:gap-10">
        <div className="flex flex-col px-1 py-2 md:px-3 md:py-4">
          <h2 id="api-plan-title" className="text-[26px] leading-[1.15] font-bold tracking-[-0.04em] text-[#0b1324] md:text-[32px]">
            Social media API built for developers and automation builders
          </h2>
          <p className="pt-4 text-[15px] leading-6 text-[#4b5768]">
            Schedule, publish, and manage content programmatically from any workflow. Set up in minutes, no complex configuration
            required.
          </p>

          <h3 className="pt-8 text-[15px] font-bold text-[#0b1324]">What&apos;s Included</h3>
          <ul className="grid gap-x-6 gap-y-4 pt-4 sm:grid-cols-2">
            {INCLUDED.map(({ icon: Icon, label, tip }) => (
              <li key={label} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/70">
                  <Icon className="size-[18px] text-[#344054]" strokeWidth={1.75} />
                </span>
                <span className="text-sm font-semibold text-[#101828]">{label}</span>
                {tip && <Tip text={tip} />}
              </li>
            ))}
          </ul>

          <h3 className="pt-8 text-[15px] font-bold text-[#0b1324]">Other Features</h3>
          <ul className="grid gap-x-6 gap-y-3 pt-4 sm:grid-cols-2">
            {OTHER_FEATURES.map(({ label, tip }) => (
              <li key={label} className="flex items-center gap-2.5">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#1fb15c]">
                  <Check className="size-3 text-white" strokeWidth={3} />
                </span>
                <span className="text-sm font-medium text-[#344054]">{label}</span>
                {tip && <Tip text={tip} />}
              </li>
            ))}
          </ul>

          <h3 className="pt-8 text-[15px] font-bold text-[#0b1324]">Supported Integrations</h3>
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-4" aria-label="Supported integrations">
            <li><img src={`${A}/zapier.svg`} alt="Zapier" className="h-[21px]" /></li>
            <li><img src={`${A}/n8n.svg`} alt="n8n" className="h-[21px]" /></li>
            <li className="text-[19px] leading-none font-extrabold tracking-[-0.04em] text-[#1a1a1a]">
              <span className="text-[#6d00cc]">{"//"}</span>make
            </li>
            <li><img src={`${A}/claude.svg`} alt="Claude" className="h-[19px]" /></li>
            <li><img src={`${A}/pabbly.png`} alt="Pabbly" className="h-[19px]" /></li>
          </ul>
        </div>

        <div className="flex flex-col items-center gap-2.5 rounded-[24px] bg-white p-5 drop-shadow-[0_20px_25px_rgba(15,23,42,0.08)] md:p-7">
          <div role="radiogroup" aria-label="API plan billing period" className="grid w-full grid-cols-3 rounded-full border border-[#dfe3e8] bg-[#f3f4f6] p-0.5">
            {API_PERIODS.map((p) => {
              const active = p.id === period;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPeriod(p.id)}
                  className={cn(
                    "flex items-center justify-center gap-1 rounded-full px-1.5 py-2 text-[13px] leading-[13px] font-semibold tracking-[-0.03em] transition",
                    active ? "bg-white text-[#1d6fdf] shadow-[0_2px_4px_rgba(16,24,40,0.08)]" : "text-[#5b6473] hover:bg-white/60",
                  )}
                >
                  {p.label}
                  {p.badge && <span className={cn("rounded-[10px] px-1.5 py-0.5 text-[12px] font-bold text-white sm:px-2", p.badgeClass)}>{p.badge}</span>}
                </button>
              );
            })}
          </div>

          <div className="w-full pt-6">
            <p className="flex items-end gap-2">
              {price.was && (
                <s className="text-[36px] leading-8 font-medium text-[rgba(183,10,13,0.5)]">
                  <span className="text-[28px]">$</span>
                  {price.was}
                </s>
              )}
              <span className="flex items-end text-[#101828]">
                <span className="text-[24px] leading-6 font-semibold">$</span>
                <span className="text-[56px] leading-[44px] font-bold tracking-[-0.03em]">{price.now}</span>
                <span className="pb-1 text-sm text-[#475467]">/month</span>
              </span>
            </p>
            <p className="pt-1.5 text-sm text-[#475467]">{price.billed}</p>
          </div>

          <div className="flex w-full flex-col gap-6 pt-7">
            <Allowance label="Social accounts" tip="Each connected profile counts as one." min={10} max={50} step={1} initial={10} />
            <Allowance
              label="API requests"
              tip="One request is one call to any API endpoint. The plan includes 3,000 requests per month by default."
              min={3000}
              max={50000}
              step={1000}
              initial={3000}
            />
          </div>

          <div className="flex w-full flex-col items-center gap-3 pt-8">
            <a
              href="#"
              className="flex h-[55.625px] w-full items-center justify-center gap-3 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-[20px] font-medium tracking-[0.15px] text-white transition hover:brightness-110"
            >
              <img src="/assets/pricing/gift-white.svg" alt="" aria-hidden className="size-6" />
              {price.cta}
            </a>
            {price.saved && <p className="text-shimmer text-base font-semibold">{price.saved}</p>}
          </div>
          <p className="pt-3 text-center text-xs font-medium text-[#667085]">No long term commitment • Cancel anytime</p>
        </div>
      </div>
    </section>
  );
}

function Tip({ text }: { text: string }) {
  return (
    <span title={text} className="shrink-0 text-[#98a2b3]">
      <Info className="size-[15px]" aria-label={text} />
    </span>
  );
}

// Stepper + slider for one allowance (social accounts, API requests).
function Allowance({
  label,
  tip,
  min,
  max,
  step,
  initial,
}: {
  label: string;
  tip: string;
  min: number;
  max: number;
  step: number;
  initial: number;
}) {
  const [value, setValue] = useState(initial);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const pct = ((value - min) / (max - min)) * 100;
  const fmt = (v: number) => v.toLocaleString("en-US");

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1 text-sm font-semibold text-[#101828]">
          {label}
          <Tip text={tip} />
        </span>
        <span className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={`Decrease ${label.toLowerCase()}`}
            disabled={value <= min}
            onClick={() => setValue((v) => clamp(v - step))}
            className="flex size-7 items-center justify-center rounded-md border border-[#d9e5fb] bg-[#f5f9ff] text-[#99095a] disabled:opacity-40"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="min-w-[52px] rounded-md border border-[#ad397a] px-2 py-1 text-center text-[13px] font-semibold text-[#99095a] tabular-nums">
            {fmt(value)}
          </span>
          <button
            type="button"
            aria-label={`Increase ${label.toLowerCase()}`}
            disabled={value >= max}
            onClick={() => setValue((v) => clamp(v + step))}
            className="flex size-7 items-center justify-center rounded-md border border-[#e2e2e2] bg-[#f5f9ff] text-[#99095a] disabled:opacity-40"
          >
            <Plus className="size-3.5" />
          </button>
        </span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full accent-[#2294ff]"
        style={{ background: `linear-gradient(90deg, #2294ff ${pct}%, #dde3ec ${pct}%)` }}
      />
      <div className="flex justify-between pt-1.5 text-xs text-[#98a2b3]">
        <span>{fmt(min)}</span>
        <span>{fmt(max)}</span>
      </div>
    </div>
  );
}
