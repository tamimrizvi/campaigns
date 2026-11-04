"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Clock, Lock, Minus, Sparkles, X } from "lucide-react";

import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";
import { ACTIVE_TRIALS, isPaid, useChoice, useVariants, userKey, type Billing, type PaidPlan } from "@/lib/variants";
import { Dismiss, InlineCountdown, ModalFrame, Trust } from "../trial/UpgradeModals";
import { openCheckout } from "@/lib/checkout";
import {
  CURRENT_PER_MONTH,
  GATES,
  LIMITS,
  OFFERS,
  PLAN_NAMES,
  PLAN_SHORT,
  PLAN_SPECS,
  fmtPrice,
  limitTarget,
  offerForPlan,
  offersFor,
  segmentCopy,
  type GateId,
  type LimitId,
  type Offer,
  type OfferId,
  type SegmentCopy,
} from "./segments";

// Black Friday surfaces for paid users. Every segment sees the same UI; the words and the
// offers come from segments.ts.

// Where the upgrade button goes for now (the landing page's plan cards).
const ARRIVAL_DELAY_MS = 1500;
const SNACKBAR_MS = 30_000;

type BfUser = { plan: PaidPlan; billing: Billing; copy: SegmentCopy; offers: Offer[] };

/**
 * The paid user you're viewing as, when they get Black Friday surfaces: not churned (they get
 * the paywall) and not already on the best deal (Agency yearly). Cancel-scheduled and paused
 * users get the active-plan flow until they have their own.
 */
export function useBfUser(): BfUser | null {
  const { user } = useVariants();
  if (!isPaid(user.plan) || user.status === "churned") return null;
  const copy = segmentCopy(user.plan, user.billing);
  if (!copy) return null;
  return { plan: user.plan, billing: user.billing, copy, offers: offersFor(user.plan, user.billing) };
}

const PERIOD_LABEL: Record<Billing, string> = { monthly: "Monthly", quarterly: "Quarterly", yearly: "Yearly" };
const offerName = (o: Offer) => `${PLAN_SHORT[o.plan]} ${PERIOD_LABEL[o.period]}`;

/** "Switch & save $331" on the same plan, "Upgrade & save $834" when moving up. */
function ctaFor(bf: BfUser, o: Offer) {
  return `${o.plan === bf.plan ? "Switch" : "Upgrade"} & save ${o.save}`;
}

/** Close the surface, then open the checkout on the offer's plan and period. */
function checkout(offer: Offer, onClose: () => void) {
  onClose();
  openCheckout({ plan: offer.plan, period: offer.period });
}

/* ------------------------------------------------------------------ */
/* Persistent banner                                                   */
/* ------------------------------------------------------------------ */

export function BfTopBanner() {
  const bf = useBfUser();
  const { user, setSurface, setTrialModalOpen } = useVariants();
  const on = useChoice("topBanner") === "on";
  const trial = ACTIVE_TRIALS.includes(user.plan);
  if (!on || (!bf && !trial)) return null;

  // "Black Friday: upgrade and save 40% on Advanced" (bold from the discount on, as in the design).
  // Trials aren't pushed to the plan they're trying: the banner opens every plan.
  let message;
  if (bf) {
    const o = OFFERS[bf.copy.featured];
    message = (
      <>
        {o.plan === bf.plan ? `go ${o.period} and save ` : "upgrade and save "}
        <span className="font-bold">
          {o.discount} on {PLAN_SHORT[o.plan]}
        </span>
      </>
    );
  } else {
    message = (
      <>
        keep everything from your trial for <span className="font-bold">up to 50% off</span>
      </>
    );
  }

  return (
    <div className="relative z-20 flex items-center justify-center overflow-hidden bg-[#b80068] px-3 py-1.5 text-white">
      <BannerGlows />
      <div className="relative flex min-w-0 items-center gap-3 md:gap-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img src="/assets/banner/hourglass.svg" alt="" aria-hidden className="banner-hourglass hidden size-6 shrink-0 sm:block" />
          <BannerCountdown className="hidden sm:flex" />
          <p className="min-w-0 text-[13px] leading-4 tracking-[0.3px] sm:text-base sm:leading-normal sm:tracking-[0.48px] lg:whitespace-nowrap">
            <span className="font-bold">Black Friday:</span> {message}
          </p>
        </div>
        <button
          type="button"
          onClick={() => (bf ? setSurface({ kind: "upgrade" }) : setTrialModalOpen(true))}
          className="banner-cta relative shrink-0 cursor-pointer overflow-hidden rounded-full bg-white px-3 py-1 text-[13px] font-medium tracking-[0.48px] whitespace-nowrap text-black drop-shadow-[0px_8px_5px_rgba(45,60,81,0.02)] transition hover:bg-[#fdf1f7] sm:px-4 sm:py-1.5 sm:text-base"
        >
          Claim now
        </button>
      </div>
    </div>
  );
}

