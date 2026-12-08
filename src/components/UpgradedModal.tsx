"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { ModalFrame } from "@/components/dashboard/trial/UpgradeModals";
import { AnimatedNumber } from "@/components/ui/animated-number";
import {
  CHECKOUT_PLANS,
  PERIOD_MONTHS,
  closeCheckout,
  type PlanCheckoutRequest,
} from "@/lib/checkout";
import { cn } from "@/lib/utils";
import { useVariants, type PaidPlan } from "@/lib/variants";

// Paid members already have a card on file, so an upgrade in the app doesn't go through the
// checkout: it happens at once and this celebrates it (Figma 59703:23476). A badge springs in and
// draws its check, confetti bursts from it, the copy rises and their Black Friday saving counts
// up. Its button closes it and moves the prototype onto the new plan.

const EASE = [0.16, 1, 0.3, 1] as const;

export function UpgradedModal({ req }: { req: PlanCheckoutRequest }) {
  const { user, setUser, setPaywallOpen, setSurface } = useVariants();
  const from = user.plan as PaidPlan;
  const to = req.plan === "api" ? from : (req.plan as PaidPlan);
  const plan = CHECKOUT_PLANS[req.plan];
  const p = plan.prices[req.period];
  const months = PERIOD_MONTHS[req.period];
  const addOn = req.addOn;
  const samePlan = to === from;
  // Cancel scheduled or paused, back on the same plan: a reactivation, not an upgrade.
  const resumed = samePlan && user.status === "paused";
  const reactivated =
    samePlan && (user.status === "cancel-scheduled" || resumed);
  // Just an add-on on the plan they already have: no plan charge and no plan saving.
  const addOnOnly = Boolean(addOn) && samePlan && req.period === user.billing;
  // An add-on bought with a discounted plan takes the plan's discount too, when it says so.
  const addOnOff =
    addOn?.discounted && !addOnOnly && !req.resume
      ? addOn.monthly * months * (1 - p.due / (plan.regular * months))
      : 0;
  const charged =
    (addOnOnly
      ? 0
      : req.resume
        ? Math.ceil(plan.regular * months)
        : Math.ceil(p.due)) +
    (addOn ? Math.ceil(addOn.monthly * months - addOnOff) : 0);
  const saved =
    addOnOnly || req.resume
      ? 0
      : Math.round(plan.regular * months - p.due + addOnOff);

  // Only a new plan has something new to explore; the rest carry on.
  const cta = addOnOnly
    ? `Open ${addOn!.name}`
    : reactivated
      ? "Continue where I left off"
      : samePlan
        ? "Continue"
        : "Start exploring";

  const done = () => {
    closeCheckout();
    setPaywallOpen(false);
    setSurface(null);
    // The prototype moves onto the new plan, so the dashboard reflects the upgrade.
    // A new subscription: a cancel-scheduled one is active again.
    setUser({ ...user, plan: to, billing: req.period, status: "active" });
  };

  const nextCharge = new Date();
  nextCharge.setMonth(nextCharge.getMonth() + months);
  return (
    <Celebration
      title={
        addOnOnly
          ? "You’re all set."
          : reactivated
            ? "Your plan is back."
            : "You’ve been upgraded."
      }
      accent={
        addOnOnly
          ? `${addOn!.name} is on.`
          : reactivated
            ? `${plan.name} is ${resumed ? "resumed" : "reactivated"}.`
            : samePlan
              ? `${plan.name}, now ${req.period}.`
              : `Welcome to ${plan.name}.`
      }
      body={`$${charged.toLocaleString("en-US")} charged to your card on file. ${
        addOnOnly
          ? "It’s ready to use, starting now."
          : addOn
            ? (addOn.line ?? `${addOn.name} is on too.`)
            : resumed
              ? "Publishing, automations and analytics are back on."
              : samePlan
                ? "Same plan, nothing to set up again."
                : "Everything’s unlocked, starting now."
      }`}
      reward={
        saved > 0
          ? {
              label: "Cyber Monday price, locked in",
              sub: `$${Math.ceil(p.perMonth)}/mo for your first ${req.period === "yearly" ? "year" : "quarter"}`,
              saved,
            }
          : undefined
      }
      cta={cta}
      footnote={`Receipt sent to your email · Renews ${nextCharge.toLocaleDateString(
        "en-US",
        { month: "short", day: "numeric", year: "numeric" },
      )}`}
      onDone={done}
    />
  );
}

/**
 * The celebration itself (Figma 59703:23476): the badge springs in and draws its check, confetti
 * bursts from it, the copy rises and the saving counts up. Shared by plan upgrades and by add-on
 * purchases (Lifetime Deal), which pass their own words.
 */
