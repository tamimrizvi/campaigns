"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  ChartLine,
  Check,
  Clock,
  FolderCheck,
  Lock,
  MessageSquareCheck,
  Repeat,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";

import { useCountdown } from "@/lib/deal";
import { useVariants } from "@/lib/variants";
import { cn } from "@/lib/utils";
import {
  ALL_PLANS,
  PERIOD_BADGES,
  type Period,
  type PlanColumn,
  type TrialOffer,
  type ValuePropIcon,
} from "./offers";
import { openCheckout, toCheckoutPlan } from "@/lib/checkout";

// Upgrade modals for users on an active trial. They share the dark panel, magenta button,
// pink accent and blue badge of the deal modals, with Manrope headings and Inter body text.

type ModalProps = { offer: TrialOffer; onClose: () => void };

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

export function ModalFrame({
  labelId,
  onClose,
  className,
  footer,
  tone = "dark",
  closeClassName,
  backdropClassName,
  children,
}: {
  labelId: string;
  onClose: () => void;
  className?: string;
  /** Light panel for the Black Friday plans modal (matches the landing page). */
  tone?: "dark" | "light";
  closeClassName?: string;
  /** E.g. drop the bottom gap kept for the variant bar. */
  backdropClassName?: string;
  /** Phones only: pinned to the bottom of the sheet so the upgrade button is always in view. */
  footer?: ReactNode;
  children: ReactNode;
}) {
  const light = tone === "light";
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Focus the close button, lock page scroll, close on Escape, keep Tab inside the modal.
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items =
        dialogRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [onClose]);

  return (
    <div
      // Phones: a bottom sheet flush with the bottom edge. md+: a centred modal.
      className={cn(
        "modal-backdrop fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-[6px] md:items-center md:p-4 md:pb-20",
        backdropClassName,
      )}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        className={cn(
          "modal-panel sheet-panel relative max-h-[88svh] w-full overflow-y-auto rounded-t-[24px] border border-b-0 pb-[env(safe-area-inset-bottom)] font-sans md:max-h-[calc(100svh-112px)] md:rounded-[32px] md:border-b md:pb-0",
          light
            ? "border-[#e6e8ee] bg-white text-black"
            : "border-[#303030] bg-[#0f0f0f] text-white",
          className,
        )}
      >
        {/* Grab handle (phones) */}
        <div
          aria-hidden
          className={cn(
            "mx-auto mt-2.5 h-1 w-10 rounded-full md:hidden",
            light ? "bg-black/15" : "bg-white/25",
          )}
        />
        {children}
        {footer && (
          <div
            className={cn(
              "sticky bottom-0 z-10 border-t px-5 pt-3 pb-4 backdrop-blur md:hidden",
              light
                ? "border-black/10 bg-white/95"
                : "border-white/10 bg-[#0f0f0f]/95",
            )}
          >
            {footer}
          </div>
        )}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={cn(
            "absolute top-4 right-4 flex size-9 cursor-pointer items-center justify-center rounded-full transition",
            light
              ? "bg-black/5 text-black/70 hover:bg-black/10 hover:text-black"
              : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white",
            closeClassName,
          )}
        >
          <X className="size-5" />
        </button>
      </div>
    </div>
  );
}

function Badges({
  offer,
  first = "Ends soon",
}: {
  offer: TrialOffer;
  first?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold italic">
      <span className="rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5">
        {first}
      </span>
      <span className="rounded-[10px] bg-gradient-to-r from-[#0099ff] to-[#034f82] px-2 py-1.5">
        {offer.trialBadge}
      </span>
    </div>
  );
}

/** One-line countdown, e.g. "Deal ends in 27d 18h 56m 05s". */
export function InlineCountdown({
  label = "Deal ends in",
  icon = true,
  className,
}: {
  label?: string;
  icon?: boolean;
  className?: string;
}) {
  const { days, hours, minutes, seconds } = useCountdown();
  return (
    <p
      className={cn("flex items-center gap-2 text-sm text-white/80", className)}
    >
      {icon && <Clock className="size-4 text-[#fcb5dd]" />}
      {label}
      <span className="font-semibold text-white tabular-nums">
        {days}d {hours}h {minutes}m {seconds}s
      </span>
    </p>
  );
}

