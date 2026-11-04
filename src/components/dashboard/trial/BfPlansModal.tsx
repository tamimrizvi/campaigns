"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn } from "@/lib/utils";
import { useVariants } from "@/lib/variants";
import { BannerCountdown, BannerGlows } from "../bf/BlackFriday";
import { ALL_PLANS, type Period, type PlanColumn } from "./offers";
import { ModalFrame } from "./UpgradeModals";

// First-session modal for every active trial: all three plans at Black Friday prices, in the
// light style of the landing page. It doesn't push the plan they're trying; Agency Unlimited,
// the biggest discount, is the one we highlight.

const UPGRADE_HREF = "/#pricing";
const P = "/assets/pricing";

const PERIODS: { id: Period; label: string; badge?: string; badgeClass?: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly", badge: "-35%", badgeClass: "bg-gradient-to-r from-[#0099ff] to-[#086eb1]" },
  { id: "yearly", label: "Yearly", badge: "-50%", badgeClass: "bg-gradient-to-r from-[#950054] to-[#ee0086]" },
];

// Short lists: the modal is for choosing, the full table is one click away.
const CARD: Record<PlanColumn["id"], { credits: string; features: string[] }> = {
  standard: {
    credits: "25,225",
    features: ["5 social accounts", "1 workspace & 1 user", "Unlimited posting & analytics"],
  },
  advanced: {
    credits: "53,550",
    features: ["Everything in Standard", "10 social accounts, 2 workspaces", "Social inbox & approval workflows"],
  },
  agency: {
    credits: "138,875",
    features: ["Everything in Advanced", "25 social accounts", "Unlimited workspaces & users", "Priority support & live training"],
  },
};

const HIGHLIGHT: PlanColumn["id"] = "agency";

export function BfPlansModal({ onClose }: { onClose: () => void }) {
  const { user } = useVariants();
  const [period, setPeriod] = useState<Period>("yearly");
  const trialPlan = user.plan.replace("trial-", "");
  const trialName = ALL_PLANS.find((p) => p.id === trialPlan)?.name;

  return (
    <ModalFrame
      labelId="bf-plans-title"
      onClose={onClose}
      tone="light"
      className="max-w-[1080px] md:overflow-x-hidden"
      closeClassName="top-[84px] md:top-[60px]"
    >
      {/* Campaign strip: same magenta, glows and rolling countdown as the persistent banner */}
      <div className="relative mt-2.5 flex items-center justify-center gap-3 overflow-hidden bg-[#b80068] px-4 py-1.5 text-white md:mt-0">
        <BannerGlows />
        <img src="/assets/banner/hourglass.svg" alt="" aria-hidden className="banner-hourglass relative hidden size-6 shrink-0 sm:block" />
        <p className="relative text-[14px] font-medium tracking-[0.3px] whitespace-nowrap sm:text-base">
          <span className="font-bold">Black Friday</span>
          {/* Phones: just the name, so the countdown fits on the same line */}
          <span className="hidden sm:inline"> sale ends in</span>
        </p>
        <BannerCountdown className="relative flex" />
      </div>

      <div className="flex flex-col gap-6 px-5 pt-16 pb-6 md:px-10 md:pt-9 md:pb-8">
        <header className="flex flex-col items-center gap-2 text-center">
          <h2 id="bf-plans-title" className="font-display text-[30px] leading-[1.1] font-bold tracking-[-0.03em] text-black md:text-[40px]">
            Up to{" "}
            <span className="bg-gradient-to-r from-[#950054] to-[#ee0086] bg-clip-text text-transparent">50% off</span> every plan
          </h2>
          <p className="max-w-[520px] text-[15px] leading-6 text-[#5b6473]">
            Our lowest prices ever. Pick the plan that fits{trialName ? `: everything from your ${trialName} trial carries over.` : "."}
          </p>
        </header>

        <div
          role="radiogroup"
          aria-label="Billing period"
          className="mx-auto flex w-full max-w-[440px] rounded-full border border-[#dfe3e8] bg-[#f3f4f6] p-0.5"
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
                  "flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[14px] font-semibold transition-colors",
                  active ? "bg-white text-[#1d6fdf] shadow-[0px_2px_4px_rgba(16,24,40,0.08)]" : "text-[#5b6473] hover:bg-white/60",
                )}
              >
                {p.label}
                {p.badge && (
                  <span className={cn("rounded-[8px] px-1.5 py-0.5 text-[11px] font-semibold text-white italic", p.badgeClass)}>{p.badge}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 pt-2 md:grid-cols-3">
          {ALL_PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} period={period} trial={plan.id === trialPlan} onClose={onClose} />
          ))}
        </div>

        <div className="flex flex-col items-center gap-3">
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] text-[#5b6473]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-[#16a34a]" />
              30-day money-back guarantee
            </span>
            <span aria-hidden>•</span>
            <span>Cancel anytime</span>
            <span aria-hidden>•</span>
            <Link href="/#compare-features" onClick={onClose} className="font-medium text-black underline underline-offset-4 hover:text-[#950054]">
              Compare every feature
            </Link>
          </p>
          <button type="button" onClick={onClose} className="cursor-pointer text-sm text-[#707070] hover:text-black hover:underline">
            Maybe later
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

function PlanCard({ plan, period, trial, onClose }: { plan: PlanColumn; period: Period; trial: boolean; onClose: () => void }) {
  const p = plan.periods[period];
  const hl = plan.id === HIGHLIGHT;
  const deal = p.perMonth < plan.regular;
  const { credits, features } = CARD[plan.id];

  return (
    <article
      className={cn(
        "relative flex flex-col gap-5 rounded-[20px] p-5 md:p-6",
        // Best value first on phones, where only one card fits on screen.
        hl ? "order-first border-[3px] border-[#98085a] bg-[#f2ebef] md:order-none" : "border border-[#e6e8ee] bg-[#f7f7f7]",
      )}
    >
      {hl && (
        <span className="absolute -top-[14px] left-1/2 -translate-x-1/2 rounded-[10px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-white italic">
          Best value · Lowest price ever
        </span>
      )}

      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h3 className="text-[20px] leading-7 font-bold text-black">{plan.name}</h3>
          {deal && p.discount && (
            <span
              className={cn(
                "rounded-[8px] px-2 py-1 text-[12px] leading-none font-semibold italic",
                hl ? "bg-gradient-to-r from-[#0099ff] to-[#086eb1] text-white" : "bg-[rgba(159,212,248,0.3)] text-[#0061a2]",
              )}
            >
              -{p.discount}
            </span>
          )}
          {trial && (
            <span className="ml-auto rounded-full bg-black/[0.06] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-[#5b6473]">
              Your trial
            </span>
          )}
        </div>
        <p className="text-[14px] leading-5 text-[#707070]">{plan.tagline}</p>
      </header>

      <div className="flex flex-col gap-1.5">
        <p className="flex items-end gap-2">
          {deal && (
            <s className="text-[22px] leading-none font-medium text-[rgba(183,10,13,0.5)] tabular-nums">
              <span className="sr-only">Regular price </span>${plan.regular}
            </s>
          )}
          <AnimatedNumber value={p.perMonth} prefix="$" className="text-[40px] leading-[32px] font-bold tracking-[-1.2px] text-black" />
          <span className="text-[15px] font-medium text-[#848484]">/month</span>
        </p>
        <p className="text-[13px] leading-5 text-[#707070]">
          {p.billed}
          {p.save && <span className="text-shimmer font-semibold"> · {p.save.toLowerCase()}</span>}
        </p>
      </div>

      <a
        href={UPGRADE_HREF}
        onClick={onClose}
        className={cn(
          "flex h-12 w-full items-center justify-center gap-2.5 rounded-full text-[16px] font-medium transition",
          hl
            ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-white hover:brightness-110"
            : "bg-[#0f0f0f] text-white hover:bg-black/80",
        )}
      >
        {deal ? (
          <>
            <img src={`${P}/gift-white.svg`} alt="" aria-hidden className="size-5" />
            Claim {p.discount} off
          </>
        ) : (
          `Get ${plan.name}`
        )}
      </a>

      <p className={cn("flex items-center gap-2.5 rounded-xl px-4 py-3 text-[14px] text-[#344054]", hl ? "bg-white/70" : "bg-white")}>
        <Sparkles className="size-4 text-[#b80068]" />
        <span>
          <strong className="font-bold text-black">{credits}</strong> AI credits / month
        </span>
      </p>

      <ul className="flex flex-col gap-2.5 border-t border-black/10 pt-4">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-[14px] leading-5 text-black">
            <img src={`${P}/check.svg`} alt="" aria-hidden className="w-[10px] shrink-0" />
            {f}
          </li>
        ))}
      </ul>
    </article>
  );
}
