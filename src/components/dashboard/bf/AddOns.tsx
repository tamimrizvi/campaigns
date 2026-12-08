"use client";
import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  AtSign,
  CircleCheck,
  Clapperboard,
  FileText,
  Film,
  Gauge,
  HardDrive,
  Image as ImageIcon,
  Minus,
  Plus,
  type LucideIcon,
  Code,
} from "lucide-react";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn } from "@/lib/utils";
import { useVariants, type Billing, type PaidPlan } from "@/lib/variants";
import { CAPS } from "./BillingPage";
import {
  PLAN_NAMES,
  PLAN_SPECS,
  limitTarget,
  offerForPlan,
  type LimitId,
} from "./segments";
import { Frame } from "./StandardUpgrade";

// "Upgrade Limits", redone (Figma 59700:20724): what happens when someone hits any limit (or
// opens Manage Add-Ons). The copy stays generic so it works for every cap; the limit they hit is
// listed first, in red, with one pack already added. Packs are monthly, charged with the plan, and
// apply right away. A small card offers the next plan instead, for people who need more of
// everything; it opens the paywall on their current billing period.

type AddOnId =
  "accounts" | "storage" | "text" | "image" | "video" | "clips" | "requests";

type AddOn = {
  id: AddOnId;
  label: string;
  icon: LucideIcon;
  /** Key into the plan caps on the billing page. */
  cap: string;
  /** How much one pack adds, and how it reads ("+10 GB"). */
  pack: number;
  unit: string;
  /** Price of one pack per month. TODO: placeholder prices, replace with the real add-on prices. */
  monthly: number;
};

const ADD_ONS: AddOn[] = [
  {
    id: "accounts",
    label: "Social accounts",
    icon: AtSign,
    cap: "accounts",
    pack: 1,
    unit: "",
    monthly: 5,
  },
  {
    id: "storage",
    label: "Media storage",
    icon: HardDrive,
    cap: "storage",
    pack: 10,
    unit: " GB",
    monthly: 5,
  },
  {
    id: "text",
    label: "AI Text Credits",
    icon: FileText,
    cap: "text",
    pack: 100,
    unit: "K words",
    monthly: 5,
  },
  {
    id: "image",
    label: "AI Image Credits",
    icon: ImageIcon,
    cap: "image",
    pack: 100,
    unit: "",
    monthly: 5,
  },
  {
    id: "video",
    label: "AI Video Credits",
    icon: Clapperboard,
    cap: "video",
    pack: 100,
    unit: "",
    monthly: 10,
  },
  {
    id: "clips",
    label: "Video Clip Credits",
    icon: Film,
    cap: "clips",
    pack: 100,
    unit: "",
    monthly: 10,
  },
];

/** Which add-on each limit maps to. */
const HIT: Record<LimitId, AddOnId> = {
  accounts: "accounts",
  credits: "text",
  requests: "requests",
};

// The Social Media API plan: the same modal with its three limits.
// TODO: placeholder caps and prices, replace with the API plan's real allowances.
// AI credits split by type, as in the full suite (same packs and prices as those rows).
const API_ADD_ONS: AddOn[] = [
  {
    id: "requests",
    label: "API requests",
    icon: Code,
    cap: "requests",
    pack: 1000,
    unit: "",
    monthly: 5,
  },
  ...ADD_ONS.filter((a) => a.id !== "storage"),
];
const API_CAPS: Record<string, number> = {
  requests: 3000,
  accounts: 10,
  text: 25,
  image: 25,
  video: 100,
  clips: 100,
};

// Mock usage, as a share of the cap; the limit they hit is full.
const USAGE: Record<AddOnId, number> = {
  accounts: 0.9,
  storage: 0.69,
  text: 0.12,
  image: 0.19,
  video: 0.11,
  clips: 0,
  requests: 0.028,
};

const CRITICAL = "#b70a0d";
const fmt = (n: number) =>
  Number.isInteger(n) ? n.toLocaleString("en-US") : n.toFixed(1);
/** The short unit after a usage number ("3.5 GB", "3K"). */
const short = (a: AddOn) =>
  a.unit === " GB" ? " GB" : a.unit === "K words" ? "K" : "";

/**
 * `limit`: the limit to put first, with one pack added. `reached`: they've hit it (from the app)
 * rather than chosen to top it up (from the billing page), which drives the copy and the red row.
 */