export function Celebration({
  title,
  accent,
  body,
  reward,
  cta,
  footnote,
  onDone,
}: {
  title: string;
  /** The second, magenta line of the heading. */
  accent: string;
  body: string;
  /** The green "You saved" card; left out when nothing was saved. */
  reward?: { label: string; sub: string; saved: number };
  cta: string;
  footnote: string;
  onDone: () => void;
}) {
  const reduce = useReducedMotion();
  const saved = reward?.saved ?? 0;
  // The saving counts up from zero once the badge has landed.
  const [shownSaved, setShownSaved] = useState(reduce ? saved : 0);
  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setShownSaved(saved), 1000);
    return () => clearTimeout(t);
  }, [saved, reduce]);
  const rise = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 10 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: EASE },
  });

  return (
    <>
      {/* Outside the dialog, whose entrance transform would trap a fixed canvas */}
      <Confetti />
      <ModalFrame
        labelId="upgraded-title"
        onClose={onDone}
        tone="light"
        className="font-scope-dm md:max-w-[458px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
        closeClassName="top-3 right-3 size-8 bg-white/70 backdrop-blur-[8px] md:top-4 md:right-4"
      >
        <div className="flex flex-col">
          {/* The badge */}
          <div
            data-upgraded="hero"
            className="relative flex h-[172px] items-center justify-center overflow-hidden rounded-t-[inherit] bg-[radial-gradient(120%_90%_at_50%_100%,#fde4f1_0%,#f6f0ff_45%,#eef5ff_100%)] [@media(max-height:640px)]:h-[132px]"
          >
            <Rays />
            <Sparkle className="top-8 left-[22%] size-3" delay={0.7} />
            <Sparkle className="top-14 right-[20%] size-4" delay={0.85} />
            <Sparkle className="bottom-8 left-[30%] size-2.5" delay={1} />
            <Sparkle className="right-[30%] bottom-10 size-2" delay={1.1} />
            <Badge />
          </div>

          <div className="flex flex-col gap-6 px-6 py-8 md:px-7 [@media(max-height:640px)]:gap-4 [@media(max-height:640px)]:py-5">
            <motion.div
              {...rise(0.55)}
              className="flex flex-col items-center gap-2 text-center"
            >
              <h2
                id="upgraded-title"
                className="text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] text-black"
              >
                {title}
                <span
                  data-upgraded="accent"
                  className="block bg-gradient-to-r from-[#950054] via-[#cb0976] to-[#ee0086] bg-clip-text text-transparent"
                >
                  {accent}
                </span>
              </h2>
              <p className="max-w-[402px] text-[14px] leading-5 text-[#5b6473]">
                {body}
              </p>
            </motion.div>

            {/* The reward */}
            {reward && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.55, delay: 0.75, ease: EASE }}
                className="relative flex items-center justify-between gap-3 overflow-hidden rounded-[18px] bg-[linear-gradient(162deg,#0f3d26_8%,#1d5c3c_92%)] px-4 py-3.5 text-white"
              >
                <span
                  aria-hidden
                  className="reward-sheen pointer-events-none absolute inset-0"
                />
                <span className="relative flex flex-col">
                  <span className="text-[14px] font-medium text-[#b9f3d0]">
                    {reward.label}
                  </span>
                  <span className="text-[13px] text-white/75">
                    {reward.sub}
                  </span>
                </span>
                <span className="relative flex flex-col items-end">
                  <span className="text-[11px] font-medium tracking-[0.06em] text-[#b9f3d0] uppercase">
                    You saved
                  </span>
                  <AnimatedNumber
                    value={shownSaved}
                    prefix="$"
                    duration={1.2}
                    className="text-[28px] leading-none font-semibold tracking-[-0.02em]"
                  />
                </span>
              </motion.div>
            )}

            <motion.div
              {...rise(0.9)}
              className="flex flex-col items-center gap-2"
            >
              <button
                type="button"
                onClick={onDone}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1d6fdf] text-[16px] font-medium text-white transition hover:bg-[#185fc0]"
              >
                {cta}
                <ArrowRight className="size-4" />
              </button>
              <p className="text-center text-[12px] text-[#848484]">
                {footnote}
              </p>
            </motion.div>
          </div>
        </div>
      </ModalFrame>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* The badge: a magenta disc that springs in, draws its check and       */
/* sends out two rings                                                  */
/* ------------------------------------------------------------------ */

function Badge() {
  const reduce = useReducedMotion();
  return (
    <div className="relative flex size-24 items-center justify-center [@media(max-height:640px)]:scale-[0.8]">
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          aria-hidden
          initial={{ scale: 0.8, opacity: 0 }}
          animate={
            reduce ? { opacity: 0 } : { scale: [0.8, 2.1], opacity: [0.55, 0] }
          }
          transition={{
            duration: 1.3,
            delay: 0.55 + i * 0.25,
            ease: "easeOut",
          }}
          data-upgraded="ring"
          className="absolute inset-0 rounded-full border-2 border-[#ee0086]"
        />
      ))}
      <motion.div
        initial={reduce ? false : { scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
        data-upgraded="badge"
        className="relative flex size-24 items-center justify-center rounded-full bg-[conic-gradient(from_200deg,#950054,#ee0086,#ff7ac2,#cb0976,#950054)] shadow-[0_18px_40px_rgba(203,9,118,0.35),inset_0_2px_0_rgba(255,255,255,0.35)]"
      >
        <span
          data-upgraded="core"
          className="absolute inset-[6px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#ff4fae_0%,#c4006f_70%)]"
        />
        <svg
          viewBox="0 0 48 48"
          data-upgraded="tick"
          className="relative size-12 text-white"
          aria-hidden
        >
          <motion.path
            d="M13 25.5 21 33l14.5-17"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.42, ease: "easeOut" }}
          />
        </svg>
      </motion.div>
    </div>
  );
}

