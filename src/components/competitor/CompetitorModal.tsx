"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  Star,
  TriangleAlert,
  X,
} from "lucide-react";

import Logo from "@/components/Logo";
import { useCountdown } from "@/lib/deal";
import { cents, cn } from "@/lib/utils";

import { PointList, TableCell } from "./CompetitorPage";
import { CS_LOGO, type Cell, type CompetitorPage } from "./data";
import type { CompetitorModalId } from "./modalVariant";

// The competitor pages' first-session modal: ContentStudio against the tool they came looking
// for, the Black Friday discount, and one thing to do: sign up. Five designs, picked in settings.

const SIGNUP_HREF = "https://app.contentstudio.io/signup";
// What takes the risk out of clicking, right under every button.
const TRIAL_NOTE = "7-day free trial · No credit card · Cancel anytime";
// The most Black Friday saves: Agency Unlimited's yearly plan at half price.
const MAX_SAVING = "$834";

type Props = { page: CompetitorPage; onClose: () => void };

const DESIGNS: Record<CompetitorModalId, (p: Props) => React.ReactNode> = {
  split: Split,
  counter: (p) => <Split {...p} counter />,
  scorecard: Scorecard,
  faceoff: FaceOff,
  checklist: Checklist,
  ticket: Ticket,
};

export default function CompetitorModal({
  page,
  variant,
  onClose,
}: Props & { variant: CompetitorModalId }) {
  const Design = DESIGNS[variant];
  return <Design page={page} onClose={onClose} />;
}

/* ------------------------------------------------------------------ */
/* What the page's own table says, boiled down                          */
/* ------------------------------------------------------------------ */

const has = (c: Cell) => c === true || (typeof c === "object" && "tick" in c);
const theirWords = (c: Cell) =>
  c === false ? "Not available" : typeof c === "string" ? c : "";

type Row = [string, Cell, Cell];

/**
 * The free trial, where it's a reason to pick ContentStudio: Hootsuite has none. (Metricool has
 * a free plan and Buffer a trial of its own, so neither gets the row.)
 */
const FREE_ROW: Partial<Record<CompetitorPage["id"], Row>> = {
  hootsuite: ["Free trial", "7 days, no card", false],
};

/**
 * What their plan costs, as the modal quotes it. Buffer bills per channel, so it's quoted at 25
 * channels (the page's own "Price at 25 channels" row), which is what ContentStudio's plan covers.
 */
function theirPrice(page: CompetitorPage) {
  const t = page.pricing.theirs;
  if (page.id === "buffer")
    return {
      plan: t.plan,
      price: "About $150",
      unit: "/ month",
      note: "For 25 channels, at $10 each",
      short: "25 channels, Team plan",
    };
  return {
    plan: t.plan,
    price: t.price,
    unit: t.unit,
    // The cost that isn't in the headline price, from the page's own copy.
    note:
      page.id === "hootsuite"
        ? "About $1,995 a month for a team of five"
        : page.id === "metricool"
          ? "X and LinkedIn cost extra on top"
          : t.billed,
    short: `${t.plan} plan`,
  };
}

/**
 * Their card's verdict: a red tag and the page's sharpest line against them (one of its own
 * "why switch" points). Everything here is the page's claim, restated, nothing added.
 */
const PAIN: Record<CompetitorPage["id"], { tag: string; point: number }> = {
  hootsuite: { tag: "Pay for every user", point: 1 },
  metricool: { tag: "Reports, not content", point: 1 },
  buffer: { tag: "Billed per channel", point: 4 },
};

/** The rows ContentStudio wins, "Free to start" first where the page has it. */
function winRows(page: CompetitorPage, max: number): Row[] {
  const free = FREE_ROW[page.id];
  return [
    ...(free ? [free] : []),
    ...page.table.rows.filter(
      ([, ours, theirs]) => has(ours) && theirs !== true && theirs !== "Yes",
    ),
  ].slice(0, max);
}

/** Rows where ContentStudio has it and they don't, or only on a higher tier. */
/** `missing`: only the ones they do not have at all (no tick, no higher-tier wording). */
function wins(page: CompetitorPage, max: number, missing = false) {
  const rows = missing
    ? page.table.rows
        .filter(([, ours, theirs]) => has(ours) && theirs === false)
        .slice(0, max)
    : winRows(page, max);
  return rows.map(([label, , theirs]) => ({
    label,
    theirs: theirWords(theirs),
  }));
}

/** The price row, then the rows ContentStudio wins. */
const scoreRows = (page: CompetitorPage, max: number): Row[] => [
  page.table.rows[0],
  ...winRows(page, max - 1),
];