/** The four-box countdown from the deal modals, in a smaller size. */
function BoxCountdown() {
  const { days, hours, minutes, seconds } = useCountdown();
  const units = [
    { value: days, label: "days" },
    { value: hours, label: "hours" },
    { value: minutes, label: "mins" },
    { value: seconds, label: "secs" },
  ];
  return (
    <div className="grid grid-cols-4 gap-2">
      {units.map((u) => (
        <div
          key={u.label}
          className="flex flex-col items-center rounded-xl bg-[#3e3e3e] bg-[linear-gradient(rgba(0,0,0,0.6),rgba(0,0,0,0.6))] py-2"
        >
          <span className="font-display text-2xl leading-8 font-medium tabular-nums">
            {u.value}
          </span>
          <span className="text-xs text-[#b3b1b1]">{u.label}</span>
        </div>
      ))}
    </div>
  );
}

function Reasons({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-2 text-sm leading-[21.7px]">
      {items.map((r) => (
        <li key={r} className="flex items-start gap-3">
          <Check
            className="mt-1 size-3.5 shrink-0 text-[#22c55e]"
            strokeWidth={3}
          />
          {r}
        </li>
      ))}
    </ul>
  );
}

const PERIOD_ORDER: Period[] = ["yearly", "quarterly", "monthly"];

