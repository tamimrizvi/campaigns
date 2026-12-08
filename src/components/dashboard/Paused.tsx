"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Lock, LogOut, RotateCcw } from "lucide-react";

import { CHECKOUT_PLANS, openCheckout } from "@/lib/checkout";
import { useCountdown } from "@/lib/deal";
import { useChoice, useVariants, type PaidPlan } from "@/lib/variants";
import Paywall, { PaywallSheet } from "./Paywall";
import { PLAN_NAMES, paywallCopy } from "./bf/segments";

// A paused paid subscription: the dashboard stays locked until they come back. Two designs
// (settings panel): straight to the paywall with a "come back" coupon on top, like churned users,
// or this page with "View plans" (the same paywall, as a sheet, on the billing
// period they'd resume on) and "Resume subscription" (their plan as it was, at its usual price).
// No delete-my-data button: Black Friday is a way back in. Set in Roboto, like the product, except
// the Black Friday card, which keeps the campaign's DM Sans.
//
// The same page, without the resume row, is what someone who closed their account during their
// trial sees (`AccountDeleted`): they never had a plan, so "View plans" is the one way back.

const EASE = [0.16, 1, 0.3, 1] as const;
const SAVED = [
  "Posts, drafts and media",
  "Connected social accounts",
  "Analytics history",
];
const ON_HOLD = [
  "Publishing and queues",
  "Automations and RSS feeds",
  "Reports and live analytics",
];
// TODO: placeholder lists. Whether anything from the trial is kept after the account is closed
// isn't confirmed, so this promises what a plan brings, not that their old data is still there.
const BACK_WITH_A_PLAN = [
  "Scheduling across 11 networks",
  "AI captions in your brand’s voice",
  "Planner, inbox and analytics",
];
const CLOSED = [
  "Publishing and queues",
  "Automations and RSS feeds",
  "Reports and live analytics",
];

export default function Paused() {
  const design = useChoice("pausedScreen");
  const { user } = useVariants();
  if (design === "paywall") return <Paywall copy={paywallCopy(user)} />;
  return <PausedScreen />;
}

function useRise() {
  const reduce = useReducedMotion();
  return (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 14 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: EASE },
  });
}

function PausedScreen() {
  const { user } = useVariants();
  const plan = user.plan as PaidPlan;
  // Quarterly and yearly come back at their Black Friday price; monthly has no discount.
  const regular = CHECKOUT_PLANS[plan].regular;
  const price = CHECKOUT_PLANS[plan].prices[user.billing];
  const first = user.billing === "yearly" ? "year" : "quarter";

  return (
    <HoldScreen
      title="Your account is paused."
      sub="Everything’s saved for you."
      lists={[
        { title: "Saved for you", items: SAVED, tone: "saved" },
        { title: "On hold until you’re back", items: ON_HOLD, tone: "hold" },
      ]}
      resume={{
        label: price.discount ? (
          <>
            Or resume {PLAN_NAMES[plan]} {user.billing} for{" "}
            <s className="text-[#9aa1ab] tabular-nums">${regular}</s>{" "}
            <span className="font-medium text-[#1f2937] tabular-nums">
              ${Math.ceil(price.perMonth)}/mo
            </span>
            ,{" "}
            <span className="font-medium text-[#b80068]">
              {price.discount} off
            </span>{" "}
            your first {first}.
          </>
        ) : (
          <>
            Or resume {PLAN_NAMES[plan]} {user.billing} as it was,{" "}
            <span className="font-medium text-[#1f2937]">${regular}/mo</span>.
          </>
        ),
        // With a discount it goes through at the Black Friday price; monthly at the usual one.
        onResume: () =>
          openCheckout({
            plan,
            period: user.billing,
            resume: !price.discount,
          }),
      }}
    />
  );
}

/** Closed their account during their trial: the paused page, with plans as the one way back. */
export function AccountDeleted() {
  return (
    <HoldScreen
      title="Your account is closed."
      sub="Come back whenever you’re ready."
      lists={[
        {
          title: "Back when you pick a plan",
          items: BACK_WITH_A_PLAN,
          tone: "saved",
        },
        { title: "Closed with your account", items: CLOSED, tone: "hold" },
      ]}
    />
  );
}

/** No billing access, and the workspace is paused or cancelled: the same page, with no plans,
 * prices or buttons. Their admin is the one who can bring it back. */
export function MemberLocked({ status }: { status: "paused" | "churned" }) {
  const paused = status === "paused";
  return (
    <HoldScreen
      title={
        paused ? "Your workspace is paused." : "Your workspace’s plan ended."
      }
      sub="Ask your admin to bring it back."
      lists={[
        { title: "Saved for you", items: SAVED, tone: "saved" },
        { title: "On hold until it’s back", items: ON_HOLD, tone: "hold" },
      ]}
      dealLead="It costs less to restart:"
      dealNote="Your admin can restart it"
      askAdmin
    />
  );
}

/** The locked page: heading, two lists, the Black Friday card ("View plans" opens the paywall
 * as a sheet, or the caller's own plans), an optional "resume as it was" row and the support link. */