/* ------------------------------------------------------------------ */
/* Shared pieces                                                        */
/* ------------------------------------------------------------------ */

function Shell({
  labelId,
  onClose,
  className,
  closeClassName,
  children,
}: {
  labelId: string;
  onClose: () => void;
  className?: string;
  closeClassName?: string;
  children: React.ReactNode;
}) {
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
      className="modal-backdrop fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-[6px] md:items-center md:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        className={cn(
          "modal-panel sheet-panel relative max-h-[92svh] w-full overflow-x-hidden overflow-y-auto rounded-t-[24px] font-sans md:max-h-[calc(100svh-32px)] md:rounded-[28px]",
          className,
        )}
      >
        <span
          aria-hidden
          className="mx-auto mt-2 block h-1 w-10 rounded-full bg-[#98a2b3]/50 md:hidden"
        />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={cn(
            "absolute top-3 right-3 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full transition",
            closeClassName,
          )}
        >
          <X aria-hidden className="size-[18px]" />
        </button>
        {children}
      </div>
    </div>
  );
}

function Clock({
  tone,
  className,
}: {
  tone: "dark" | "light" | "pink";
  className?: string;
}) {
  const t = useCountdown();
  const units = [
    [t.days, "days"],
    [t.hours, "hours"],
    [t.minutes, "mins"],
    [t.seconds, "secs"],
  ];
  return (
    <ul
      role="timer"
      aria-label="Time left in the Cyber Monday deal"
      className={cn("flex gap-1.5", className)}
    >
      {units.map(([value, label]) => (
        <li
          key={label}
          className={cn(
            "flex min-w-[52px] flex-1 flex-col items-center rounded-xl px-2 py-1.5",
            tone === "dark" && "bg-white/[0.08]",
            tone === "light" && "bg-[#f3f4f6]",
            tone === "pink" && "bg-black/25",
          )}
        >
          <span
            className={cn(
              "text-xl leading-6 font-semibold tabular-nums",
              tone === "light" ? "text-[#101828]" : "text-white",
            )}
          >
            {value}
          </span>
          <span
            className={cn(
              "text-[11px] leading-4",
              tone === "light" ? "text-[#667085]" : "text-white/60",
            )}
          >
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}

function BfTag({ children = "Cyber Monday" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-flex rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-xs leading-none font-semibold text-white italic">
      {children}
    </span>
  );
}

/** The one action: sign up. `tone` is the surface it sits on. */
/** Stars and the two numbers people look for before they sign up. */
function Proof({ tone }: { tone: "dark" | "light" | "pink" }) {
  return (
    <p
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center text-[13px]",
        tone === "light" ? "text-[#475467]" : "text-white/80",
      )}
    >
      <span className="flex" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className="size-3.5 fill-[#f59e0b] text-[#f59e0b]" />
        ))}
      </span>
      <span>
        <strong className="font-semibold">4.7/5</strong> on Capterra, G2 &amp;
        GetApp · <strong className="font-semibold">16,500+</strong> teams
      </span>
    </p>
  );
}

/**
 * The one action: sign up. The button says what they get, the line under it takes the risk away,
 * the stars back it up, and the way out is a quiet link. `tone` is the surface it sits on.
 */
function SignUp({
  onClose,
  tone,
  label = "Start free trial · 50% off",
  dismiss = "Not now, keep comparing",
}: {
  onClose: () => void;
  tone: "dark" | "light" | "pink";
  label?: string;
  dismiss?: string;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <a
        href={SIGNUP_HREF}
        className={cn(
          "group flex h-[54px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold shadow-[0_8px_24px_rgba(184,0,104,0.35)] transition hover:brightness-110",
          tone === "pink"
            ? "bg-white text-[#8f0a5c] shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
            : "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#b80068,#b80068)] text-white",
        )}
      >
        {label}
        <ArrowRight
          aria-hidden
          className="size-[18px] transition-transform group-hover:translate-x-0.5"
        />
      </a>
      <p
        className={cn(
          "text-center text-[13px] font-medium",
          tone === "light" ? "text-[#475467]" : "text-white/80",
        )}
      >
        {TRIAL_NOTE}
      </p>
      <Proof tone={tone} />
      <button
        type="button"
        onClick={onClose}
        className={cn(
          "cursor-pointer text-xs underline-offset-2 hover:underline",
          tone === "light" ? "text-[#98a2b3]" : "text-white/50",
        )}
      >
        {dismiss}
      </button>
    </div>
  );
}

const CLOSE_DARK =
  "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white";
const CLOSE_LIGHT = "bg-black/5 text-[#475467] hover:bg-black/10";