/** Two soft dark glows drifting across the magenta (banner and the trial plans modal). */
export function BannerGlows() {
  return (
    <>
      <span aria-hidden className="banner-glow-left pointer-events-none absolute top-[20px] left-[-8%] h-[200px] w-[50%] rounded-full bg-black/55 blur-[70px]" />
      <span aria-hidden className="banner-glow-right pointer-events-none absolute top-[-170px] right-[-18%] h-[200px] w-[66%] rounded-full bg-black/55 blur-[70px]" />
    </>
  );
}

/** d/h/m/s boxes on a dark chip; each digit rolls in when it changes. */
export function BannerCountdown({ className }: { className?: string }) {
  const { days, hours, minutes, seconds } = useCountdown();
  const units = [
    { value: days, unit: "d" },
    { value: hours, unit: "h" },
    { value: minutes, unit: "m" },
    { value: seconds, unit: "s" },
  ];
  return (
    <div
      role="timer"
      aria-label={`${days} days ${hours} hours ${minutes} minutes left`}
      className={cn("shrink-0 items-center gap-0.5 rounded-[10px] bg-black/60 px-0.5", className)}
    >
      {units.map((u, i) => (
        <span key={u.unit} className="flex items-center gap-0.5">
          {i > 0 && <span aria-hidden className="h-[21px] w-px rounded-full bg-[#3e3e3e]" />}
          <span className="flex items-center gap-1 overflow-hidden px-1.5 py-2 text-base leading-none font-medium tracking-[0.48px] tabular-nums">
            {/* Re-keyed on change, so each new value rolls in */}
            <span key={u.value} className="banner-digit text-white">
              {u.value}
            </span>
            <span className="text-[#b3b1b1]">{u.unit}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard banner (below Content Creation & Automation Tools)        */
/* ------------------------------------------------------------------ */

export function BfHomeBanner() {
  const bf = useBfUser();
  const on = useChoice("homeBanner") === "on";
  const { setSurface } = useVariants();
  if (!bf || !on) return null;
  const featured = OFFERS[bf.copy.featured];
  return (
    <DealCard
      badge={bf.copy.badge}
      title={bf.copy.title}
      accent={bf.copy.accent}
      body={bf.copy.body}
      offer={featured}
      cta={bf.copy.cta}
      onCta={() => setSurface({ kind: "upgrade" })}
      labelId="bf-home-banner"
    />
  );
}

/** Dark campaign card shared by the dashboard and the Billing & plan page. */
export function DealCard({
  badge,
  title,
  accent,
  body,
  offer,
  cta,
  onCta,
  labelId,
}: {
  badge: string;
  title: string;
  accent?: string;
  body: string;
  offer: Offer;
  cta: string;
  onCta: () => void;
  labelId: string;
}) {
  return (
    <section
      aria-labelledby={labelId}
      className="relative overflow-hidden rounded-[22px] p-5 text-white md:p-7"
      style={{ backgroundImage: "linear-gradient(120deg, #0f0f0f 0%, #111 40%, #000509 60%, #3c0022 100%)" }}
    >
      <img aria-hidden src="/assets/paywall/glow.svg" alt="" className="pointer-events-none absolute -top-[300px] left-1/2 w-[1600px] max-w-none -translate-x-1/2 opacity-70" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="flex max-w-[640px] flex-col gap-3">
          <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1 text-xs font-semibold italic">{badge}</span>
          <h2 id={labelId} className="font-display text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] md:text-[32px]">
            {title}
            {accent && (
              <>
                <br />
                <span className="text-[#fcb5dd]">{accent}</span>
              </>
            )}
          </h2>
          <p className="text-sm leading-6 text-white/75 md:text-[15px]">{body}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 lg:w-[300px]">
          <div className="flex items-end justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
            <span className="flex flex-col">
              <span className="text-xs text-white/60">{offerName(offer)}</span>
              <span className="font-display text-2xl font-semibold tabular-nums">
                {fmtPrice(offer.perMonth)}
                <span className="text-sm font-normal text-white/60">/mo</span>
              </span>
            </span>
            <span className="flex flex-col items-end gap-1">
              <span className="rounded-full bg-[#0099ff]/20 px-2 py-0.5 text-[11px] font-bold text-[#7cc4ff]">-{offer.discount}</span>
              <s className="text-xs text-white/45 tabular-nums">{fmtPrice(offer.regular)}/mo</s>
            </span>
          </div>
          <CtaButton label={cta} onClick={onCta} />
          <InlineCountdown className="justify-center text-xs" />
        </div>
      </div>
    </section>
  );
}

function CtaButton({ label, onClick, href, className }: { label: string; onClick?: () => void; href?: string; className?: string }) {
  const cls = cn(
    "flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-base font-medium text-white transition hover:brightness-110",
    className,
  );
  const inner = (
    <>
      <img src="/assets/modals/gift.svg" alt="" aria-hidden className="size-5" />
      {label}
    </>
  );
  return href ? (
    <a href={href} onClick={onClick} className={cls}>
      {inner}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Arrival: modal on the first session, snackbar on later ones         */
/* ------------------------------------------------------------------ */

export function BfSurfaces() {
  const bf = useBfUser();
  const { user, surface, setSurface, sessionReplay } = useVariants();
  const session = useChoice("session");
  const key = userKey(user);

  useEffect(() => {
    if (!bf || session === "off") return;
    const shownKey = `cs-bf-session-${key}`;
    try {
      if (sessionStorage.getItem(shownKey)) return;
    } catch {}
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem(shownKey, "1");
      } catch {}
      setSurface({ kind: session === "first" ? "upgrade" : "snackbar" });
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(t);
    // `bf` is derived from the user; the key covers it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, session, sessionReplay, setSurface]);

  if (!bf || !surface) return null;
  const close = () => setSurface(null);
  if (surface.kind === "upgrade") return <BfUpgradeModal bf={bf} onClose={close} />;
  if (surface.kind === "snackbar") return <BfSnackbar bf={bf} onClose={close} />;
  if (surface.kind === "gate") return <GateModal bf={bf} gate={surface.gate as GateId} onClose={close} />;
  return <LimitModal bf={bf} limit={surface.limit as LimitId} onClose={close} />;
}

/* ------------------------------------------------------------------ */
/* Snackbar                                                            */
/* ------------------------------------------------------------------ */

function BfSnackbar({ bf, onClose }: { bf: BfUser; onClose: () => void }) {
  const { setSurface } = useVariants();
  const [paused, setPaused] = useState(false);
  const left = useRef(SNACKBAR_MS);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // Closes itself after 30s; hovering or focusing it pauses the clock.
  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const t = setTimeout(() => closeRef.current(), left.current);
    return () => {
      clearTimeout(t);
      left.current -= Date.now() - started;
    };
  }, [paused]);

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="snackbar-in fixed inset-x-3 bottom-3 z-[65] overflow-hidden rounded-2xl border border-[#303030] bg-[#0f0f0f] font-sans text-white shadow-[0_16px_40px_rgba(0,0,0,0.35)] md:right-auto md:bottom-5 md:left-[106px] md:w-[380px]"
    >
      <div className="flex gap-3 p-4 pr-12">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#950054] to-[#cb0976]">
          <img src="/assets/modals/gift.svg" alt="" aria-hidden className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-[15px] font-semibold">{bf.copy.snackTitle}</p>
          <p className="text-[13px] leading-5 text-white/70">{bf.copy.snackBody}</p>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSurface({ kind: "upgrade" })}
              className="cursor-pointer rounded-full bg-[#950054] px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap transition hover:brightness-110"
            >
              See my deal
            </button>
            <TimeLeft />
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        className="absolute top-3 right-3 flex size-7 cursor-pointer items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
      >
        <X className="size-4" />
      </button>
      {/* Time left before it closes itself */}
      <span
        aria-hidden
        className="snackbar-timer absolute bottom-0 left-0 h-[3px] w-full origin-left bg-[#fcb5dd]"
        style={{ animationDuration: `${SNACKBAR_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
      />
    </div>
  );
}

function TimeLeft() {
  const { days, hours } = useCountdown();
  return (
    <span className="flex items-center gap-1.5 text-xs whitespace-nowrap text-white/70 tabular-nums">
      <Clock className="size-3.5 text-[#fcb5dd]" />
      {days}d {hours}h left
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Upgrade modal                                                       */
/* ------------------------------------------------------------------ */

function BfUpgradeModal({ bf, onClose }: { bf: BfUser; onClose: () => void }) {
  const { setPaywallOpen } = useVariants();
  const [selected, setSelected] = useState<OfferId>(bf.copy.featured);
  const offer = OFFERS[selected];
  const cta = ctaFor(bf, offer);

  return (
    <ModalFrame
      labelId="bf-upgrade-title"
      onClose={onClose}
      className="md:max-w-[940px]"
      footer={
        <div className="flex flex-col gap-2">
          <CtaButton label={cta} onClick={() => checkout(offer, onClose)} />
          <p className="text-center text-xs text-white/55">{offer.billed}</p>
        </div>
      }
    >
      <div className="grid md:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4 px-5 pt-5 pb-6 md:p-8">
          <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-xs font-semibold italic">
            {bf.copy.badge}
          </span>
          <h2 id="bf-upgrade-title" className="font-display text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] md:text-[28px]">
            {bf.copy.title}
            <br />
            <span className="text-[#fcb5dd]">{bf.copy.accent}</span>
          </h2>
          <p className="text-sm leading-6 text-white/70">{bf.copy.body}</p>
          <InlineCountdown />
          <CompareNow bf={bf} offer={offer} />
          <button
            type="button"
            onClick={() => {
              onClose();
              setPaywallOpen(true);
              window.scrollTo({ top: 0 });
            }}
            className="flex w-fit cursor-pointer items-center gap-1.5 text-sm font-medium text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            View all plans and features
            <ArrowUpRight className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 border-white/10 px-5 pb-6 md:border-l md:bg-white/[0.02] md:p-8">
          <p className="text-sm font-semibold text-white/80">Your Black Friday deals</p>
          <OfferOptions bf={bf} value={selected} onChange={setSelected} />
          <div className="hidden flex-col gap-4 md:flex">
            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm text-white/60">Due today</span>
              <span className="font-display text-xl font-semibold tabular-nums">{offer.upfront}</span>
            </div>
            <CtaButton label={cta} onClick={() => checkout(offer, onClose)} />
          </div>
          <Trust />
          <Dismiss onClose={onClose} label="Maybe later" />
        </div>
      </div>
    </ModalFrame>
  );
}

function OfferOptions({ bf, value, onChange }: { bf: BfUser; value: OfferId; onChange: (id: OfferId) => void }) {
  return (
    <div role="radiogroup" aria-label="Black Friday deals" className="flex flex-col gap-2.5">
      {bf.offers.map((o) => {
        const selected = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.id)}
            className={cn(
              "relative flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition",
              selected ? "border-[#fcb5dd]/70 bg-white/[0.06]" : "border-[#303030] hover:border-white/25",
            )}
          >
            <span
              aria-hidden
              className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border-2", selected ? "border-[#fcb5dd]" : "border-white/30")}
            >
              {selected && <span className="size-2.5 rounded-full bg-[#fcb5dd]" />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                {offerName(o)}
                <span className="rounded-full bg-[#0099ff]/20 px-2 py-0.5 text-[11px] font-bold text-[#7cc4ff]">-{o.discount}</span>
              </span>
              <span className="text-xs text-white/55">{o.billed}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end">
              <span className="text-[15px] font-semibold tabular-nums">
                {fmtPrice(o.perMonth)}
                <span className="text-xs font-normal text-white/55">/mo</span>
              </span>
              <s className="text-xs text-white/40 tabular-nums">{fmtPrice(o.regular)}/mo</s>
            </span>
            {o.id === bf.copy.featured && (
              <span className="absolute -top-2.5 right-4 rounded-full bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                {o.plan === bf.plan ? "Best for you" : "Recommended"}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

type Row = { label: string; now: string | boolean; next: string | boolean };

/** "Now" vs the selected deal; rows that change are highlighted. Same-plan deals only differ in price. */
function CompareNow({ bf, offer }: { bf: BfUser; offer: Offer }) {
  const a = PLAN_SPECS[bf.plan];
  const b = PLAN_SPECS[offer.plan];
  const all: Row[] = [
    { label: "Price", now: `${fmtPrice(CURRENT_PER_MONTH[`${bf.plan}-${bf.billing}`])}/mo`, next: `${fmtPrice(offer.perMonth)}/mo` },
    { label: "Social accounts", now: String(a.accounts), next: String(b.accounts) },
    { label: "Workspaces", now: a.workspaces, next: b.workspaces },
    { label: "Users", now: a.users, next: b.users },
    { label: "AI credits / month", now: a.credits, next: b.credits },
    { label: "Social inbox", now: a.inbox, next: b.inbox },
    { label: "Approval workflows", now: a.approvals, next: b.approvals },
    { label: "EasyConnect for clients", now: a.easyConnect, next: b.easyConnect },
    { label: "Support", now: a.support, next: b.support },
  ];
  const changed = all.filter((r) => r.now !== r.next);
  const samePlan = offer.plan === bf.plan;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#303030] text-sm">
      <div className="grid grid-cols-[1fr_88px_104px] items-end gap-2 border-b border-white/10 px-4 py-2.5 text-xs text-white/50">
        <span>{samePlan ? "Same plan, lower price" : "What you get"}</span>
        <span className="text-center">Now</span>
        <span className="text-center font-semibold text-[#fcb5dd]">{offerName(offer)}</span>
      </div>
      <ul>
        {changed.map((r) => (
          <li key={r.label} className="grid grid-cols-[1fr_88px_104px] items-center gap-2 px-4 py-2 odd:bg-white/[0.02]">
            <span className="text-white/85">{r.label}</span>
            <Cell value={r.now} muted />
            <Cell value={r.next} />
          </li>
        ))}
        <li className="grid grid-cols-[1fr_88px_104px] items-center gap-2 px-4 py-2 text-white/60">
          <span>{samePlan ? "Everything else on your plan" : `Everything on ${PLAN_SHORT[bf.plan]}`}</span>
          <Cell value />
          <Cell value />
        </li>
      </ul>
    </div>
  );
}

function Cell({ value, muted }: { value: string | boolean; muted?: boolean }) {
  if (value === true) return <Check className={cn("mx-auto size-4", muted ? "text-white/45" : "text-[#22c55e]")} strokeWidth={3} aria-label="Included" />;
  if (value === false) return <Minus className="mx-auto size-4 text-white/30" aria-label="Not included" />;
  return <span className={cn("text-center tabular-nums", muted ? "text-white/50" : "font-semibold text-white")}>{value}</span>;
}

/* ------------------------------------------------------------------ */
/* Feature gate & usage limit                                          */
/* ------------------------------------------------------------------ */

function SmallModal({
  labelId,
  onClose,
  icon,
  pill,
  title,
  body,
  meter,
  offer,
  cta,
}: {
  labelId: string;
  onClose: () => void;
  icon: React.ReactNode;
  pill: string;
  title: string;
  body: string;
  meter?: React.ReactNode;
  offer: Offer;
  cta: string;
}) {
  const { setSurface } = useVariants();
  return (
    <ModalFrame labelId={labelId} onClose={onClose} className="md:max-w-[480px]">
      <div className="flex flex-col gap-4 px-5 pt-5 pb-6 md:p-8">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-white/[0.08] text-[#fcb5dd]">{icon}</span>
        <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#0099ff] to-[#034f82] px-2 py-1 text-xs font-semibold italic">{pill}</span>
        <h2 id={labelId} className="font-display text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] md:text-[26px]">
          {title}
        </h2>
        <p className="text-sm leading-6 text-white/70">{body}</p>
        {meter}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#fcb5dd]/40 bg-white/[0.05] px-4 py-3">
          <span className="flex flex-col">
            <span className="flex items-center gap-2 text-sm font-semibold">
              {offerName(offer)}
              <span className="rounded-full bg-[#0099ff]/20 px-2 py-0.5 text-[11px] font-bold text-[#7cc4ff]">-{offer.discount}</span>
            </span>
            <span className="text-xs text-white/55">{offer.billed}</span>
          </span>
          <span className="flex flex-col items-end">
            <span className="text-lg font-semibold tabular-nums">
              {fmtPrice(offer.perMonth)}
              <span className="text-xs font-normal text-white/55">/mo</span>
            </span>
            <s className="text-xs text-white/40 tabular-nums">{fmtPrice(offer.regular)}/mo</s>
          </span>
        </div>
        <CtaButton label={cta} onClick={() => checkout(offer, onClose)} />
        <InlineCountdown label="Black Friday price ends in" className="justify-center text-xs" />
        <button
          type="button"
          onClick={() => setSurface({ kind: "upgrade" })}
          className="mx-auto cursor-pointer text-sm text-white/70 hover:text-white hover:underline"
        >
          Compare all my deals
        </button>
      </div>
    </ModalFrame>
  );
}

function GateModal({ bf, gate, onClose }: { bf: BfUser; gate: GateId; onClose: () => void }) {
  const g = GATES[gate];
  const target = g.needs(bf.plan);
  const offer = target && offerForPlan(bf, target);
  if (!target || !offer) return null;
  return (
    <SmallModal
      labelId="bf-gate-title"
      onClose={onClose}
      icon={<Lock className="size-6" />}
      pill={`${PLAN_NAMES[target]} feature`}
      title={`Unlock ${g.title.toLowerCase()} with ${PLAN_SHORT[target]}`}
      body={`${g.description} It’s on ${PLAN_NAMES[target]}, and ${offer.discount} off until Black Friday ends.`}
      offer={offer}
      cta={`Unlock for ${fmtPrice(offer.perMonth)}/mo`}
    />
  );
}

function LimitModal({ bf, limit, onClose }: { bf: BfUser; limit: LimitId; onClose: () => void }) {
  const target = limitTarget(bf.plan);
  const offer = target && offerForPlan(bf, target);
  if (!target || !offer) return null;
  const now = PLAN_SPECS[bf.plan];
  const next = PLAN_SPECS[target];
  const accounts = limit === "accounts";
  const cap = accounts ? String(now.accounts) : now.credits;
  return (
    <SmallModal
      labelId="bf-limit-title"
      onClose={onClose}
      icon={<Sparkles className="size-6" />}
      pill={`${LIMITS[limit].label} limit reached`}
      title={accounts ? `You’ve used all ${cap} social accounts` : "You’re out of AI credits this month"}
      body={
        accounts
          ? `${PLAN_NAMES[target]} gives you ${next.accounts} accounts${target === "agency" ? " and unlimited workspaces" : ""}, at ${offer.discount} off for Black Friday.`
          : `${PLAN_NAMES[target]} gives you ${next.credits} credits a month, ${Math.round(Number(next.credits.replace(/,/g, "")) / Number(now.credits.replace(/,/g, "")))}× what you have now, at ${offer.discount} off for Black Friday.`
      }
      meter={
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs text-white/60">
            <span>{LIMITS[limit].label}</span>
            <span className="tabular-nums">
              {cap} of {cap} used
            </span>
          </div>
          <span className="h-2 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full w-full rounded-full bg-gradient-to-r from-[#cb0976] to-[#fcb5dd]" />
          </span>
        </div>
      }
      offer={offer}
      cta={`Get ${next.accounts > now.accounts && accounts ? `${next.accounts} accounts` : "more credits"} for ${fmtPrice(offer.perMonth)}/mo`}
    />
  );
}