export function HoldScreen({
  title,
  sub,
  lists,
  dealLead = "Come back for up to",
  dealNote = "Your first term on any plan",
  plans,
  resume,
  askAdmin,
}: {
  title: string;
  sub: string;
  lists: [StateListProps, StateListProps];
  /** The Black Friday card's headline, before "50% off". */
  dealLead?: string;
  dealNote?: string;
  /** What "View plans" opens; defaults to the app's paywall sheet. */
  plans?: (close: () => void) => React.ReactNode;
  /** Their plan as it was, at its usual price (paused subscriptions). */
  resume?: { label: React.ReactNode; onResume: () => void };
  /** Members without billing access: words in place of the View plans button. */
  askAdmin?: boolean;
}) {
  const { user, paywallOpen, setPaywallOpen } = useVariants();
  const rise = useRise();
  const t = useCountdown();

  return (
    <div className="font-scope-roboto relative min-h-svh overflow-hidden bg-[#f6f7fb] text-[#1f2937]">
      {/* Soft colour wash and a dotted grid that fades out from the middle */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-32 size-[520px] rounded-full bg-[#bfdbfe] opacity-60 blur-[120px]" />
        <div className="absolute -top-24 -right-40 size-[480px] rounded-full bg-[#fbcfe8] opacity-60 blur-[120px]" />
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(100,116,139,0.18)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
      </div>

      <header className="relative z-10 flex justify-end px-5 py-4 md:absolute md:top-0 md:right-0 md:px-8 md:py-5">
        <button
          type="button"
          className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#e3e6ee] bg-white/70 px-3.5 text-[14px] text-[#4b5563] backdrop-blur transition hover:bg-white"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </header>

      <main className="relative mx-auto flex w-full max-w-[600px] flex-col items-center px-4 pt-6 pb-12 text-center md:min-h-svh md:justify-center md:py-16">
        <motion.div {...rise(0)} className="flex flex-col items-center gap-3">
          <h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.03em] md:text-[38px]">
            {title}
            <span className="block text-[#8a93a3]">{sub}</span>
          </h1>
        </motion.div>

        {/* What's kept, and what waits for them */}
        <motion.div
          {...rise(0.2)}
          className="mt-7 grid w-full overflow-hidden rounded-[22px] border border-white bg-white/75 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04),0_12px_32px_rgba(16,24,40,0.06)] backdrop-blur-xl sm:grid-cols-2"
        >
          <StateList {...lists[0]} />
          <StateList {...lists[1]} />
        </motion.div>

        {/* The Black Friday way back */}
        <motion.div
          {...rise(0.3)}
          className="font-scope-dm relative mt-4 flex w-full flex-col gap-4 overflow-hidden rounded-[22px] bg-[linear-gradient(135deg,#2b0a20_0%,#5c0c40_55%,#8f0a5c_100%)] p-5 text-left text-white shadow-[0_16px_40px_rgba(143,10,92,0.28)] sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-[#ee0086] opacity-40 blur-[60px]"
          />
          <div className="relative flex flex-col gap-1.5">
            <span className="w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.08em] uppercase">
              Cyber Monday
            </span>
            <p className="text-[20px] leading-tight font-semibold tracking-[-0.02em]">
              {dealLead} <span className="text-[#fcb5dd]">50% off</span>
            </p>
            <p className="text-[13px] text-white/70">
              {dealNote} · ends in{" "}
              <span className="font-medium text-white tabular-nums">
                {Number(t.days)}d {t.hours}h {t.minutes}m
              </span>
            </p>
          </div>
          {askAdmin ? (
            <span className="relative shrink-0 rounded-full bg-white/15 px-4 py-2.5 text-center text-[14px] font-medium text-white">
              Ask your admin
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setPaywallOpen(true)}
              className="relative flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[#8f0a5c] transition hover:bg-[#fff0f8] sm:w-auto"
            >
              View plans
              <ArrowRight className="size-4" />
            </button>
          )}
        </motion.div>

        {/* Or just carry on as before */}
        {resume && (
          <motion.div
            {...rise(0.38)}
            className="mt-3 flex w-full flex-col items-center justify-between gap-3 rounded-[22px] border border-[#e6e8ee] bg-white/70 p-4 text-left backdrop-blur sm:flex-row sm:pl-6"
          >
            <p className="text-[14px] leading-5 text-[#5b6473]">
              {resume.label}
            </p>
            <button
              type="button"
              onClick={resume.onResume}
              className="flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#dfe3ea] bg-white px-5 text-[14px] font-medium text-[#1f2937] transition hover:border-[#c9ced8] hover:bg-[#f7f8fb] sm:w-auto"
            >
              <RotateCcw className="size-4" />
              Resume subscription
            </button>
          </motion.div>
        )}

        <motion.p {...rise(0.45)} className="mt-6 text-[14px] text-[#5b6473]">
          Need help?{" "}
          <a href="#" className="font-medium text-[#1d6fdf] hover:underline">
            Contact support
          </a>
        </motion.p>
      </main>

      {paywallOpen &&
        (plans ? (
          plans(() => setPaywallOpen(false))
        ) : (
          <PaywallSheet
            copy={paywallCopy(user)}
            onClose={() => setPaywallOpen(false)}
          />
        ))}
    </div>
  );
}

export type StateListProps = {
  title: string;
  items: string[];
  tone: "saved" | "hold";
};

function StateList({ title, items, tone }: StateListProps) {
  const saved = tone === "saved";
  return (
    <div
      className={
        saved
          ? "p-5"
          : "border-t border-[#eef0f4] bg-[#fafbfc]/70 p-5 sm:border-t-0 sm:border-l"
      }
    >
      <p className="text-[12px] font-semibold tracking-[0.06em] text-[#8a93a3] uppercase">
        {title}
      </p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {items.map((i) => (
          <li
            key={i}
            className="flex items-center gap-2.5 text-[14px] text-[#374151]"
          >
            <span
              className={
                saved
                  ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-[#dcfce7] text-[#16a34a]"
                  : "flex size-5 shrink-0 items-center justify-center rounded-full bg-[#eef0f4] text-[#8a93a3]"
              }
            >
              {saved ? (
                <Check className="size-3" strokeWidth={3} />
              ) : (
                <Lock className="size-3" />
              )}
            </span>
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}