/* ------------------------------------------------------------------ */
/* 1. Side by side: two plan cards, the same rows in each               */
/* ------------------------------------------------------------------ */

/** A table cell as a short tag: a tick reads "Included", a cross "Not available". */
const tagText = (c: Cell) =>
  c === true
    ? "Included"
    : c === false
      ? "Not available"
      : typeof c === "string"
        ? c
        : "text" in c
          ? c.text.replace(/[()]/g, "")
          : c.now;

/**
 * Where they charge per seat, the first row is about users, not the pricing model: their price buys
 * one user, ours covers everyone. (Metricool prices by brand and Buffer's users are unlimited too,
 * so those keep "Pricing model".)
 */
const USERS_ROW: Partial<Record<CompetitorPage["id"], Row>> = {
  hootsuite: ["Users", "Unlimited, one price", "1 user at that price"],
};

/** The rows both cards list: users or how it's priced, then the ones ContentStudio wins. */
/**
 * The last row of each card: the page's strongest remaining difference for that competitor, in
 * place of the generic "Content discovery" (a table row's label).
 */
const CLOSER: Record<CompetitorPage["id"], string> = {
  hootsuite: "Client white-label dashboard",
  metricool: "X / Twitter",
  buffer: "Bulk and CSV scheduling",
};

const splitRows = (page: CompetitorPage): Row[] => [
  USERS_ROW[page.id] ??
    page.table.rows.find(([label]) => label === "Pricing model")!,
  ...winRows(page, 2),
  page.table.rows.find(([label]) => label === CLOSER[page.id])!,
];