export function AddOnsModal({
  plan,
  billing,
  limit,
  reached = true,
  onClose,
}: {
  /** "api": the Social Media API plan's limits (requests, accounts, AI credits). */
  plan: PaidPlan | "api";
  billing: Billing;
  limit?: LimitId;
  reached?: boolean;
  onClose: () => void;
}) {
  const { setPaywallOpen, setSurface } = useVariants();
  const api = plan === "api";
  const catalogue = api ? API_ADD_ONS : ADD_ONS;
  const caps: Record<string, number | null> = api ? API_CAPS : CAPS[plan];
  const hit = limit ? HIT[limit] : undefined;
  const isHit = Boolean(hit) && reached;
  // That limit comes first, with one pack already added.
  const items = hit
    ? [
        catalogue.find((a) => a.id === hit)!,
        ...catalogue.filter((a) => a.id !== hit),
      ]
    : catalogue;
  const [qty, setQty] = useState<Partial<Record<AddOnId, number>>>(
    hit ? { [hit]: 1 } : {},
  );
  const [done, setDone] = useState(false);
  // Which way each stepper last moved (its value rolls in from that side), and a counter that
  // replays the total's lift each time it grows.
  const [moved, setMoved] = useState<
    Partial<Record<AddOnId, { dir: 1 | -1; n: number }>>
  >({});
  const [bump, setBump] = useState(0);

  const chosen = items.filter((a) => (qty[a.id] ?? 0) > 0);
  const total = chosen.reduce(
    (sum, a) => sum + a.monthly * (qty[a.id] ?? 0),
    0,
  );

  // The next plan up, as the alternative to buying packs one by one.
  const target = api ? null : limitTarget(plan);
  const offer =
    target && !api ? offerForPlan({ plan, billing }, target) : undefined;

  const step = (id: AddOnId, by: 1 | -1) => {
    const next = Math.max(0, Math.min(20, (qty[id] ?? 0) + by));
    if (next === (qty[id] ?? 0)) return;
    setQty((q) => ({ ...q, [id]: next }));
    setMoved((m) => ({ ...m, [id]: { dir: by, n: (m[id]?.n ?? 0) + 1 } }));
    if (by > 0) setBump((b) => b + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Frame
        labelId="addons-title"
        onClose={onClose}
        width="max-w-[980px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-3 md:grid-cols-[minmax(0,1fr)_340px] md:p-4">
          {/* Limits */}
          <section className="flex flex-col gap-4 px-2 pt-3 md:px-3 md:pt-4">
            <header className="flex items-center gap-3 pr-8 md:pr-0">
              <span className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#f2f2f2] text-[#0d0f15]">
                <Gauge className="size-6" strokeWidth={1.75} />
                {isHit && (
                  <span className="absolute top-8 left-8 flex size-5 items-center justify-center rounded-full bg-[#d92d20] text-[12px] leading-none font-bold text-white shadow-[0_0_0_2px_white]">
                    !
                  </span>
                )}
              </span>
              <h2
                id="addons-title"
                className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
              >
                {isHit
                  ? "Don’t stop now. Add more in one click"
                  : "Add more to your plan"}
              </h2>
            </header>

            <ul className="flex flex-col gap-2">
              {items.map((a) => {
                const cap = caps[a.cap] ?? 0;
                const full = isHit && a.id === hit;
                // Counts are whole numbers; storage and word credits can be fractional.
                const raw = full ? cap : cap * USAGE[a.id];
                const used = a.unit
                  ? Math.round(raw * 10) / 10
                  : Math.floor(raw);
                const n = qty[a.id] ?? 0;
                // The hit limit opens red with its pack pre-added (as in the design); it only turns
                // "raised" once they touch its stepper.
                const touched = Boolean(moved[a.id]);
                // What they'll have once the packs are added: the bar eases back as the cap grows.
                const added = full && !touched ? 0 : n * a.pack;
                const share = cap + added ? used / (cap + added) : 0;
                const raised = full && touched && n > 0;
                return (
                  <li
                    key={a.id}
                    className={cn(
                      "flex items-center gap-3 rounded-[16px] border px-3.5 py-2.5 transition-colors duration-500",
                      raised
                        ? "border-[#cfe8d8] bg-[rgba(52,116,82,0.06)]"
                        : full
                          ? "border-[#fbd5d2] bg-[rgba(250,207,207,0.2)]"
                          : "border-[#ececf0] bg-white",
                    )}
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2 text-[14px] tracking-[-0.01em] max-md:flex-col max-md:items-start max-md:gap-0.5">
                        <span className="flex min-w-0 items-center gap-2">
                          <a.icon
                            className={cn(
                              "size-4 shrink-0 transition-colors duration-500",
                              full && !raised
                                ? "text-[#d92d20]"
                                : "text-[#0d0f15]",
                            )}
                            strokeWidth={1.75}
                          />
                          <span className="truncate font-semibold text-black">
                            {a.label}
                          </span>
                          {full &&
                            (raised ? (
                              <span
                                key="raised"
                                className="swap-in shrink-0 rounded-[8px] bg-[#e3f1e8] px-1.5 py-1 text-[10px] leading-none font-semibold text-[#347452]"
                              >
                                Limit raised
                              </span>
                            ) : (
                              <span
                                key="reached"
                                className="shrink-0 rounded-[8px] bg-[#fee4e2] px-1.5 py-1 text-[10px] leading-none font-semibold"
                                style={{ color: CRITICAL }}
                              >
                                Limit reached
                              </span>
                            ))}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 tabular-nums transition-colors duration-500",
                            full && !raised
                              ? "font-semibold"
                              : full
                                ? "font-semibold text-black"
                                : "text-[#5b6473]",
                          )}
                          style={
                            full && !raised ? { color: CRITICAL } : undefined
                          }
                        >
                          {fmt(used)}
                          {short(a)} / {fmt(cap)}
                          {short(a)}
                          {added > 0 && (
                            <span
                              key={added}
                              className="swap-in ml-1 inline-block font-semibold text-[#347452]"
                            >
                              +{fmt(added)}
                              {short(a)}
                            </span>
                          )}
                        </span>
                      </div>
                      <span className="h-1.5 overflow-hidden rounded-full bg-[#eef0f3]">
                        <span
                          className="block h-full rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{
                            width: `${Math.max(2, share * 100)}%`,
                            backgroundColor:
                              full && !raised ? CRITICAL : "#1d6fdf",
                          }}
                        />
                      </span>
                      <span className="text-[11px] text-[#848484]">
                        +{fmt(a.pack)}
                        {a.unit} for ${a.monthly}/mo
                      </span>
                    </div>
                    {/* Packs */}
                    <div
                      className="flex shrink-0 items-center gap-1"
                      role="group"
                      aria-label={`${a.label} packs`}
                    >
                      <button
                        type="button"
                        aria-label={`Remove a ${a.label} pack`}
                        disabled={n === 0}
                        onClick={() => step(a.id, -1)}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-[#e6e8ee] bg-white text-[#5b6473] transition hover:border-[#c9ced6] active:scale-90 disabled:cursor-default disabled:opacity-40 disabled:active:scale-100"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span
                        className="w-14 overflow-hidden text-center text-[13px] font-semibold text-black tabular-nums"
                        aria-live="polite"
                      >
                        {/* Re-keyed on every step, so the new value rolls in from the side it moved */}
                        <span
                          key={moved[a.id]?.n ?? 0}
                          className={cn(
                            "inline-block",
                            moved[a.id] &&
                              (moved[a.id]!.dir > 0 ? "tick-up" : "tick-down"),
                          )}
                        >
                          {n === 0 ? "0" : `+${fmt(n * a.pack)}${short(a)}`}
                        </span>
                      </span>
                      <button
                        type="button"
                        aria-label={`Add a ${a.label} pack`}
                        onClick={() => step(a.id, 1)}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-[#0d0f15] bg-[#0d0f15] text-white transition hover:bg-black active:scale-90"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Summary. Phones: it pins to the bottom of the sheet with just the total and button. */}
          <section
            aria-label="Summary"
            className="flex flex-col gap-3 rounded-[24px] border border-[#dcdcdc] bg-[#f2f2f2] p-4 max-md:sticky max-md:bottom-0 max-md:z-10 max-md:shadow-[0_-8px_24px_rgba(0,0,0,0.08)] md:p-5"
          >
            {done ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
                <CircleCheck
                  className="size-10 text-[#347452]"
                  strokeWidth={1.75}
                />
                <p className="text-[18px] font-semibold text-black">
                  Your new limits are live
                </p>
                <p className="text-[13px] text-[#5b6473]">
                  Pick up where you left off.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 h-11 w-full cursor-pointer rounded-full bg-[#1d6fdf] text-[15px] font-medium text-white transition hover:bg-[#185fc0]"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                {/* Clear of the close button in the corner */}
                <p className="flex h-8 items-center text-[16px] font-semibold text-black md:mr-9">
                  Summary
                </p>

                <ul className="flex min-h-[72px] flex-col border-t border-black/[0.06] pt-3 text-[13px] max-md:hidden">
                  {/* Lines slide in and out as packs are added and removed */}
                  <AnimatePresence initial={false} mode="popLayout">
                    {chosen.length === 0 ? (
                      <motion.li
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-[#848484]"
                      >
                        Add a pack to see your total.
                      </motion.li>
                    ) : (
                      chosen.map((a) => (
                        <motion.li
                          key={a.id}
                          layout
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{
                            duration: 0.28,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="flex items-center justify-between gap-2 pb-2"
                        >
                          <span className="text-[#1f2937]">
                            {a.label}{" "}
                            <span
                              key={qty[a.id]}
                              className="swap-in inline-block text-[#347452]"
                            >
                              +{fmt((qty[a.id] ?? 0) * a.pack)}
                              {a.unit}
                            </span>
                          </span>
                          <span className="font-medium text-black">
                            <AnimatedNumber
                              value={a.monthly * (qty[a.id] ?? 0)}
                              prefix="$"
                              duration={0.4}
                            />
                            /mo
                          </span>
                        </motion.li>
                      ))
                    )}
                  </AnimatePresence>
                </ul>

                <div className="flex items-baseline justify-between border-t border-black/[0.06] pt-3">
                  <span className="text-[14px] font-semibold text-black">
                    Total
                  </span>
                  <span className="text-[26px] leading-none font-semibold tracking-[-0.02em] text-black">
                    {/* Counts to the new total; lifts in blue when it grows */}
                    <span
                      key={bump}
                      className={cn("inline-block", bump > 0 && "total-bump")}
                    >
                      <AnimatedNumber value={total} prefix="$" duration={0.5} />
                    </span>
                    <span className="text-[13px] font-medium tracking-normal text-[#848484]">
                      /mo
                    </span>
                  </span>
                </div>
                <p className="text-[11px] text-[#848484] max-md:hidden">
                  Excludes VAT and sales tax. Charged with your plan.
                </p>

                <button
                  type="button"
                  disabled={total === 0}
                  onClick={() => setDone(true)}
                  className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1d6fdf] text-[15px] font-medium text-white transition hover:bg-[#185fc0] disabled:cursor-default disabled:opacity-40"
                >
                  Add to my plan
                  <ArrowRight className="size-4" />
                </button>

                {/* API (monthly, quarterly): go yearly instead, at the Black Friday price */}
                {api && billing !== "yearly" && (
                  <div className="mt-auto flex flex-col gap-1.5 rounded-[16px] border border-[#c3c3c3] bg-[#dcdcdc] p-3.5 max-md:hidden">
                    <p className="text-[14px] font-semibold text-black">
                      Using the API a lot?
                    </p>
                    <p className="text-[12px] leading-[17px] text-[#5b6473]">
                      Go yearly and pay half for your first year: $10/mo instead
                      of $19, for Cyber Monday.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSurface({ kind: "upgrade" })}
                      className="flex w-fit cursor-pointer items-center gap-1 text-[13px] font-semibold text-[#1b4d8a] underline underline-offset-2"
                    >
                      Go yearly
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                )}

                {/* Or the next plan up: the paywall, on their own billing period */}
                {target && offer && (
                  <div className="mt-auto flex flex-col gap-1.5 rounded-[16px] border border-[#c3c3c3] bg-[#dcdcdc] p-3.5 max-md:hidden">
                    <p className="text-[14px] font-semibold text-black">
                      Need more of everything?
                    </p>
                    <p className="text-[12px] leading-[17px] text-[#5b6473]">
                      {PLAN_NAMES[target]} raises every limit, with{" "}
                      {PLAN_SPECS[target].accounts} social accounts, and it’s{" "}
                      {offer.discount} off for Cyber Monday.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        setPaywallOpen(true);
                      }}
                      className="flex w-fit cursor-pointer items-center gap-1 text-[13px] font-semibold text-[#1b4d8a] underline underline-offset-2"
                    >
                      Switch to {PLAN_NAMES[target]}
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </Frame>
    </MotionConfig>
  );
}
