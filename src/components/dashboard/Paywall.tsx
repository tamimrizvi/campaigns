"use client";
/* eslint-disable @next/next/no-img-element */
import { ArrowLeft, ChevronDown } from "lucide-react";

import ApiPlan from "@/components/ApiPlan";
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