/** One card's rows: the feature on the left, this plan's answer on the right. No tags. */
function SplitRows({
  rows,
  dark,
}: {
  rows: { label: string; cell: Cell }[];
  dark: boolean;
}) {
  return (
    <ul className="flex flex-col">
      {rows.map(({ label, cell }) => (
        <li
          key={label}
          className={cn(
            "flex items-center justify-between gap-4 border-t py-2.5 text-sm leading-5",
            dark ? "border-white/10" : "border-[#e4e7ec]",
          )}
        >
          <span className={dark ? "text-white/70" : "text-[#667085]"}>
            {label}
          </span>
          <span
            className={cn(
              "flex shrink-0 items-center gap-1.5 text-right font-medium",
              dark ? "text-white" : "text-[#475467]",
            )}
          >
            {!dark &&
              (cell === false ? (
                <X
                  aria-hidden
                  className="size-4 text-[#e11d48]"
                  strokeWidth={3}
                />
              ) : (
                <TriangleAlert
                  aria-hidden
                  className="size-3.5 text-[#98a2b3]"
                />
              ))}
            {dark && (
              <img src="/assets/modals/tick.svg" alt="" className="w-3.5" />
            )}
            {tagText(cell)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** "07d 13h 24m 02s": the countdown as one quiet line. */
function InlineClock() {
  const t = useCountdown();
  return (
    <span role="timer" className="font-semibold text-[#1c1e20] tabular-nums">
      {t.days}d {t.hours}h {t.minutes}m {t.seconds}s
    </span>
  );
}

/**
 * The "team size" variation: a counter for what they bill by, starting at the page's own example.
 *
 * Hootsuite: users, $399 each; ContentStudio's price doesn't move.
 * Buffer: channels, from 25 up (what ContentStudio's plan covers). Buffer is quoted as the page
 * quotes it, about $150 at 25, then its $10 a channel for each one past that. ContentStudio's own
 * extra accounts cost $5 each and take the Black Friday discount, so $2.50.
 * Both rates confirmed by the product owner.
 * Metricool prices by brand count and the page gives one price point: no counter.
 */
type CounterSpec = {
  one: string;
  many: string;
  /** Their price for one more. */
  rate: number;
  start: number;
  min: number;
  max: number;
  /** Their price at `min`, when it isn't simply rate × count. */
  base?: number;
  /** What one more past `min` adds to ours, before and after the discount. */
  ourExtra?: { was: number; now: number };
};
const COUNTERS: Partial<Record<CompetitorPage["id"], CounterSpec>> = {
  hootsuite: {
    one: "user",
    many: "users",
    rate: 399,
    start: 5,
    min: 1,
    max: 100,
  },
  buffer: {
    one: "channel",
    many: "channels",
    rate: 10,
    start: 25,
    min: 25,
    max: 500,
    base: 150,
    ourExtra: { was: 5, now: 2.5 },
  },
};
const OUR_WAS = 139;
const OUR_MONTHLY = 69;
const usd = (n: number) => `$${cents(n)}`;

type Counter = NonNullable<(typeof COUNTERS)[CompetitorPage["id"]]>;

/** "How many users?" with minus, a number you can type, and plus. */
function CountStepper({
  id,
  counter: c,
  count,
  setCount,
  className,
}: {
  id: string;
  counter: Counter;
  count: number;
  setCount: (n: number) => void;
  className?: string;
}) {
  const clamp = (n: number) => Math.min(c.max, Math.max(c.min, n));
  // What's being typed: "3" on the way to "30" is below the floor, so it isn't applied yet.
  const [draft, setDraft] = useState<string | null>(null);
  const button =
    "flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#d0d5dd] bg-white text-[#344054] transition hover:bg-[#f9fafb] disabled:cursor-default disabled:opacity-40";
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl bg-[#e9ebef] px-3.5",
        className,
      )}
    >
      <label
        htmlFor={id}
        className="text-sm leading-5 font-medium text-[#344054]"
      >
        How many {c.many}?
      </label>
      <div className="flex items-center gap-1 py-2">
        <button
          type="button"
          aria-label={`One ${c.one} fewer`}
          disabled={count <= c.min}
          onClick={() => {
            setDraft(null);
            setCount(clamp(count - 1));
          }}
          className={button}
        >
          <Minus aria-hidden className="size-4" />
        </button>
        <input
          id={id}
          inputMode="numeric"
          value={draft ?? count}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
            setDraft(digits);
            const n = parseInt(digits, 10);
            if (n >= c.min && n <= c.max) setCount(n);
          }}
          onBlur={() => {
            const n = parseInt(draft ?? "", 10);
            if (!Number.isNaN(n)) setCount(clamp(n));
            setDraft(null);
          }}
          className="h-9 w-12 rounded-lg border border-[#d0d5dd] bg-white text-center text-base font-semibold text-[#1c1e20] tabular-nums outline-none focus:border-[#1972f5]"
        />
        <button
          type="button"
          aria-label={`One more ${c.one}`}
          disabled={count >= c.max}
          onClick={() => {
            setDraft(null);
            setCount(clamp(count + 1));
          }}
          className={button}
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}

/** `counter`: add a stepper for their billing unit; their price follows it, ours doesn't move. */
function Split({
  page,
  onClose,
  counter = false,
}: Props & { counter?: boolean }) {
  const c = counter ? COUNTERS[page.id] : undefined;
  const [count, setCount] = useState(c?.start ?? 1);
  const unitWord = c ? (count === 1 ? c.one : c.many) : "";
  const base = theirPrice(page);
  const extra = c ? count - c.min : 0;
  // Theirs: rate × count, or (Buffer) the page's price at the floor plus the rate for each one past it.
  const theirTotal = c
    ? c.base !== undefined
      ? c.base + c.rate * extra
      : c.rate * count
    : 0;
  const price = c
    ? {
        ...base,
        price: `${c.base !== undefined ? "About " : ""}${usd(theirTotal)}`,
        unit: "/ month",
        note:
          c.base !== undefined
            ? extra > 0
              ? `${count} ${c.many}: ${usd(c.rate)} for each one past ${c.min}`
              : `For ${count} ${c.many}`
            : `${count} ${unitWord} at ${usd(c.rate)} each`,
      }
    : base;
  // Ours: flat, unless extra accounts cost something (and then far less than theirs).
  const ourWas = OUR_WAS + (c?.ourExtra?.was ?? 0) * extra;
  const ourNow = OUR_MONTHLY + (c?.ourExtra?.now ?? 0) * extra;
  const saving = c ? theirTotal - ourNow : 0;
  // What our price covers, in their terms: the counter's count, or Buffer's 25 channels.
  const ourUnit = c
    ? c.ourExtra
      ? `/ month for ${count} ${unitWord}`
      : `/ month, the same for ${count} ${unitWord}`
    : page.id === "buffer"
      ? "/ month for 25 channels"
      : "/ month with Cyber Monday";
  const rows = splitRows(page);
  return (
    <Shell
      labelId="cmp-split-title"
      onClose={onClose}
      className="max-w-[900px] bg-white text-[#1c1e20]"
      closeClassName={CLOSE_LIGHT}
    >
      <div className="flex flex-col items-center gap-4 px-5 pt-4 md:gap-6 md:px-10 md:pt-9 md:pb-7">
        <div className="flex flex-col items-center gap-2.5 px-6 text-center">
          <BfTag>Cyber Monday deals are live</BfTag>
          <h2
            id="cmp-split-title"
            className="text-[26px] leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[32px]"
          >
            {page.name} or ContentStudio?
          </h2>
          <p className="text-[15px] leading-[22px] text-[#475467]">
            Save up to {MAX_SAVING} on ContentStudio this Cyber Monday. Ends in{" "}
            <InlineClock />
          </p>
        </div>

        {/* Phones: a bottom sheet. Two price tiles, one table, the button pinned below. */}
        <div className="flex w-full flex-col gap-3 md:hidden">
          {c && (
            <CountStepper
              id="cmp-count-sheet"
              counter={c}
              count={count}
              setCount={setCount}
            />
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1.5 rounded-2xl border border-[#e4e7ec] bg-[#f6f7f9] p-3.5">
              <img
                src={page.logo}
                alt={page.name}
                className="h-5 w-auto self-start opacity-70 grayscale"
              />
              <p className="text-[22px] leading-7 font-semibold text-[#344054] tabular-nums">
                {price.price}
                <span className="text-xs font-normal text-[#667085]">
                  {" "}
                  {price.unit}
                </span>
              </p>
              <p
                aria-live="polite"
                className="text-xs leading-4 text-[#475467]"
              >
                {price.note}
              </p>
            </div>
            <div className="relative isolate flex flex-col gap-1.5 overflow-hidden rounded-2xl border border-[#303030] bg-[#0f0f0f] p-3.5 text-white">
              <span aria-hidden className="card-glow" />
              <Logo className="!w-[112px]" />
              <p className="flex items-baseline gap-1.5 font-semibold text-[#fcb5dd]">
                <span className="text-[22px] leading-7">Free</span>
                <span className="text-xs">for 7 days</span>
              </p>
              <p className="text-xs leading-4 text-white/70">
                then <s className="text-white/50 tabular-nums">{usd(ourWas)}</s>{" "}
                <span className="font-semibold text-white tabular-nums">
                  {usd(ourNow)}
                </span>{" "}
                {ourUnit}
              </p>
            </div>
          </div>
          <table className="w-full border-collapse text-[13px] leading-[18px]">
            <thead>
              <tr className="text-left text-[11px] font-semibold tracking-[0.04em] text-[#98a2b3] uppercase">
                <th scope="col" className="w-[38%] py-1.5 font-semibold">
                  <span className="sr-only">Feature</span>
                </th>
                <th scope="col" className="w-[31%] py-1.5 font-semibold">
                  {page.name}
                </th>
                <th scope="col" className="w-[31%] py-1.5 font-semibold">
                  ContentStudio
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, ours, theirs]) => (
                <tr key={label} className="border-t border-[#eef0f3] align-top">
                  <th
                    scope="row"
                    className="py-2 pr-2 text-left font-normal text-[#667085]"
                  >
                    {label}
                  </th>
                  <td className="py-2 pr-2 text-[#475467]">
                    <span className="flex items-start gap-1">
                      {theirs === false && (
                        <X
                          aria-hidden
                          className="mt-0.5 size-3.5 shrink-0 text-[#e11d48]"
                          strokeWidth={3}
                        />
                      )}
                      {tagText(theirs)}
                    </span>
                  </td>
                  <td className="py-2 font-medium text-[#1c1e20]">
                    <span className="flex items-start gap-1">
                      <Check
                        aria-hidden
                        className="mt-0.5 size-3.5 shrink-0 text-[#16a34a]"
                        strokeWidth={3}
                      />
                      {tagText(ours)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="hidden w-full gap-4 md:grid md:grid-cols-2 md:gap-5">
          {/* Their plan: all grey, every line a reason not to (red only on the crosses) */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#e4e7ec] bg-[#f6f7f9] p-5 sm:p-6">
            <div className="flex h-8 items-center justify-between gap-3">
              <img
                src={page.logo}
                alt={page.name}
                className="h-6 w-auto opacity-70 grayscale"
              />
              <span className="rounded-full bg-[#e4e7ec] px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#475467]">
                {PAIN[page.id].tag}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm text-[#667085]">{price.plan} plan</p>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[32px] leading-10 font-semibold text-[#344054] tabular-nums">
                  {price.price}
                </span>
                <span className="text-sm text-[#667085]">{price.unit}</span>
              </p>
              {/* Always a line, so the two cards stay level */}
              <p
                aria-live="polite"
                className="min-h-5 text-sm leading-5 font-medium text-[#475467]"
              >
                {price.note}
              </p>
            </div>
            {/* Holds the button's place, so the rows of the two cards line up */}
            {c ? (
              <CountStepper
                id="cmp-count"
                counter={c}
                count={count}
                setCount={setCount}
                className="md:min-h-[54px]"
              />
            ) : (
              <p className="flex items-center gap-2.5 rounded-xl bg-[#e9ebef] px-3.5 py-1.5 text-sm leading-5 font-medium text-[#475467] md:min-h-[54px]">
                <TriangleAlert aria-hidden className="size-4 shrink-0" />
                {page.why.theirs[PAIN[page.id].point].join("")}
              </p>
            )}
            <SplitRows
              dark={false}
              rows={rows.map(([label, , cell]) => ({ label, cell }))}
            />
          </div>

          {/* ContentStudio: the Black Friday modal's own colours */}
          <div className="relative isolate flex flex-col gap-4 overflow-hidden rounded-2xl border border-[#303030] bg-[#0f0f0f] p-5 text-white sm:p-6">
            {/* A slow blue glow drifting behind the card (see .card-glow in globals.css) */}
            <span aria-hidden className="card-glow" />
            <div className="flex h-8 items-center">
              <Logo className="!w-[150px]" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm text-white/70">Agency Unlimited plan</p>
              {/* Free first: that's what starting costs. The Black Friday price follows. */}
              <p className="flex items-baseline gap-2 font-semibold text-[#fcb5dd]">
                <span className="text-[32px] leading-10">Free</span>
                <span className="text-base">for 7 days</span>
              </p>
              <p className="min-h-5 text-sm leading-5 text-white/70">
                then <s className="text-white/50 tabular-nums">{usd(ourWas)}</s>{" "}
                <span className="font-semibold text-white tabular-nums">
                  {usd(ourNow)}
                </span>{" "}
                {ourUnit}
              </p>
            </div>
            <a
              href={SIGNUP_HREF}
              className="flex h-[54px] items-center justify-center gap-3 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] px-5 text-lg font-medium tracking-[0.15px] text-white transition hover:brightness-110"
            >
              <img src="/assets/modals/gift.svg" alt="" className="size-6" />
              Start my free trial
            </a>
            <SplitRows
              dark
              rows={rows.map(([label, cell]) => ({ label, cell }))}
            />
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-2 max-md:sticky max-md:bottom-0 max-md:-mx-5 max-md:w-[calc(100%+40px)] max-md:border-t max-md:border-[#eef0f3] max-md:bg-white max-md:px-5 max-md:pt-3 max-md:pb-[max(12px,env(safe-area-inset-bottom))]">
          <a
            href={SIGNUP_HREF}
            className="flex h-[52px] w-full items-center justify-center gap-3 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] px-5 text-[17px] font-medium tracking-[0.15px] text-white transition hover:brightness-110 md:hidden"
          >
            <img src="/assets/modals/gift.svg" alt="" className="size-6" />
            Start my free trial
          </a>
          {c && (
            <p
              aria-live="polite"
              className="min-h-[22px] text-center text-[15px] leading-[22px] font-semibold text-[#1c1e20]"
            >
              {saving > 0
                ? `With ${count} ${unitWord}, ContentStudio costs ${usd(saving)} less every month.`
                : `Add ${c.many} and ${page.name} goes up. ContentStudio stays at ${usd(ourNow)}.`}
            </p>
          )}
          <p className="text-center text-[13px] text-[#667085]">
            7-day free trial · No credit card required
          </p>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-[13px] text-[#667085] underline-offset-2 hover:underline"
          >
            I’ll keep comparing
          </button>
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Scorecard: the table, cut down to the rows that decide it         */
/* ------------------------------------------------------------------ */

function Scorecard({ page, onClose }: Props) {
  return (
    <Shell
      labelId="cmp-score-title"
      onClose={onClose}
      className="max-w-[720px] bg-white text-[#1c1e20]"
      closeClassName="bg-white/15 text-white hover:bg-white/25"
    >
      <div className="flex flex-col items-center gap-3 bg-gradient-to-r from-[#1b1b1b] via-brand-pink to-[#1b1b1b] px-6 py-4 pr-14 text-white sm:flex-row sm:justify-between">
        <p className="text-[15px] font-bold">
          Cyber Monday: up to 50% off every plan
        </p>
        <Clock tone="pink" className="shrink-0" />
      </div>
      <div className="flex flex-col gap-5 p-5 sm:p-7">
        <div className="flex flex-col gap-1.5 text-center">
          <h2
            id="cmp-score-title"
            className="text-[26px] leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[32px]"
          >
            ContentStudio vs {page.name}, in 20 seconds
          </h2>
          <p className="text-[15px] text-[#475467]">
            The rows that decide it, and the Cyber Monday price.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#eef0f3]">
          <table className="w-full border-collapse text-[13px] leading-[18px] text-[#4b5563]">
            <thead>
              <tr className="border-b border-[#eef0f3] bg-[#f9fafb]">
                <th
                  scope="col"
                  className="w-[36%] px-3 py-3 text-left text-[11px] font-semibold tracking-[0.06em] text-[#9ca3af] uppercase sm:px-4"
                >
                  Features
                </th>
                <th scope="col" className="w-[32%] px-2 py-3">
                  <img
                    src={CS_LOGO}
                    alt="ContentStudio"
                    className="mx-auto h-5 w-auto sm:h-6"
                  />
                </th>
                <th scope="col" className="w-[32%] px-2 py-3">
                  <img
                    src={page.logo}
                    alt={page.name}
                    className="mx-auto h-5 w-auto sm:h-6"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {scoreRows(page, 6).map(([label, ours, theirs]) => (
                <tr
                  key={label}
                  className="border-b border-[#f3f4f6] last:border-0"
                >
                  <th
                    scope="row"
                    className="px-3 py-2.5 text-left font-normal sm:px-4"
                  >
                    {label}
                  </th>
                  <td className="bg-[#f5f9ff] px-2 py-2 text-center">
                    <TableCell cell={ours} />
                  </td>
                  <td className="px-2 py-2 text-center">
                    <TableCell cell={theirs} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SignUp
          onClose={onClose}
          tone="light"
          label="Start free trial · 50% off"
        />
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Price face-off: two numbers, then what else you get               */
/* ------------------------------------------------------------------ */

function FaceOff({ page, onClose }: Props) {
  const theirs = theirPrice(page);
  return (
    <Shell
      labelId="cmp-face-title"
      onClose={onClose}
      className="max-w-[760px] border border-[#303030] bg-[radial-gradient(120%_80%_at_50%_0%,#3a0a2a_0%,#0f0f0f_60%)] text-white"
      closeClassName={CLOSE_DARK}
    >
      <div className="flex flex-col items-center gap-5 p-6 sm:px-9 sm:py-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <BfTag>Cyber Monday · up to 50% off</BfTag>
          <h2
            id="cmp-face-title"
            className="text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] sm:text-[40px]"
          >
            {page.name} or ContentStudio?
            <span className="block text-[#fcb5dd]">
              Look at the price first.
            </span>
          </h2>
        </div>

        <div className="relative grid w-full gap-3 sm:grid-cols-2">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/[0.06] px-5 py-6 text-center">
            <span className="flex h-9 items-center rounded-lg bg-white px-3">
              <img src={page.logo} alt={page.name} className="h-5 w-auto" />
            </span>
            <p className="text-[40px] leading-none font-bold text-white/90 tabular-nums">
              {theirs.price}
            </p>
            <p className="text-[13px] text-white/60">
              {theirs.unit} · {theirs.short}
            </p>
          </div>
          <span
            aria-hidden
            className="absolute top-1/2 left-1/2 hidden size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#0f0f0f] text-xs font-semibold text-white/70 sm:flex"
          >
            vs
          </span>
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#ee0086]/60 bg-gradient-to-b from-[#950054]/40 to-[#950054]/10 px-5 py-6 text-center shadow-[0_0_40px_rgba(238,0,134,0.25)]">
            <span className="flex h-9 items-center rounded-lg bg-white px-3">
              <img src={CS_LOGO} alt="ContentStudio" className="h-5 w-auto" />
            </span>
            <p className="flex items-baseline gap-2">
              <s className="text-xl font-semibold text-white/50 tabular-nums">
                $139
              </s>
              <span className="text-[40px] leading-none font-bold text-white tabular-nums">
                $69
              </span>
            </p>
            <p className="text-[13px] text-white/70">
              / month flat · Agency Unlimited
            </p>
          </div>
        </div>

        <ul className="flex flex-wrap justify-center gap-2">
          {wins(page, 4, true).map((w) => (
            <li
              key={w.label}
              className="flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1.5 text-[13px]"
            >
              <Check
                aria-hidden
                className="size-3.5 text-[#4ade80]"
                strokeWidth={3}
              />
              {w.label}
            </li>
          ))}
        </ul>

        <div className="flex w-full max-w-[420px] flex-col items-center gap-4">
          <div className="flex w-full flex-col items-center gap-2">
            <p className="text-sm font-medium text-white/80">
              Cyber Monday price ends in:
            </p>
            <Clock tone="dark" className="w-full" />
          </div>
          <SignUp
            onClose={onClose}
            tone="dark"
            label="Start free trial · Lock in $69"
          />
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* 4. What they leave out: the gaps, next to the offer                  */
/* ------------------------------------------------------------------ */

function Checklist({ page, onClose }: Props) {
  return (
    <Shell
      labelId="cmp-list-title"
      onClose={onClose}
      className="max-w-[880px] bg-white text-[#1c1e20] md:grid md:grid-cols-[1fr_340px]"
      closeClassName="bg-white/15 text-white hover:bg-white/25 max-md:bg-black/5 max-md:text-[#475467]"
    >
      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-semibold tracking-[0.04em] text-[#005fd0] uppercase">
            ContentStudio vs {page.name}
          </p>
          <h2
            id="cmp-list-title"
            className="text-[26px] leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[32px]"
          >
            What you get here that {page.name} leaves out
          </h2>
        </div>
        <ul className="flex flex-col">
          {wins(page, 6).map((w) => (
            <li
              key={w.label}
              className="flex items-center gap-3 border-b border-[#f1f2f4] py-3 last:border-0"
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#1972f5]">
                <Check
                  aria-hidden
                  className="size-3.5 text-white"
                  strokeWidth={3}
                />
              </span>
              <span className="min-w-0 flex-1 text-[15px] font-medium">
                {w.label}
              </span>
              <span className="shrink-0 rounded-full bg-[#fff1f2] px-2.5 py-1 text-xs font-medium text-[#e11d48]">
                {page.name}: {w.theirs.toLowerCase()}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col justify-center gap-5 bg-gradient-to-b from-[#b80068] to-[#6d0045] p-6 text-white sm:p-7">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold tracking-[0.08em] uppercase">
            Cyber Monday
          </p>
          <p className="text-[56px] leading-none font-extrabold tracking-[-0.03em]">
            50% <span className="text-[28px]">OFF</span>
          </p>
          <p className="text-[15px] leading-[22px] text-white/85">
            Agency Unlimited for <s className="text-white/60">$139</s>{" "}
            <strong className="font-semibold">$69 a month</strong>, with
            unlimited users.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-white/85">Ends in:</p>
          <Clock tone="pink" />
        </div>
        <SignUp onClose={onClose} tone="pink" />
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Black Friday pass: the discount as a ticket, the reasons under it */
/* ------------------------------------------------------------------ */

function Ticket({ page, onClose }: Props) {
  return (
    <Shell
      labelId="cmp-ticket-title"
      onClose={onClose}
      className="max-w-[600px] bg-[#fff5fa] text-[#1c1e20]"
      closeClassName={CLOSE_LIGHT}
    >
      <div className="flex flex-col gap-5 p-5 sm:p-7">
        <div className="flex flex-col gap-1.5 pr-10">
          <p className="text-[13px] font-semibold tracking-[0.04em] text-[#b80068] uppercase">
            For teams comparing {page.name}
          </p>
          <h2
            id="cmp-ticket-title"
            className="text-[26px] leading-[1.2] font-semibold tracking-[-0.01em] sm:text-[30px]"
          >
            Your Cyber Monday pass to ContentStudio
          </h2>
        </div>

        {/* The ticket: the discount, a perforation, then the price */}
        <div className="relative overflow-hidden rounded-2xl bg-[#0f0f0f] text-white">
          <div className="flex items-center justify-between gap-4 bg-[radial-gradient(120%_140%_at_0%_0%,#b80068_0%,#3a0a2a_55%,#0f0f0f_100%)] px-5 py-5 sm:px-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] text-white/80 uppercase">
                Cyber Monday
              </p>
              <p className="text-[52px] leading-none font-extrabold tracking-[-0.03em] sm:text-[64px]">
                50% <span className="text-[26px] sm:text-[30px]">OFF</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[13px] text-white/70">Agency Unlimited</p>
              <p className="flex items-baseline justify-end gap-2">
                <s className="text-lg text-white/50 tabular-nums">$139</s>
                <span className="text-[34px] leading-none font-bold tabular-nums">
                  $69
                </span>
              </p>
              <p className="text-[13px] text-white/70">/ month flat</p>
            </div>
          </div>
          <div className="relative border-t-2 border-dashed border-white/25">
            <span
              aria-hidden
              className="absolute -top-3 -left-3 size-6 rounded-full bg-[#fff5fa]"
            />
            <span
              aria-hidden
              className="absolute -top-3 -right-3 size-6 rounded-full bg-[#fff5fa]"
            />
          </div>
          <div className="flex flex-col items-center gap-2 px-5 py-4 sm:flex-row sm:justify-between sm:px-6">
            <p className="text-sm font-medium text-white/80">
              Pass expires in:
            </p>
            <Clock tone="dark" />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[15px] font-semibold">
            Why teams pick it over {page.name}
          </p>
          <PointList points={page.why.ours.slice(0, 3)} good />
        </div>

        <SignUp
          onClose={onClose}
          tone="light"
          label="Use my pass · Start free trial"
        />
      </div>
    </Shell>
  );
}