/** Slow-turning light rays behind the badge. */
function Rays() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      initial={{ opacity: 0, rotate: 0 }}
      animate={{ opacity: 1, rotate: reduce ? 0 : 360 }}
      transition={{
        opacity: { duration: 0.8, delay: 0.3 },
        rotate: { duration: 40, repeat: Infinity, ease: "linear" },
      }}
      data-upgraded="rays"
      className="absolute size-[420px] rounded-full bg-[repeating-conic-gradient(from_0deg,rgba(238,0,134,0.09)_0deg_8deg,transparent_8deg_22deg)] [mask-image:radial-gradient(circle,#000_20%,transparent_62%)]"
    />
  );
}

function Sparkle({ className, delay }: { className: string; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 16 16"
      initial={reduce ? false : { scale: 0, opacity: 0, rotate: -45 }}
      animate={
        reduce
          ? { opacity: 1 }
          : { scale: [0, 1.2, 1], opacity: [0, 1, 0.9], rotate: 0 }
      }
      transition={{ duration: 0.6, delay, ease: EASE }}
      data-upgraded="sparkle"
      className={cn("absolute fill-[#ee0086]", className)}
    >
      <path d="M8 0c.5 4.2 3.8 7.5 8 8-4.2.5-7.5 3.8-8 8-.5-4.2-3.8-7.5-8-8 4.2-.5 7.5-3.8 8-8Z" />
    </motion.svg>
  );
}

/* ------------------------------------------------------------------ */
/* Confetti: one burst from the badge, drawn on a full-screen canvas    */
/* ------------------------------------------------------------------ */

// The lime theme swaps the three magentas for limes (the other colours stay).
const LIME_COLORS = ["#9bcc22", "#b2d534", "#e2fb9a"];
const COLORS = [
  "#cb0976",
  "#ee0086",
  "#ff7ac2",
  "#1d6fdf",
  "#9fd4f8",
  "#8ef0b8",
  "#fbbf24",
];

function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || reduce) return;
    const lime = document.documentElement.dataset.theme === "flat-lime";
    const colors = lime ? [...LIME_COLORS, ...COLORS.slice(3)] : COLORS;
    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Burst from where the badge sits (centre of the dialog's top band).
    const dialog = document
      .getElementById("upgraded-title")
      ?.closest("[role=dialog]");
    const box = dialog?.getBoundingClientRect();
    const ox = box ? box.left + box.width / 2 : innerWidth / 2;
    const oy = box ? box.top + 94 : innerHeight / 3;

    const parts = Array.from({ length: 140 }, () => {
      const a = Math.random() * Math.PI * 2;
      const v = 6 + Math.random() * 9;
      return {
        x: ox,
        y: oy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 5,
        w: 6 + Math.random() * 6,
        h: 3 + Math.random() * 5,
        r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        c: colors[(Math.random() * colors.length) | 0],
        round: Math.random() < 0.3,
      };
    });

    let raf = 0;
    let start = 0;
    const tick = (t: number) => {
      start ||= t;
      const age = (t - start) / 1000;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of parts) {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.32;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 1.6) / 1.2);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.h / 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else
          ctx.fillRect(
            -p.w / 2,
            -p.h / 2,
            p.w,
            p.h * Math.abs(Math.cos(p.r * 2)),
          );
        ctx.restore();
      }
      if (age < 2.9) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    // Lands with the check.
    const t = setTimeout(() => (raf = requestAnimationFrame(tick)), 520);
    addEventListener("resize", resize);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
    };
  }, [reduce]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] h-svh w-screen"
    />
  );
}