/** Radio list of billing periods, yearly preselected. */
function PlanOptions({
  offer,
  value,
  onChange,
}: {
  offer: TrialOffer;
  value: Period;
  onChange: (p: Period) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={`${offer.plan} billing period`}
      className="flex flex-col gap-2.5"
    >
      {PERIOD_ORDER.map((id) => {
        const p = offer.periods[id];
        const selected = value === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(id)}
            className={cn(
              "relative flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition",
              selected
                ? "border-[#fcb5dd]/70 bg-white/[0.06]"
                : "border-[#303030] hover:border-white/25",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                selected ? "border-[#fcb5dd]" : "border-white/30",
              )}
            >
              {selected && (
                <span className="size-2.5 rounded-full bg-[#fcb5dd]" />
              )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                {p.label}
                {p.badge && (
                  <span className="rounded-full bg-[#0099ff]/20 px-2 py-0.5 text-[11px] font-bold text-[#7cc4ff]">
                    {p.badge}
                  </span>
                )}
              </span>
              <span className="text-xs text-white/55">{p.billed}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end">
              <span className="text-[15px] font-semibold tabular-nums">
                ${p.perMonth}
                <span className="text-xs font-normal text-white/55">/mo</span>
              </span>
              {p.perMonth < offer.regular && (
                <s className="text-xs text-white/40 tabular-nums">
                  ${offer.regular}/mo
                </s>
              )}
            </span>
            {id === "yearly" && (
              <span className="absolute -top-2.5 right-4 rounded-full bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                Best value
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function UpgradeButton({
  label,
  onClose,
  className,
  plan,
  period,
}: {
  label: string;
  onClose: () => void;
  className?: string;
  /** Plan name or id and billing period the checkout opens on. */
  plan: string;
  period: Period;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        onClose();
        openCheckout({ plan: toCheckoutPlan(plan), period });
      }}
      className={cn(
        "flex h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-lg font-medium tracking-[0.15px] text-white transition hover:brightness-110",
        className,
      )}
    >
      <img
        src="/assets/modals/gift.svg"
        alt=""
        aria-hidden
        className="size-5"
      />
      {label}
    </button>
  );
}

/** Sticky phone footer: the upgrade button plus what it costs today. */
function MobileFooter({
  offer,
  period,
  label,
  onClose,
  showSave = true,
}: {
  offer: TrialOffer;
  period: Period;
  label: string;
  onClose: () => void;
  /** Off when the button label already states the saving. */
  showSave?: boolean;
}) {
  const p = offer.periods[period];
  return (
    <div className="flex flex-col gap-2">
      <UpgradeButton
        label={label}
        onClose={onClose}
        plan={offer.plan}
        period={period}
      />
      <p className="text-center text-xs text-white/55">
        {p.billed}
        {showSave && p.save && (
          <span className="text-shimmer font-semibold"> • {p.save}</span>
        )}
      </p>
    </div>
  );
}

/** Button label that leads with the saving, e.g. "Upgrade & save $120"; plain when there's none (monthly). */
function upgradeLabel(offer: TrialOffer, period: Period) {
  const save = offer.periods[period].save;
  return save ? `Upgrade & ${save.toLowerCase()}` : `Upgrade to ${offer.plan}`;
}

function DueToday({ offer, period }: { offer: TrialOffer; period: Period }) {
  // The saving lives on the button right below, so this row is just the amount.
  return (
    <div className="flex items-center justify-between border-t border-white/10 pt-4">
      <span className="text-sm text-white/60">Due today</span>
      <span className="font-display text-xl font-semibold tabular-nums">
        {offer.periods[period].dueToday}
      </span>
    </div>
  );
}

export function Trust() {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-white/55">
      <span className="flex items-center gap-1.5">
        <ShieldCheck className="size-3.5" />
        30-day money-back guarantee
      </span>
      <span aria-hidden>•</span>
      <span>Cancel anytime</span>
    </p>
  );
}

export function Dismiss({
  onClose,
  label = "I’ll pay full price later",
}: {
  onClose: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="mx-auto block cursor-pointer text-sm text-white/70 hover:text-white hover:underline"
    >
      {label}
    </button>
  );
}

/** "With <plan>" vs "When your trial ends" table (Keep vs lose). */
function KeepTable({ offer }: { offer: TrialOffer }) {
  return (
    <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border border-[#303030] text-sm">
      <thead>
        <tr className="text-left">
          <th scope="col" className="p-3 font-normal text-white/50 md:px-4">
            <span className="sr-only">Feature</span>
          </th>
          <th
            scope="col"
            className="bg-[#950054]/25 p-3 text-center font-semibold md:px-4"
          >
            With {offer.plan}
          </th>
          <th
            scope="col"
            className="p-3 text-center font-semibold text-white/60 md:px-4"
          >
            When your trial ends
          </th>
        </tr>
      </thead>
      <tbody>
        {offer.keep.map((row) => (
          <tr key={row.label}>
            <th
              scope="row"
              className="border-t border-[#303030] p-3 text-left font-normal text-white/85 md:px-4"
            >
              {row.label}
            </th>
            <td className="border-t border-[#303030] bg-[#950054]/15 p-3 text-center md:px-4">
              {row.withPlan === true ? (
                <Check
                  className="mx-auto size-4 text-[#22c55e]"
                  strokeWidth={3}
                  aria-label="Included"
                />
              ) : (
                <span className="font-semibold text-[#fcb5dd]">
                  {row.withPlan}
                </span>
              )}
            </td>
            <td className="border-t border-[#303030] p-3 text-center text-white/55 md:px-4">
              {row.afterTrial === false ? (
                <X
                  className="mx-auto size-4 text-[#f87171]"
                  strokeWidth={3}
                  aria-label="Not included"
                />
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  {row.label === "Price" ? null : <Lock className="size-3.5" />}
                  {row.afterTrial}
                </span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Plan picker: urgency left, choose a billing period right         */
/* ------------------------------------------------------------------ */

export function PlanPickerModal({ offer, onClose }: ModalProps) {
  const [period, setPeriod] = useState<Period>("yearly");
  return (
    <ModalFrame
      labelId="upgrade-picker-title"
      onClose={onClose}
      className="max-w-[920px]"
      footer={
        <MobileFooter
          offer={offer}
          period={period}
          label={upgradeLabel(offer, period)}
          onClose={onClose}
          showSave={false}
        />
      }
    >
      <div className="grid md:grid-cols-[1fr_440px]">
        <div className="flex flex-col gap-6 p-6 md:p-8">
          <Badges offer={offer} />
          <h2
            id="upgrade-picker-title"
            className="font-display text-[30px] leading-[1.15] font-semibold tracking-[-0.02em] md:text-[34px]"
          >
            Cyber Monday ends soon.
            <span className="block text-balance text-[#fcb5dd]">
              Lock in {offer.plan} at {offer.discount} off
            </span>
          </h2>
          <Reasons items={offer.reasons} />
          <div className="mt-auto flex flex-col gap-3">
            <p className="text-sm font-medium text-[#e3e3e3]">
              This price disappears in:
            </p>
            <BoxCountdown />
          </div>
        </div>
        <div className="flex flex-col gap-4 border-t border-white/10 bg-white/[0.03] p-6 md:border-t-0 md:border-l md:p-8 md:pt-16">
          <p className="text-sm font-semibold text-white/80">
            Choose how you pay
          </p>
          <PlanOptions offer={offer} value={period} onChange={setPeriod} />
          <DueToday offer={offer} period={period} />
          <UpgradeButton
            label={upgradeLabel(offer, period)}
            onClose={onClose}
            className="hidden md:flex"
            plan={offer.plan}
            period={period}
          />
          <Trust />
          <Dismiss onClose={onClose} />
        </div>
      </div>
    </ModalFrame>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Keep vs lose: what changes when the trial ends                   */
/* ------------------------------------------------------------------ */

export function KeepVsLoseModal({ offer, onClose }: ModalProps) {
  const yearly = offer.periods.yearly;
  // Lead with the saving: "Keep Standard & save $120".
  const ctaLabel = yearly.save
    ? `Keep ${offer.plan} & ${yearly.save.toLowerCase()}`
    : `Keep ${offer.plan}`;
  return (
    <ModalFrame
      labelId="upgrade-keep-title"
      onClose={onClose}
      className="max-w-[720px]"
      footer={
        <MobileFooter
          offer={offer}
          period="yearly"
          label={ctaLabel}
          onClose={onClose}
          showSave={false}
        />
      }
    >
      <div className="flex flex-col gap-6 p-6 md:p-8">
        <div className="flex flex-col gap-3 pr-10">
          <Badges offer={offer} />
          <h2
            id="upgrade-keep-title"
            className="font-display text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] md:text-[32px]"
          >
            Don’t lose what you built.
            <span className="block text-balance text-[#fcb5dd]">
              Keep {offer.plan} at {offer.discount} off
            </span>
          </h2>
          <InlineCountdown />
        </div>

        <KeepTable offer={offer} />

        <div className="flex flex-col gap-3">
          <UpgradeButton
            label={ctaLabel}
            onClose={onClose}
            className="hidden md:flex"
            plan={offer.plan}
            period="yearly"
          />
          <p className="hidden text-center text-xs text-white/55 md:block">
            {yearly.dueToday} today • ${yearly.perMonth}/mo, billed yearly
          </p>
          <Dismiss
            onClose={onClose}
            label="I’ll lose access when my trial ends"
          />
        </div>
      </div>
    </ModalFrame>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Compact: one narrow card that leads with the price               */
/* ------------------------------------------------------------------ */

export function CompactModal({ offer, onClose }: ModalProps) {
  const [period, setPeriod] = useState<Period>("yearly");
  const p = offer.periods[period];
  return (
    <ModalFrame
      labelId="upgrade-compact-title"
      onClose={onClose}
      className="max-w-[440px]"
    >
      <div className="flex flex-col items-center gap-5 p-6 pt-8 text-center md:p-8">
        <Badges offer={offer} />
        <h2
          id="upgrade-compact-title"
          className="font-display text-[26px] leading-[1.2] font-semibold tracking-[-0.02em]"
        >
          Keep {offer.plan} for less
        </h2>

        <div className="flex items-end justify-center gap-2">
          {p.perMonth < offer.regular && (
            <s className="font-display text-2xl text-[rgba(252,181,221,0.5)] tabular-nums">
              ${offer.regular}
            </s>
          )}
          <span className="font-display text-[56px] leading-none font-bold tracking-[-0.03em] tabular-nums">
            ${p.perMonth}
          </span>
          <span className="pb-1.5 text-sm text-white/60">/mo</span>
        </div>
        <p className="-mt-3 text-sm text-white/60">
          {p.billed}
          {p.save && (
            <span className="text-shimmer font-semibold"> • {p.save}</span>
          )}
        </p>

        <div
          role="radiogroup"
          aria-label="Billing period"
          className="grid w-full grid-cols-3 rounded-full bg-white/10 p-1"
        >
          {PERIOD_ORDER.map((id) => {
            const opt = offer.periods[id];
            const selected = period === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setPeriod(id)}
                className={cn(
                  "flex items-center justify-center gap-1 rounded-full py-2 text-[13px] font-semibold transition",
                  selected
                    ? "bg-white text-[#0f0f0f]"
                    : "text-white/70 hover:text-white",
                )}
              >
                {opt.label}
                {opt.badge && (
                  <span
                    className={cn(
                      "text-[11px]",
                      selected ? "text-[#b80068]" : "text-[#fcb5dd]",
                    )}
                  >
                    {opt.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <InlineCountdown
          label="Cyber Monday price ends in"
          className="justify-center"
        />
        <UpgradeButton
          label={upgradeLabel(offer, period)}
          onClose={onClose}
          plan={offer.plan}
          period={period}
        />
        <Trust />
        <Dismiss onClose={onClose} />
      </div>
    </ModalFrame>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Social proof: a customer quote and rating, then the plan picker  */
/* ------------------------------------------------------------------ */

export function SocialProofModal({ offer, onClose }: ModalProps) {
  const [period, setPeriod] = useState<Period>("yearly");
  const t = offer.testimonial;
  return (
    <ModalFrame
      labelId="upgrade-proof-title"
      onClose={onClose}
      className="max-w-[920px]"
      footer={
        <MobileFooter
          offer={offer}
          period={period}
          label={upgradeLabel(offer, period)}
          onClose={onClose}
          showSave={false}
        />
      }
    >
      <div className="grid md:grid-cols-[1fr_440px]">
        <div className="flex flex-col gap-6 bg-[linear-gradient(160deg,rgba(149,0,84,0.35)_0%,rgba(15,15,15,0)_60%)] p-6 md:p-8">
          <Badges offer={offer} first="Cyber Monday offer" />
          <h2
            id="upgrade-proof-title"
            className="font-display text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] md:text-[32px]"
          >
            Teams like yours made the switch.
            <span className="block text-balance text-[#fcb5dd]">
              Join them at {offer.discount} off
            </span>
          </h2>

          <figure className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <div
              className="flex gap-0.5 text-[#fbbf24]"
              aria-label="5 out of 5 stars"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-4 fill-current" />
              ))}
            </div>
            <blockquote className="text-[15px] leading-6 text-white/90">
              “{t.quote}”
            </blockquote>
            <figcaption className="flex items-center gap-3">
              <img
                src={t.avatar}
                alt=""
                className="size-10 rounded-full object-cover"
              />
              <span className="flex flex-col">
                <span className="text-sm font-semibold">{t.name}</span>
                <span className="text-xs text-white/55">{t.role}</span>
              </span>
            </figcaption>
          </figure>

          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/75">
            <span className="flex items-center gap-1.5">
              <Star className="size-4 fill-[#fbbf24] text-[#fbbf24]" />
              <strong className="text-white">4.6</strong> on G2
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="size-4 fill-[#fbbf24] text-[#fbbf24]" />
              <strong className="text-white">4.7</strong> on GetApp
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-4 border-t border-white/10 p-6 md:border-t-0 md:border-l md:p-8 md:pt-16">
          <InlineCountdown />
          <PlanOptions offer={offer} value={period} onChange={setPeriod} />
          <DueToday offer={offer} period={period} />
          <UpgradeButton
            label={upgradeLabel(offer, period)}
            onClose={onClose}
            className="hidden md:flex"
            plan={offer.plan}
            period={period}
          />
          <Trust />
          <Dismiss onClose={onClose} />
        </div>
      </div>
    </ModalFrame>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Picker + compare: what they keep on the left, choose and pay right */
/* ------------------------------------------------------------------ */

export function PickerCompareModal({ offer, onClose }: ModalProps) {
  const [period, setPeriod] = useState<Period>("yearly");
  const { setPaywallOpen } = useVariants();
  const p = offer.periods[period];
  // Headline discount follows the chosen period ("-34%" -> "34%"); monthly has none.
  const discount = p.badge?.replace("-", "");
  const openPaywall = () => {
    onClose();
    setPaywallOpen(true);
    window.scrollTo({ top: 0 });
  };
  return (
    <ModalFrame
      labelId="upgrade-combo-title"
      onClose={onClose}
      className="max-w-[940px]"
      footer={
        <MobileFooter
          offer={offer}
          period={period}
          label={upgradeLabel(offer, period)}
          onClose={onClose}
          showSave={false}
        />
      }
    >
      <div className="grid md:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4 p-6 md:px-7 md:py-7">
          <div className="flex flex-col gap-3">
            <Badges offer={offer} />
            <h2
              id="upgrade-combo-title"
              className="font-display text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] md:text-[28px]"
            >
              Keep everything you built.
              <span className="block text-balance text-[#fcb5dd]">
                {discount
                  ? `Lock in ${offer.plan} at ${discount} off`
                  : `Keep ${offer.plan} going`}
              </span>
            </h2>
            <InlineCountdown />
          </div>
          <ValueList offer={offer} />
          <button
            type="button"
            onClick={openPaywall}
            className="flex w-fit cursor-pointer items-center gap-1.5 text-sm font-medium text-white/85 underline-offset-4 hover:text-white hover:underline"
          >
            View all plans and features
            <ArrowUpRight className="size-4" />
          </button>
        </div>
        <div className="flex flex-col gap-4 border-t border-white/10 bg-white/[0.03] p-6 md:border-t-0 md:border-l md:p-8 md:pt-16">
          <p className="text-sm font-semibold text-white/80">
            Choose how you pay
          </p>
          <PlanOptions offer={offer} value={period} onChange={setPeriod} />
          <DueToday offer={offer} period={period} />
          <UpgradeButton
            label={upgradeLabel(offer, period)}
            onClose={onClose}
            className="hidden md:flex"
            plan={offer.plan}
            period={period}
          />
          <Trust />
          <Dismiss onClose={onClose} />
        </div>
      </div>
    </ModalFrame>
  );
}

const AI_ICONS = [
  { src: "/assets/modals/openai-icon.svg", name: "OpenAI" },
  { src: "/assets/modals/claude-icon.svg", name: "Claude" },
];

const NETWORK_ICONS = [
  { src: "/assets/hero/facebook.svg", name: "Facebook" },
  { src: "/assets/hero/instagram.svg", name: "Instagram" },
  { src: "/assets/hero/youtube.svg", name: "YouTube" },
];

// Single-icon tiles: lucide icon on a tinted square, like the reference's coloured app icons.
const TILE: Record<
  Exclude<ValuePropIcon, "networks" | "ai">,
  { icon: typeof Check; className: string }
> = {
  brand: { icon: Sparkles, className: "bg-[#fcb5dd]/15 text-[#fcb5dd]" },
  evergreen: { icon: Repeat, className: "bg-[#22c55e]/15 text-[#4ade80]" },
  analytics: { icon: ChartLine, className: "bg-[#0099ff]/15 text-[#7cc4ff]" },
  clients: { icon: Users, className: "bg-[#a78bfa]/15 text-[#c4b5fd]" },
  approvals: {
    icon: MessageSquareCheck,
    className: "bg-[#f59e0b]/15 text-[#fbbf24]",
  },
  carry: { icon: FolderCheck, className: "bg-white/10 text-white/85" },
};

function ValuePropIcons({ icon }: { icon: ValuePropIcon }) {
  if (icon === "networks" || icon === "ai") {
    const icons = icon === "networks" ? NETWORK_ICONS : AI_ICONS;
    return (
      <span className="flex shrink-0 items-center">
        {icons.map((n) => (
          <span
            key={n.name}
            className="-mr-1.5 flex size-6 items-center justify-center rounded-full border border-[#0f0f0f] bg-[#424242] p-1 last:mr-0"
          >
            <img src={n.src} alt={n.name} className="size-4" />
          </span>
        ))}
      </span>
    );
  }
  const { icon: Icon, className } = TILE[icon];
  return (
    <span
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-md",
        className,
      )}
    >
      <Icon className="size-3.5" />
    </span>
  );
}

/** The plan's biggest value props, with what's left once the trial ends vs with the plan. */
function ValueList({ offer }: { offer: TrialOffer }) {
  const short = offer.plan.split(" ")[0];
  return (
    <div>
      <div className="grid grid-cols-[1fr_64px_64px] items-end gap-x-1 pb-2.5 text-xs">
        <span className="text-white/55">What’s included in your plan</span>
        <span className="text-center whitespace-nowrap text-white/55">
          Trial ends
        </span>
        <span className="text-center font-semibold text-white">{short}</span>
      </div>
      <ul className="divide-y divide-white/10 border-t border-white/10">
        {offer.valueProps.map((v) => (
          <li
            key={v.title}
            className="grid grid-cols-[1fr_64px_64px] items-center gap-x-1 py-2"
          >
            {/* Icon inline with the title; the description runs full width underneath (like the reference). */}
            <div className="min-w-0">
              <p className="flex items-center gap-2.5 text-[14px] leading-6 font-semibold">
                <ValuePropIcons icon={v.icon} />
                {v.title}
              </p>
              <p className="mt-1 text-[12.5px] leading-[17px] text-white/55">
                {v.description}
              </p>
            </div>
            <span
              className="flex justify-center"
              aria-label={
                v.afterTrial === "locked" ? "Saved, but locked" : "Not included"
              }
            >
              {v.afterTrial === "locked" ? (
                <Lock className="size-4 text-white/50" />
              ) : (
                <X className="size-4 text-[#f87171]" strokeWidth={2.5} />
              )}
            </span>
            <span className="flex justify-center" aria-label="Included">
              <Check className="size-4 text-[#22c55e]" strokeWidth={3} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* All plans: three-column comparison for Advanced trial users         */
/* ------------------------------------------------------------------ */

export function AllPlansModal({ onClose }: { onClose: () => void }) {
  const { setPaywallOpen } = useVariants();
  const [period, setPeriod] = useState<Period>("yearly");
  // The headline follows the billing toggle: 40% yearly, 30% quarterly, no discount monthly.
  const trialDiscount = ALL_PLANS.find((p) => p.id === "advanced")?.periods[
    period
  ].discount;
  return (
    <ModalFrame
      labelId="upgrade-plans-title"
      onClose={onClose}
      className="max-w-[1040px]"
    >
      <div className="flex flex-col gap-6 p-5 md:p-8">
        <div className="flex flex-col gap-4 pr-10 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold italic">
              <span className="rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5">
                Ends soon
              </span>
              <span className="rounded-[10px] bg-gradient-to-r from-[#0099ff] to-[#034f82] px-2 py-1.5">
                Your Advanced trial
              </span>
            </div>
            <h2
              id="upgrade-plans-title"
              className="font-display text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] md:text-[30px]"
            >
              Your trial ends soon.
              <span className="block text-balance text-[#fcb5dd]">
                {trialDiscount
                  ? `Keep Advanced at ${trialDiscount} off`
                  : "Keep Advanced going"}
              </span>
            </h2>
            <p className="max-w-[560px] text-sm leading-6 text-white/70">
              Your inbox, approval workflows and everything you set up carry
              straight over. Lock in Cyber Monday pricing before it’s gone, or
              switch to the plan that fits.
            </p>
          </div>
          <InlineCountdown className="shrink-0" />
        </div>

        <div
          role="radiogroup"
          aria-label="Billing period"
          className="grid w-full grid-cols-3 rounded-full bg-white/10 p-1 md:mx-auto md:max-w-[460px]"
        >
          {PERIOD_ORDER.map((id) => {
            const selected = period === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setPeriod(id)}
                className={cn(
                  "flex flex-col items-center justify-center rounded-full py-1.5 text-[13px] font-semibold transition sm:flex-row sm:gap-1.5",
                  selected
                    ? "bg-white text-[#0f0f0f]"
                    : "text-white/70 hover:text-white",
                )}
              >
                {id[0].toUpperCase() + id.slice(1)}
                {PERIOD_BADGES[id] && (
                  <span
                    className={cn(
                      "text-[11px]",
                      selected ? "text-[#b80068]" : "text-[#fcb5dd]",
                    )}
                  >
                    {PERIOD_BADGES[id]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Their trial plan comes first on phones and sits raised in the middle from md up. */}
        <div className="grid gap-3 rounded-[28px] md:grid-cols-3 md:gap-0 md:bg-white/[0.04] md:p-2">
          {ALL_PLANS.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              period={period}
              current={plan.id === "advanced"}
              onClose={onClose}
            />
          ))}
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              setPaywallOpen(true);
            }}
            className="cursor-pointer text-sm text-white/75 underline-offset-4 hover:text-white hover:underline"
          >
            Compare every feature
          </button>
          <Trust />
        </div>
      </div>
    </ModalFrame>
  );
}

function PlanCard({
  plan,
  period,
  current,
  onClose,
}: {
  plan: PlanColumn;
  period: Period;
  current: boolean;
  onClose: () => void;
}) {
  const p = plan.periods[period];
  const label = current
    ? p.save
      ? `Keep Advanced & ${p.save.toLowerCase()}`
      : "Keep Advanced"
    : plan.id === "standard"
      ? "Switch to Standard"
      : "Upgrade to Agency";
  return (
    <div
      className={cn(
        "relative flex flex-col gap-5 rounded-[22px] p-5 md:p-6",
        current
          ? "order-first border border-[#fcb5dd]/50 bg-[#1b1b1b] shadow-[0_12px_32px_rgba(0,0,0,0.45)] md:order-none"
          : "border border-[#303030] md:border-transparent",
      )}
    >
      {current && (
        <span className="absolute -top-3 left-5 rounded-full bg-gradient-to-r from-[#950054] to-[#cb0976] px-2.5 py-1 text-[11px] font-semibold">
          Your trial plan
        </span>
      )}
      {plan.id === "agency" && period !== "monthly" && (
        <span className="absolute -top-3 left-5 rounded-full bg-gradient-to-r from-[#0099ff] to-[#034f82] px-2.5 py-1 text-[11px] font-semibold md:top-3 md:right-4 md:left-auto">
          Biggest saving
        </span>
      )}
      <div>
        <p className="flex items-end gap-2">
          {p.perMonth < plan.regular && (
            <s className="font-display text-lg text-[rgba(252,181,221,0.5)] tabular-nums">
              ${plan.regular}
            </s>
          )}
          <span className="font-display text-[34px] leading-none font-bold tracking-[-0.03em] tabular-nums">
            ${p.perMonth}
          </span>
          <span className="pb-1 text-sm text-white/55">/mo</span>
        </p>
        <p className="mt-3 text-base font-semibold">{plan.name}</p>
        <p className="text-sm text-white/55">
          {p.billed}
          {p.save && (
            <span className="text-shimmer font-semibold"> • {p.save}</span>
          )}
        </p>
      </div>
      <ul className="flex flex-col gap-2.5 text-sm text-white/85">
        {plan.features.map((f) => (
          <li key={f} className="flex items-center gap-2.5">
            <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-white/10">
              <Check className="size-3 text-white/80" strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          onClose();
          openCheckout({ plan: toCheckoutPlan(plan.id), period });
        }}
        className={cn(
          "mt-auto flex h-11 w-full cursor-pointer items-center justify-center rounded-full px-3 text-center text-[15px] font-medium transition",
          current
            ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-white hover:brightness-110"
            : "border border-white/20 text-white hover:bg-white/10",
        )}
      >
        {label}
      </button>
    </div>
  );
}
