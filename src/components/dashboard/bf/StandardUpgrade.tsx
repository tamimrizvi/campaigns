"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRight,
  AtSign,
  Check,
  CircleCheck,
  Headphones,
  Inbox,
  Infinity as InfinityIcon,
  Layers,
  Link2,
  Minus,
  Plus,
  Sparkles,
  Users,
  type LucideIcon,
  X,
  ArrowUpRight,
  ChartColumn,
} from "lucide-react";

import { openCheckout } from "@/lib/checkout";
import { cents, cn } from "@/lib/utils";
import { useChoice, useVariants, type Billing } from "@/lib/variants";
import { Countdown } from "@/components/modals/DealModal";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { ModalFrame } from "../trial/UpgradeModals";
import {
  CURRENT_PER_MONTH,
  PLAN_NAMES,
  PLAN_SHORT,
  PLAN_SPECS,
  fmtPrice,
  type Offer,
  type PlanSpec,
  NEW_SUBSCRIPTION_LINE,
  PLAN_ENDS,
} from "./segments";

// Upgrade modal for Standard members, in three designs picked from settings (or the bar under
// the modal). Standard monthly can move to Advanced or Agency, billed quarterly or yearly;
// quarterly and yearly members get the yearly offers only. Light, like the trial plans modal.
// Every button opens the checkout on that plan and period.

type Period = "quarterly" | "yearly";
type Target = "advanced" | "agency";
const TARGETS: Target[] = ["advanced", "agency"];

export const STANDARD_UPGRADE_DESIGNS = [
  { id: "compare", label: "Compare" },
  { id: "compare-dark", label: "Compare · Dark" },
  { id: "cards", label: "Cards" },
  { id: "focus", label: "Focus" },
] as const;

const TAGLINE: Record<Target, string> = {
  advanced: "For growing teams and small agencies",
  agency: "For agencies running social for many clients",
};

export const PINK_BUTTON =
  "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-white hover:brightness-110";
const DARK_BUTTON = "bg-[#111] text-white hover:bg-black";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Row = {
  label: string;
  value: (s: PlanSpec) => string | boolean;
  /** How a gain reads in a list. */ noun?: string;
};

const ROWS: Row[] = [
  {
    label: "Social accounts",
    value: (s) => String(s.accounts),
    noun: "social accounts",
  },
  { label: "Workspaces", value: (s) => s.workspaces, noun: "workspaces" },
  { label: "Team members", value: (s) => s.users, noun: "team members" },
  {
    label: "AI credits / month",
    value: (s) => s.credits,
    noun: "AI credits a month",
  },
  { label: "Social inbox", value: (s) => s.inbox },
  { label: "Approval workflows", value: (s) => s.approvals },
  { label: "Competitor analytics", value: (s) => s.competitor },
  { label: "EasyConnect", value: (s) => s.easyConnect },
  {
    label: "Support",
    value: (s) => (s.support === "Standard" ? "Standard" : "Priority"),
  },
];

/** Rows where the plan beats Standard. */
const gains = (target: Target) =>
  ROWS.filter(
    (r) => r.value(PLAN_SPECS[target]) !== r.value(PLAN_SPECS.standard),
  );

// Focus design: the three biggest changes, as tiles.
const HIGHLIGHTS: Record<
  Target,
  { big: string; label: string; from: string }[]
> = {
  advanced: [
    { big: "2×", label: "social accounts", from: "5 → 10" },
    { big: "2", label: "workspaces and team members", from: "1 → 2" },
    { big: "Inbox", label: "every comment and DM in one place", from: "New" },
  ],
  agency: [
    { big: "5×", label: "social accounts", from: "5 → 25" },
    { big: "∞", label: "workspaces and team members", from: "1 → Unlimited" },
    { big: "VIP", label: "priority support and live training", from: "New" },
  ],
};

/** `current`: the plan they're on. Standard sees all designs; Advanced only Compare (Agency is its one upgrade). */
/** Paddle Classic: their legacy plan, shown in place of the current one in the comparison. */
export type ClassicCompare = { name: string; spec: PlanSpec; extra: number };

type Props = {
  current?: "standard" | "advanced";
  classic?: ClassicCompare;
  billing: Billing;
  offers: Offer[];
  featured: Target;
  onClose: () => void;
  /** Cancel scheduled: the plan they're on (shown as an option here, preselected) to keep for less. */
  keep?: Target;
};

function useStandardOffers(
  billing: Billing,
  offers: Offer[],
  plan: "standard" | "advanced" = "standard",
) {
  const periods = (["quarterly", "yearly"] as Period[]).filter((p) =>
    offers.some((o) => o.period === p),
  );
  const [period, setPeriod] = useState<Period>("yearly");
  const current = CURRENT_PER_MONTH[`${plan}-${billing}`];
  const offerFor = (target: Target) =>
    offers.find((o) => o.plan === target && o.period === period)!;
  return { periods, period, setPeriod, current, offerFor };
}

/** Agency Unlimited comes with 25 social accounts, and they can take up to 9,999. */
export const AGENCY_ACCOUNTS = PLAN_SPECS.agency.accounts;
const ACCOUNTS_MAX = 9999;
/** One extra social account, a month, before the discount. TODO: placeholder price. */
export const EXTRA_ACCOUNT_MONTHLY = 5;
const pctOf = (o: Offer) => parseInt(o.discount, 10) / 100;
/** What the extra accounts add a month on this offer: its discount covers them too. */
export const extrasAt = (o: Offer | undefined, extra: number) =>
  extra * EXTRA_ACCOUNT_MONTHLY * (1 - (o ? pctOf(o) : 0));
/** The offer's saving with the extra accounts' share of the discount added. */
const saveWith = (o: Offer, extra: number) =>
  `$${Math.round(
    Number(o.save.replace(/[^\d.]/g, "")) +
      extra *
        EXTRA_ACCOUNT_MONTHLY *
        pctOf(o) *
        (o.period === "yearly" ? 12 : 3),
  ).toLocaleString("en-US")}`;

/** The offer as it stands with extra accounts on it: price, catalogue price, charge and saving. */
export function withAccounts(o: Offer, extra: number): Offer {
  if (extra <= 0) return o;
  const months = o.period === "yearly" ? 12 : 3;
  const add = extrasAt(o, extra);
  const bump = (text: string) =>
    text.replace(
      /\$([\d,.]+)/,
      (_, n: string) =>
        `$${Math.ceil(Number(n.replace(/,/g, "")) + add * months).toLocaleString("en-US")}`,
    );
  return {
    ...o,
    // The plan's price as it's shown (whole dollars), plus the extras to the cent.
    perMonth: Math.ceil(o.perMonth) + add,
    regular: o.regular + extra * EXTRA_ACCOUNT_MONTHLY,
    upfront: bump(o.upfront),
    billed: bump(o.billed),
    save: saveWith(o, extra),
  };
}

/** The extra accounts as the checkout's add-on (undefined when there are none). */
export const agencyAddOn = (extraAccounts: number) =>
  extraAccounts > 0
    ? {
        name: `${extraAccounts.toLocaleString("en-US")} extra social accounts`,
        monthly: extraAccounts * EXTRA_ACCOUNT_MONTHLY,
        discounted: true,
        line: `Your ${extraAccounts.toLocaleString("en-US")} extra social accounts are ready to connect.`,
      }
    : undefined;

function checkout(offer: Offer, onClose: () => void, extraAccounts = 0) {
  onClose();
  openCheckout({
    plan: offer.plan,
    period: offer.period,
    addOn:
      extraAccounts > 0
        ? {
            name: `${extraAccounts.toLocaleString("en-US")} extra social accounts`,
            monthly: extraAccounts * EXTRA_ACCOUNT_MONTHLY,
            discounted: true,
            line: `Your ${extraAccounts.toLocaleString("en-US")} extra social accounts are ready to connect.`,
          }
        : undefined,
  });
}

/* ------------------------------------------------------------------ */
/* Entry                                                               */
/* ------------------------------------------------------------------ */

export function StandardUpgradeModal(props: Props) {
  const chosen = useChoice("standardUpgrade");
  const advanced =
    props.current === "advanced" ||
    Boolean(props.keep) ||
    Boolean(props.classic);
  // Cards and Focus compare two upgrades side by side; Advanced members have one (and keeping a
  // plan needs the Compare layout), so they get Compare.
  const design = advanced && chosen !== "compare-dark" ? "compare" : chosen;
  return (
    <>
      {design === "compare" || design === "compare-dark" ? (
        // Re-keyed so switching tone starts the modal fresh.
        <CompareDesign
          key={design}
          {...props}
          dark={design === "compare-dark"}
        />
      ) : design === "focus" ? (
        <FocusDesign {...props} />
      ) : (
        <CardsDesign {...props} />
      )}
      <DesignBar
        choice="standardUpgrade"
        designs={STANDARD_UPGRADE_DESIGNS.filter(
          (d) => !advanced || d.id === "compare" || d.id === "compare-dark",
        )}
      />
    </>
  );
}

/** Segmented control under the modal to flip between the designs (prototype only). */
export function DesignBar({
  choice,
  designs,
}: {
  choice: "standardUpgrade" | "gateModal" | "featureAddon" | "lifetimeModal";
  designs: readonly { id: string; label: string }[];
}) {
  const { setChoice } = useVariants();
  const chosen = useChoice(choice);
  const design = designs.some((d) => d.id === chosen) ? chosen : designs[0].id;
  return (
    // Phones: the modal is a bottom sheet, so the control sits at the top instead.
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[80] flex justify-center px-4 md:top-auto md:bottom-4">
      <div
        role="radiogroup"
        aria-label="Upgrade modal design"
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/10 bg-[#1b1b1b]/90 p-1 font-sans shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur"
      >
        {designs.map((d) => (
          <button
            key={d.id}
            type="button"
            role="radio"
            aria-checked={design === d.id}
            onClick={() => setChoice(choice, d.id as never)}
            className={cn(
              "cursor-pointer rounded-full px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition sm:px-4 sm:text-[13px]",
              design === d.id
                ? "bg-white text-[#1b1b1b]"
                : "text-white/70 hover:text-white",
            )}
          >
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

export function Frame({
  labelId,
  onClose,
  width,
  dark = false,
  children,
}: {
  labelId: string;
  onClose: () => void;
  width: string;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <ModalFrame
      labelId={labelId}
      onClose={onClose}
      tone={dark ? "dark" : "light"}
      // Room below for the design bar only, so the modal gets the rest of the height.
      backdropClassName="md:pb-16"
      className={cn("font-scope-dm md:max-h-[calc(100svh-80px)]", width)}
      closeClassName="top-2.5 right-3 size-8 bg-transparent md:top-5 md:right-5 md:size-9"
    >
      {children}
    </ModalFrame>
  );
}

function Pill({ billing, dark = false }: { billing: Billing; dark?: boolean }) {
  return (
    <span
      className={cn(
        "flex w-fit items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-[12px] font-medium",
        dark ? "bg-white/10 text-[#fcb5dd]" : "bg-[#f2ebef] text-[#98085a]",
      )}
    >
      <span className="rounded-full bg-gradient-to-r from-[#950054] to-[#ee0086] px-2 py-0.5 font-semibold text-white italic">
        Cyber Monday
      </span>
      For Standard {billing} members
    </span>
  );
}

function PeriodToggle({
  periods,
  period,
  onChange,
  offers,
  dark = false,
  className,
}: {
  periods: Period[];
  period: Period;
  onChange: (p: Period) => void;
  offers: Offer[];
  dark?: boolean;
  className?: string;
}) {
  if (periods.length < 2) return null;
  // Best discount on each period, e.g. "up to -50%".
  const best = (p: Period) =>
    offers
      .filter((o) => o.period === p)
      .map((o) => o.discount)
      .sort()
      .at(-1);
  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      className={cn(
        "flex w-fit rounded-full border p-0.5",
        dark ? "border-white/10 bg-[#1b1b1b]" : "border-[#dfe3e8] bg-[#f3f4f6]",
        className,
      )}
    >
      {periods.map((p) => (
        <button
          key={p}
          type="button"
          role="radio"
          aria-checked={p === period}
          onClick={() => onChange(p)}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[14px] font-semibold transition-colors",
            p === period
              ? dark
                ? "bg-[#2e2e2e] text-[#8cb8f0] shadow-[0px_2px_2px_rgba(0,0,0,0.25)]"
                : "bg-white text-[#1d6fdf] shadow-[0px_2px_4px_rgba(16,24,40,0.08)]"
              : dark
                ? "text-white/70 hover:text-white"
                : "text-[#5b6473] hover:bg-white/60",
          )}
        >
          {p === "yearly" ? "Yearly" : "Quarterly"}
          <span
            className={cn(
              "rounded-[8px] px-1.5 py-0.5 text-[11px] font-semibold text-white italic",
              p === "yearly"
                ? "bg-gradient-to-r from-[#950054] to-[#ee0086]"
                : "bg-gradient-to-r from-[#0099ff] to-[#086eb1]",
            )}
          >
            -{best(p)}
          </span>
        </button>
      ))}
    </div>
  );
}

export function DiscountChip({
  offer,
  dark = false,
}: {
  offer: Offer;
  dark?: boolean;
}) {
  return (
    <span
      className={cn(
        "rounded-[8px] px-2 py-1 text-[11px] leading-none font-semibold italic",
        offer.plan === "agency"
          ? "bg-gradient-to-r from-[#0099ff] to-[#086eb1] text-white"
          : dark
            ? "bg-[rgba(159,212,248,0.3)] text-[#e4eef5]"
            : "bg-[rgba(159,212,248,0.3)] text-[#0061a2]",
      )}
    >
      -{offer.discount}
    </span>
  );
}

/** A four-point sparkle (decoration on the dark designs). */
function Twinkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("fill-white", className)}>
      <path d="M8 0c.5 4.2 3.8 7.5 8 8-4.2.5-7.5 3.8-8 8-.5-4.2-3.8-7.5-8-8 4.2-.5 7.5-3.8 8-8Z" />
    </svg>
  );
}

/** "Unlimited" as an infinity sign, like the pricing cards. */
export function Unlimited({ className }: { className?: string }) {
  return (
    <>
      <InfinityIcon
        aria-hidden
        className={cn("size-[18px]", className)}
        strokeWidth={2}
      />
      <span className="sr-only">Unlimited</span>
    </>
  );
}

type Col = "standard" | Target;

/**
 * One value in the comparison. The columns read as a ladder: Standard faded (what they have),
 * Advanced neutral, Agency in magenta (the best value), whichever plan is picked.
 */
function Cell({
  value,
  col,
  picked,
  dark = false,
}: {
  value: string | boolean;
  col: Col;
  picked: boolean;
  dark?: boolean;
}) {
  // Agency's values read green (what they gain most); Advanced bolds when picked; their plan stays grey.
  const text =
    col === "agency"
      ? cn("font-semibold", dark ? "text-[#4ade80]" : "text-[#347452]")
      : col === "advanced"
        ? picked
          ? cn("font-semibold", dark ? "text-white" : "text-black")
          : dark
            ? "text-white/75"
            : "text-[#374151]"
        : dark
          ? "text-[14px] text-white/75"
          : "text-[14px] text-[#5b5959]";
  // One language in every upgrade modal: a green tick for included, a red ✕ for not.
  if (value === true)
    return (
      <Check
        className={cn(
          "mx-auto size-4",
          dark ? "text-[#4ade80]" : "text-[#347452]",
        )}
        strokeWidth={2.5}
        aria-label="Included"
      />
    );
  if (value === false)
    return (
      <X
        className={cn(
          "mx-auto size-4",
          dark ? "text-[#f87171]" : "text-[#d92d20]",
        )}
        strokeWidth={2.25}
        aria-label="Not included"
      />
    );
  if (value === "Unlimited")
    return (
      <span className={cn("inline-flex", text)}>
        <Unlimited />
      </span>
    );
  return <span className={cn("tabular-nums", text)}>{value}</span>;
}

/** "Offer ends in:" with the day / hour / min / sec boxes, as on the landing page's deal modal. */
export function OfferTimer({
  dark = false,
  inline = false,
  roomy = false,
  className,
}: {
  dark?: boolean;
  inline?: boolean;
  /** Keep the label above full-size boxes down to 760px tall (the Compare design has room). */
  roomy?: boolean;
  className?: string;
}) {
  return (
    // Short laptop screens (or `inline`): the label sits beside smaller boxes.
    <div
      className={cn(
        "flex w-full flex-col items-center gap-2",
        roomy
          ? "[@media(max-height:760px)]:flex-row [@media(max-height:760px)]:gap-3"
          : "[@media(max-height:920px)]:flex-row [@media(max-height:920px)]:gap-3",
        inline && "flex-row gap-3",
        className,
      )}
    >
      <p
        className={cn(
          "shrink-0 text-[13px] font-medium whitespace-nowrap",
          dark ? "text-[#e3e3e3]" : "text-[#344054]",
        )}
      >
        Offer ends in:
      </p>
      <Countdown compact dense={!roomy} light={!dark} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* A. Cards: two plan cards, period toggle on top                      */
/* ------------------------------------------------------------------ */

function CardsDesign({ billing, offers, onClose }: Props) {
  const s = useStandardOffers(billing, offers);
  const [accounts, setAccounts] = useState(AGENCY_ACCOUNTS);
  return (
    <Frame labelId="std-upgrade-title" onClose={onClose} width="max-w-[880px]">
      <div className="flex flex-col gap-5 px-5 pt-5 pb-5 md:px-8 md:pt-6 md:pb-5 [@media(max-height:920px)]:gap-3 [@media(max-height:920px)]:md:pt-5 [@media(max-height:920px)]:md:pb-4">
        <header className="flex flex-col items-center gap-2.5 px-6 text-center">
          <Pill billing={billing} />
          <h2
            id="std-upgrade-title"
            className="text-[24px] leading-[1.15] font-semibold tracking-[-0.03em] text-black md:text-[32px] [@media(max-height:920px)]:md:text-[26px]"
          >
            Outgrown Standard?{" "}
            <span className="bg-gradient-to-r from-[#950054] to-[#ee0086] bg-clip-text text-transparent">
              Move up for less.
            </span>
          </h2>
          <PeriodToggle
            periods={s.periods}
            period={s.period}
            onChange={s.setPeriod}
            offers={offers}
          />
        </header>

        <div className="grid gap-4 md:grid-cols-2 md:gap-5">
          {TARGETS.map((target) => {
            const hl = target === "agency";
            // Agency Unlimited: priced with the accounts they pick.
            const base = s.offerFor(target);
            const extra = hl ? accounts - AGENCY_ACCOUNTS : 0;
            const offer = withAccounts(base, extra);
            return (
              <article
                key={target}
                className={cn(
                  "relative flex flex-col gap-3.5 rounded-[24px] p-5 [@media(max-height:920px)]:gap-2 [@media(max-height:920px)]:py-3.5",
                  hl
                    ? "border-2 border-[#98085a] bg-[#f2ebef]"
                    : "border border-[#e6e8ee] bg-[#f7f7f7]",
                )}
              >
                {hl && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-[10px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-white italic">
                    Best value · lowest price ever
                  </span>
                )}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[18px] font-bold text-black">
                      {PLAN_NAMES[target]}
                    </h3>
                    <DiscountChip offer={offer} />
                  </div>
                  <p className="text-[13px] text-[#707070] [@media(max-height:920px)]:hidden">
                    {TAGLINE[target]}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <p className="flex items-baseline gap-1.5">
                    <s className="text-[18px] font-medium text-[rgba(183,10,13,0.5)] tabular-nums">
                      ${offer.regular}
                    </s>
                    <AnimatedNumber
                      value={
                        extra > 0 ? offer.perMonth : Math.ceil(offer.perMonth)
                      }
                      prefix="$"
                      className="text-[38px] leading-none font-bold tracking-[-0.03em] text-black [@media(max-height:920px)]:text-[32px]"
                    />
                    <span className="text-[15px] font-medium text-[#848484]">
                      /month
                    </span>
                  </p>
                  <p className="text-[13px] text-[#707070]">{offer.billed}</p>
                </div>
                {hl && (
                  <AccountsPicker
                    value={accounts}
                    onChange={setAccounts}
                    offer={base}
                  />
                )}
                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={() => checkout(offer, onClose, extra)}
                    className={cn(
                      "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition",
                      hl ? PINK_BUTTON : DARK_BUTTON,
                    )}
                  >
                    <img
                      src="/assets/pricing/gift-white.svg"
                      alt=""
                      aria-hidden
                      className="size-5"
                    />
                    Upgrade to {PLAN_NAMES[target]}
                  </button>
                  <p className="text-shimmer text-[13px] font-semibold">
                    save {offer.save}
                  </p>
                </div>
                <div className="flex flex-col gap-2 border-t border-black/10 pt-3 [@media(max-height:920px)]:gap-1.5 [@media(max-height:920px)]:pt-2.5">
                  <p className="text-[12px] font-semibold tracking-[0.04em] text-[#707070] uppercase">
                    On top of Standard
                  </p>
                  <ul className="grid gap-x-3 gap-y-1 text-[13px] [@media(max-height:920px)]:grid-cols-2">
                    {gains(target).map((r) => {
                      const v = r.value(PLAN_SPECS[target]);
                      return (
                        <li key={r.label} className="flex items-center gap-2">
                          {v === "Unlimited" ? (
                            <InfinityIcon
                              aria-hidden
                              className="size-4 shrink-0 text-[#98085a]"
                              strokeWidth={2.25}
                            />
                          ) : (
                            <Check
                              className="size-3.5 shrink-0 text-[#2e7d4f]"
                              strokeWidth={3}
                            />
                          )}
                          {typeof v === "boolean" || !r.noun ? (
                            <span className="text-black">
                              {r.label === "Support"
                                ? "Priority support and live training"
                                : r.label}
                            </span>
                          ) : (
                            <span className="text-black">
                              <strong className="font-semibold">{v}</strong>{" "}
                              {r.noun}
                              <span className="text-[#9a9a9a] [@media(max-height:920px)]:hidden">
                                {" "}
                                · you have{" "}
                                {String(r.value(PLAN_SPECS.standard))}
                              </span>
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
        <OfferTimer className="mx-auto max-w-[420px]" />
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* B. Compare (Figma 59618:6699): what they unlock on an inset surface, the offer on the right */
/* ------------------------------------------------------------------ */

const ROW_ICONS: Record<string, LucideIcon> = {
  "Social accounts": AtSign,
  Workspaces: Layers,
  "Team members": Users,
  "AI credits / month": Sparkles,
  "Social inbox": Inbox,
  "Approval workflows": CircleCheck,
  EasyConnect: Link2,
  Support: Headphones,
  "Competitor analytics": ChartColumn,
};

// The design's rows: competitor analytics is left out, and Standard support reads "Regular".
const COMPARE_ROWS: Row[] = ROWS.filter(
  (r) => r.label !== "Competitor analytics",
).map((r) =>
  r.label === "Support"
    ? {
        ...r,
        value: (s: PlanSpec) =>
          s.support === "Standard" ? "Regular" : "Priority",
      }
    : r,
);

// The Compare table (Figma 59618:6699) leaves support out; the Agency "keep" list shows it.
const TABLE_ROWS = COMPARE_ROWS.filter((r) => r.label !== "Support");
// Advanced members compare two columns, so the table also shows analytics and support.
const ADVANCED_TABLE_ROWS: Row[] = [
  ...TABLE_ROWS,
  ROWS.find((r) => r.label === "Competitor analytics")!,
  COMPARE_ROWS.find((r) => r.label === "Support")!,
];

// The case for each upgrade: the pitch, then the offer, always on two lines.
function pitchFor(
  current: "standard" | "advanced",
  billing: Billing,
  offer: Offer,
): { title: [string, string]; body: string } {
  // The discount covers the first billing period only, so the offer line always says which.
  const first =
    offer.period === "yearly" ? "your first year" : "your first quarter";
  const deal =
    offer.discount === "50%"
      ? `Half price, ${first}.`
      : `${offer.discount} off ${first}.`;
  if (current === "advanced")
    return billing === "monthly" && offer.period === "yearly"
      ? {
          title: ["Unlimited, for what you pay now.", deal],
          body: "Unlimited workspaces and teammates, 25 social accounts and priority support.",
        }
      : {
          title: ["No more workspace limits.", deal],
          body: "Unlimited workspaces and teammates, 25 social accounts and priority support.",
        };
  return offer.plan === "agency"
    ? {
        title: ["Every client, one workspace each.", deal],
        body: "Unlimited workspaces and teammates, 5× the social accounts and priority support.",
      }
    : {
        title: ["Twice the room to grow.", deal],
        body: "10 social accounts, a second workspace, a teammate and one inbox for every comment and DM.",
      };
}

export const LIGHT_COMPARE = {
  surface: "border-[#dcdcdc] bg-[#f2f2f2]",
  heading: "text-black",
  muted: "text-[#707070]",
  rowLabel: "text-[#1f2937]",
  rowIcon: "text-[#98085a]",
  line: "border-black/[0.06]",
  you: "bg-black/[0.06] text-black/60",
  standardName: "text-[#5b5959]",
  colOn: "",
  colAgency: "bg-[#fdeaf4]",
  colAgencyOn: "bg-[#fdeaf4]",
  name: "text-black",
  agencyName: "text-[#98085a]",
  openai: "/assets/modals/openai-black.svg",
  title: "text-black",
  accent: "text-[#9d1462]",
  body: "text-[#5b6473]",
  row: "border-[#ececf0] bg-white hover:border-[#d0d4da]",
  // The picked plan in the campaign's magenta (Figma 59618:6699).
  rowOn:
    "border-[#f3c4de] bg-[#fbeef4] shadow-[0_2px_8px_rgba(184,0,104,0.08)]",
  radio: "border-[#c3c3c3]",
  radioOn: "border-[#b80068]",
  dotOn: "bg-[#b80068]",
  strike: "text-[rgba(183,10,13,0.5)]",
  per: "text-[#848484]",
  strip: "bg-[#d5e6fa] text-[#1b4d8a]",
  snapshot: "border-[#f3d3e5] bg-[#fff6fb]",
  snapshotLine: "border-[#f3d3e5]",
  gain: "text-[#1f2937]",
  gainIcon: "text-[#347452]",
};
type CompareTone = typeof LIGHT_COMPARE;

// Black panel and magenta, like the campaign's dark surfaces.
const DARK_COMPARE: CompareTone = {
  surface: "border-white/10 bg-[#1b1b1b]",
  heading: "text-white",
  muted: "text-white/55",
  rowLabel: "text-white/90",
  rowIcon: "text-white/90",
  line: "border-white/[0.08]",
  you: "bg-white/10 text-white/70",
  standardName: "text-white/75",
  colOn: "bg-[#2a2a2a]",
  colAgency: "bg-[#402a36]",
  colAgencyOn: "bg-[#4a2c3d]",
  name: "text-white",
  agencyName: "text-[#fcb5dd]",
  openai: "/assets/modals/openai-icon.svg",
  title: "text-white",
  accent: "text-[#fcb5dd]",
  body: "text-white/65",
  row: "border-white/10 bg-transparent hover:border-white/25",
  // Dark picks the plan in magenta (Figma 59618:6699, dark).
  rowOn: "border-[rgba(173,58,123,0.35)] bg-[rgba(173,58,123,0.2)]",
  radio: "border-white/40",
  radioOn: "border-[#cb0976]",
  dotOn: "bg-[#cb0976]",
  strike: "text-[rgba(200,118,119,0.8)]",
  per: "text-[#848484]",
  strip: "bg-[#0f2a47] text-[#9fd4f8]",
  snapshot: "border-[rgba(173,58,123,0.35)] bg-[rgba(173,58,123,0.2)]",
  snapshotLine: "border-white/10",
  gain: "text-white/90",
  gainIcon: "text-[#4ade80]",
};

// One upgrade on offer (Advanced members → Agency): nothing to pick, so a snapshot of the plan.
const snapshotGains = (accounts: number) => [
  "Unlimited workspaces and teammates",
  `${accounts} social accounts`,
  "Priority support and live training",
];

function PlanSnapshot({
  offer,
  t,
  dark,
  note,
  accounts = PLAN_SPECS.agency.accounts,
  extraMonthly = 0,
  extraRegular = 0,
  children,
}: {
  offer: Offer;
  t: CompareTone;
  dark: boolean;
  note: string;
  /** Paddle Classic members keep their extra accounts. */
  accounts?: number;
  /** What the extra accounts add a month on top of the plan: discounted, and at full price. */
  extraMonthly?: number;
  extraRegular?: number;
  /** The accounts stepper, under what they gain. */
  children?: ReactNode;
}) {
  const plan = Math.ceil(offer.perMonth);
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-[18px] border p-4",
        t.snapshot,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="flex items-center gap-1.5">
            <span className={cn("text-[16px] font-semibold", t.name)}>
              {PLAN_NAMES[offer.plan]}
            </span>
            <DiscountChip offer={offer} dark={dark} />
          </span>
          <span className={cn("text-[12px] tabular-nums", t.muted)}>
            {extraMonthly > 0
              ? `$${plan} plan + $${cents(extraMonthly)} extra accounts`
              : billedLabel(offer)}
          </span>
        </div>
        <span className="flex flex-col items-end">
          <s className={cn("text-[12px] tabular-nums", t.strike)}>
            ${(offer.regular + extraRegular).toLocaleString("en-US")}
          </s>
          <span
            className={cn(
              "flex items-baseline text-[26px] leading-none font-semibold tabular-nums",
              t.name,
            )}
          >
            <AnimatedNumber value={plan + extraMonthly} prefix="$" />
            <span className={cn("text-[12px] font-medium", t.per)}>/mo</span>
          </span>
        </span>
      </div>
      <ul
        className={cn(
          "flex flex-col gap-1.5 border-t pt-3 text-[13px] [@media(max-height:700px)]:hidden",
          t.snapshotLine,
        )}
      >
        {snapshotGains(accounts).map((g) => (
          <li key={g} className={cn("flex items-center gap-2", t.gain)}>
            <Check
              className={cn("size-3.5 shrink-0", t.gainIcon)}
              strokeWidth={3}
            />
            {g}
          </li>
        ))}
      </ul>
      {children}
      <span
        className={cn(
          "w-full rounded-[6px] px-3.5 py-1 text-[11px] font-medium",
          t.strip,
        )}
      >
        {note}
      </span>
    </div>
  );
}

/**
 * On every Agency Unlimited card: how many social accounts they want with Agency. 25 come with the plan; each
 * one above that is an extra account, up to 9,999. Typed, or stepped one at a time.
 */
export function AccountsPicker({
  value,
  onChange,
  offer,
  dark = false,
  bare = false,
}: {
  value: number;
  onChange: (n: number) => void;
  /** The Agency offer showing: its discount covers the extra accounts too (none on monthly). */
  offer?: Offer;
  dark?: boolean;
  /** On its own, not under a list: no rule above it. */
  bare?: boolean;
}) {
  const each = extrasAt(offer, 1);
  const eachLabel = `$${Number.isInteger(each) ? each : each.toFixed(2)}`;
  const min = PLAN_SPECS.agency.accounts;
  const clamp = (n: number) => Math.min(ACCOUNTS_MAX, Math.max(min, n));
  // What's in the box while they type; it settles to a valid number when they leave it.
  const [draft, setDraft] = useState<string | null>(null);
  const set = (n: number) => {
    setDraft(null);
    onChange(clamp(n));
  };
  const commit = () => {
    if (draft !== null) set(Number(draft) || min);
  };
  const extra = value - min;
  const step =
    "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#1f2937] transition hover:bg-black/[0.06] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div
      className={cn(
        "flex flex-col gap-2 pt-3",
        !bare && "border-t",
        dark ? "border-white/10" : "border-[#ead3df]",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="agency-accounts" className="flex min-w-0 flex-col">
          <span
            className={cn(
              "text-[13px] font-semibold",
              dark ? "text-white" : "text-black",
            )}
          >
            Social accounts
          </span>
          <span
            className={cn(
              "text-[12px] tabular-nums",
              dark ? "text-white/60" : "text-[#707070]",
            )}
          >
            {extra > 0
              ? `${min} included + ${extra.toLocaleString("en-US")} extra at ${eachLabel}/mo each`
              : `${min} included. More at ${eachLabel}/mo each${offer ? `, ${offer.discount} off` : ""}`}
          </span>
        </label>
        <div className="flex shrink-0 items-center rounded-full border border-[#dfe3e8] bg-white p-0.5">
          <button
            type="button"
            aria-label="One fewer social account"
            disabled={value <= min}
            onClick={() => set(value - 1)}
            className={step}
          >
            <Minus className="size-4" />
          </button>
          <input
            id="agency-accounts"
            inputMode="numeric"
            autoComplete="off"
            value={draft ?? String(value)}
            onChange={(e) => {
              const typed = e.target.value.replace(/\D/g, "").slice(0, 4);
              setDraft(typed);
              // A number in range counts as they type; anything else waits until they leave.
              const n = Number(typed);
              if (n >= min && n <= ACCOUNTS_MAX) onChange(n);
            }}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "ArrowUp") set(value + 1);
              if (e.key === "ArrowDown") set(value - 1);
            }}
            className="w-14 bg-transparent text-center text-[15px] font-semibold text-black tabular-nums outline-none"
          />
          <button
            type="button"
            aria-label="One more social account"
            disabled={value >= ACCOUNTS_MAX}
            onClick={() => set(value + 1)}
            className={step}
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// What each billing period charges, in whole dollars like the per-month prices.
export const billedLabel = (o: Offer) =>
  o.billed.replace(
    /\$([\d,.]+)/,
    (_, n: string) => `$${Math.ceil(Number(n.replace(/,/g, "")))}`,
  );

function CompareDesign({
  current = "standard",
  billing,
  offers,
  onClose,
  dark = false,
  keep,
  classic,
}: Props & { dark?: boolean }) {
  const s = useStandardOffers(billing, offers, current);
  const [accounts, setAccounts] = useState(PLAN_SPECS.agency.accounts);
  const { user, setPaywallOpen } = useVariants();
  const rows = current === "advanced" ? ADVANCED_TABLE_ROWS : TABLE_ROWS;
  // Cancel scheduled (keeping or upgrading): the old subscription goes, the new one starts now.
  const replaces = Boolean(keep) || user.status === "cancel-scheduled";
  // Agency Unlimited is preselected: it's the better deal. Keeping a plan preselects theirs.
  const [target, setTarget] = useState<Target>(keep ?? "agency");
  const offer = s.offerFor(target);
  // The plan they're on, then what they can move to (Advanced members: Agency only).
  const targets = TARGETS.filter((p) => offers.some((o) => o.plan === p));
  const cols: Col[] = [current, ...targets];
  // Agency Unlimited comes with a social accounts stepper, for Classic members too.
  // The extras count while Agency is the plan picked.
  const picking = targets.includes("agency");
  const extraAccounts =
    picking && target === "agency" ? accounts - PLAN_SPECS.agency.accounts : 0;
  const pitch =
    keep && target === keep
      ? {
          title: [
            "Reactivate your plan.",
            `${offer.discount} off your first ${offer.period === "yearly" ? "year" : "quarter"}.`,
          ] as [string, string],
          body: `Your plan ends on ${PLAN_ENDS}. Reactivate ${PLAN_SHORT[keep]} for less, or move up while it’s on sale.`,
        }
      : pitchFor(current, classic ? "yearly" : billing, offer);
  // Advanced monthly's best case: Agency yearly for about what they pay now.
  const samePrice = current === "advanced" && billing === "monthly" && !classic;
  // Paddle Classic: their own plan's allowances, and Agency with the extra accounts they keep.
  const specFor = (c: Col): PlanSpec =>
    c === current && classic
      ? classic.spec
      : c === "agency" && classic?.extra
        ? {
            ...PLAN_SPECS.agency,
            accounts: PLAN_SPECS.agency.accounts + classic.extra,
          }
        : c === "agency" && picking
          ? { ...PLAN_SPECS.agency, accounts }
          : PLAN_SPECS[c];
  const agencyNote = (o: Offer) =>
    o.plan === "agency" && classic?.extra
      ? `Includes ${classic.extra} extra accounts, so you keep all ${PLAN_SPECS.agency.accounts + classic.extra}`
      : samePrice && o.period === "yearly" && extraAccounts === 0
        ? "About what you pay for Advanced today"
        : "This is our lowest price ever";
  const t = dark ? DARK_COMPARE : LIGHT_COMPARE;
  /** Agency is always tinted (the best value), deeper when picked; Advanced turns white when picked. */
  const colTint = (c: Col) =>
    c === "agency"
      ? c === target
        ? t.colAgencyOn
        : t.colAgency
      : c === target
        ? t.colOn
        : undefined;
  const tinted = (c: Col) => c === "agency" || c === target;
  const SH = "[@media(max-height:920px)]:";

  return (
    <Frame
      labelId="std-compare-title"
      onClose={onClose}
      width="max-w-[1024px]"
      dark={dark}
    >
      {/* Two small sparkles on the dark panel, as in the design */}
      {dark && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden md:block"
        >
          <Twinkle className="absolute top-[64px] right-[52px] size-4" />
          <Twinkle className="absolute bottom-[150px] left-[calc(52%+12px)] size-2.5 opacity-80" />
        </div>
      )}
      <div className="relative grid grid-cols-[minmax(0,1fr)] gap-4 p-3 md:grid-cols-[minmax(0,523fr)_minmax(0,467fr)] md:p-4">
        {/* What they unlock, on its own surface */}
        <section
          aria-label="What you unlock"
          className={cn(
            // Heading at the top, the table in the middle, the AI models at the bottom.
            "order-2 flex flex-col items-center justify-between gap-4 rounded-[24px] border px-4 py-5 md:order-1 md:px-6 [@media(max-height:920px)]:gap-3 [@media(max-height:920px)]:py-4",
            t.surface,
          )}
        >
          <div className="flex w-full flex-col gap-0.5">
            <p
              className={cn(
                "text-[24px] leading-[1.2] font-semibold tracking-[-0.02em]",
                t.heading,
              )}
            >
              What you unlock
            </p>
            <p className={cn("text-[14px] md:text-[16px]", t.muted)}>
              {keep
                ? `Reactivate ${PLAN_SHORT[keep]}, or get even more`
                : `Compared with your ${classic?.name ?? PLAN_SHORT[current]} plan`}
            </p>
          </div>

          <div className="flex w-full flex-col gap-4 [@media(max-height:920px)]:gap-3">
            <table className="w-full table-fixed border-separate border-spacing-0 text-center text-[13px]">
              <thead>
                <tr>
                  <th className="w-[40%]" />
                  {cols.map((c) => (
                    <th
                      key={c}
                      scope="col"
                      className={cn(
                        "rounded-t-[14px] px-1 pt-3 pb-2 align-bottom transition-colors duration-300",
                        colTint(c),
                      )}
                    >
                      {c === current ? (
                        <span
                          className={cn(
                            "flex flex-col items-center gap-1 text-[14px] font-medium",
                            t.standardName,
                          )}
                        >
                          {keep ? (
                            <span className="h-[15px]" />
                          ) : (
                            <span
                              className={cn(
                                "rounded-full px-1.5 text-[10px] leading-[15px]",
                                t.you,
                              )}
                            >
                              Your Plan
                            </span>
                          )}
                          {c === current && classic
                            ? classic.name
                            : PLAN_SHORT[c]}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setTarget(c as Target)}
                          className="flex w-full cursor-pointer flex-col items-center gap-1"
                        >
                          {c === keep ? (
                            <span
                              className={cn(
                                "rounded-full px-1.5 text-[10px] leading-[15px]",
                                t.you,
                              )}
                            >
                              Your Plan
                            </span>
                          ) : c === "agency" ? (
                            <span className="rounded-[6px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-1.5 py-0.5 text-[10px] leading-[15px] font-semibold text-white italic">
                              Best value
                            </span>
                          ) : (
                            <span className="h-[19px]" />
                          )}
                          <span
                            className={cn(
                              "font-semibold",
                              c === "agency" ? t.agencyName : t.name,
                            )}
                          >
                            {c === "agency" ? "Agency" : "Advanced"}
                          </span>
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const Icon = ROW_ICONS[r.label];
                  const last = i === rows.length - 1;
                  return (
                    <tr key={r.label}>
                      <th
                        scope="row"
                        className={cn(
                          "border-t py-2.5 pr-2 text-left text-[14px] font-medium",
                          t.line,
                          t.rowLabel,
                          `${SH}py-[7px]`,
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <Icon
                            className={cn("size-4 shrink-0", t.rowIcon)}
                            strokeWidth={1.75}
                          />
                          {r.label}
                        </span>
                      </th>
                      {cols.map((c) => (
                        <td
                          key={c}
                          className={cn(
                            "border-t px-1 py-2.5 transition-colors duration-300",
                            `${SH}py-[7px]`,
                            t.line,
                            colTint(c),
                            tinted(c) && last && "rounded-b-[14px]",
                          )}
                        >
                          {/* Their own plan reads like Standard does: the faded "what you have" column */}
                          <Cell
                            value={r.value(specFor(c))}
                            col={c === current ? "standard" : c}
                            picked={c === target}
                            dark={dark}
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Every plan and feature: the paywall, on their billing period */}
            <button
              type="button"
              onClick={() => {
                onClose();
                setPaywallOpen(true);
              }}
              className={cn(
                "flex w-full cursor-pointer items-center gap-1 text-[14px] font-medium underline underline-offset-2",
                t.heading,
              )}
            >
              Compare all plans
              <ArrowUpRight className="size-4" />
            </button>
          </div>

          {/* The AI models: the same on every plan */}
          <div className="flex flex-col items-center gap-3">
            <p
              className={cn(
                "text-[12px] font-semibold tracking-[0.04em]",
                t.muted,
              )}
            >
              The Latest AI Models on every Plan
            </p>
            <div className="flex items-center gap-8">
              <img
                src="/assets/modals/gemini-icon.svg"
                alt="Gemini"
                className={cn("size-8", `${SH}size-7`)}
              />
              <img
                src="/assets/modals/bytedance-icon.svg"
                alt="ByteDance Seedance"
                className={cn("size-8", `${SH}size-7`)}
              />
              <img
                src={t.openai}
                alt="OpenAI"
                className={cn("size-8", `${SH}size-7`)}
              />
            </div>
          </div>
        </section>

        {/* The offer */}
        <section className="order-1 flex flex-col justify-between gap-5 px-3 py-4 md:order-2 md:px-6 [@media(max-height:920px)]:gap-3 [@media(max-height:920px)]:py-2">
          <div className="flex flex-col gap-2.5 pr-8">
            <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-[12px] font-semibold text-white italic">
              Cyber Monday offer
            </span>
            <div className="flex flex-col gap-1">
              <h2
                id="std-compare-title"
                className={cn(
                  "text-[22px] leading-[1.2] font-semibold tracking-[-0.03em] md:text-[24px]",
                  t.title,
                )}
              >
                {/* Re-keyed per plan, so the new copy slides in */}
                {/* Always two lines (pitch, then the offer), so switching plans doesn't shift the layout */}
                <span key={target} className="swap-in block">
                  <span className="block">{pitch.title[0]}</span>
                  <span className={cn("block", t.accent)}>
                    {pitch.title[1]}
                  </span>
                </span>
              </h2>
              {/* The light design drops the supporting line; dark keeps it */}
              {dark && (
                <p
                  key={target}
                  className={cn(
                    "swap-in min-h-10 text-[14px] leading-5 [animation-delay:60ms]",
                    t.body,
                  )}
                >
                  {pitch.body}
                </p>
              )}
            </div>
          </div>

          <PeriodToggle
            periods={s.periods}
            period={s.period}
            onChange={s.setPeriod}
            offers={offers}
            dark={dark}
            className="self-center"
          />

          {targets.length === 1 ? (
            <PlanSnapshot
              offer={offer}
              t={t}
              dark={dark}
              note={agencyNote(offer)}
              accounts={specFor("agency").accounts}
              extraMonthly={extrasAt(offer, extraAccounts)}
              extraRegular={extraAccounts * EXTRA_ACCOUNT_MONTHLY}
            >
              {picking && (
                <AccountsPicker
                  value={accounts}
                  onChange={setAccounts}
                  offer={offer}
                  dark={dark}
                />
              )}
            </PlanSnapshot>
          ) : (
            <div
              role="radiogroup"
              aria-label="Plan"
              className="flex flex-col gap-2"
            >
              {targets.map((p) => {
                const o = s.offerFor(p);
                const on = p === target;
                const agency = p === "agency";
                return (
                  <div
                    key={p}
                    className={cn(
                      "flex flex-col rounded-[16px] border transition",
                      on ? t.rowOn : t.row,
                    )}
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTarget(p)}
                      className="flex w-full cursor-pointer flex-col gap-1.5 rounded-[16px] px-3.5 py-2.5 text-left"
                    >
                      <span className="flex w-full items-center gap-3">
                        <span
                          aria-hidden
                          className={cn(
                            "flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px]",
                            on ? t.radioOn : t.radio,
                          )}
                        >
                          {on && (
                            <span
                              className={cn("size-2 rounded-full", t.dotOn)}
                            />
                          )}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                "text-[14px] font-semibold whitespace-nowrap",
                                t.name,
                              )}
                            >
                              {PLAN_NAMES[p]}
                            </span>
                            <DiscountChip offer={o} dark={dark} />
                          </span>
                          <span className={cn("truncate text-[12px]", t.muted)}>
                            {billedLabel(o)}
                          </span>
                        </span>
                        <span className="flex flex-col items-end">
                          <s
                            className={cn("text-[12px] tabular-nums", t.strike)}
                          >
                            $
                            {(
                              o.regular +
                              (agency
                                ? extraAccounts * EXTRA_ACCOUNT_MONTHLY
                                : 0)
                            ).toLocaleString("en-US")}
                          </s>
                          <span
                            className={cn(
                              "flex items-baseline text-[18px] leading-none font-semibold tabular-nums",
                              t.name,
                            )}
                          >
                            <AnimatedNumber
                              value={
                                Math.ceil(o.perMonth) +
                                (agency ? extrasAt(o, extraAccounts) : 0)
                              }
                              prefix="$"
                            />
                            <span
                              className={cn("text-[12px] font-medium", t.per)}
                            >
                              /mo
                            </span>
                          </span>
                        </span>
                      </span>
                      {/* Agency: the campaign's best offer, called out inside the row */}
                      {agency && (
                        <span
                          className={cn(
                            "w-full rounded-[6px] px-3.5 py-1 text-[11px] font-medium",
                            t.strip,
                          )}
                        >
                          {agencyNote(o)}
                        </span>
                      )}
                    </button>
                    {/* Agency, picked: its social accounts are part of the plan, so the stepper
                      sits inside its card */}
                    {agency && on && picking && (
                      <div className="px-3.5 pb-3">
                        <AccountsPicker
                          value={accounts}
                          onChange={setAccounts}
                          offer={o}
                          dark={dark}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* "save $X" under the button in the green shimmer, as on the pricing cards */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => checkout(offer, onClose, extraAccounts)}
              className={cn(
                "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition",
                PINK_BUTTON,
              )}
            >
              {keep === target
                ? "Reactivate my current plan"
                : `Upgrade to ${PLAN_NAMES[target]}`}
              <ArrowRight className="size-4" />
            </button>
            <p
              key={offer.id}
              className="text-shimmer text-[13px] font-semibold"
              // The pricing cards' dark green is too dim on black: brighter on the dark tone.
              style={
                dark
                  ? ({
                      "--shimmer-base": "#4ade80",
                      "--shimmer-highlight": "#d9ffe8",
                    } as CSSProperties)
                  : undefined
              }
            >
              save {saveWith(offer, extraAccounts)}
            </p>
            {/* Cancel scheduled: the old subscription goes, the new one starts now */}
            {replaces && (
              <p className={cn("text-center text-[12px]", t.muted)}>
                {NEW_SUBSCRIPTION_LINE}
              </p>
            )}
          </div>
          <SocialProof dark={dark} />
          <OfferTimer dark={dark} roomy />
        </section>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* C. Focus: one plan at a time, price bar and the three big wins     */
/* ------------------------------------------------------------------ */

function FocusDesign({ billing, offers, featured, onClose }: Props) {
  const s = useStandardOffers(billing, offers);
  const [target, setTarget] = useState<Target>(featured);
  // Agency Unlimited: priced with the accounts they pick.
  const [accounts, setAccounts] = useState(AGENCY_ACCOUNTS);
  const base = s.offerFor(target);
  const extra = target === "agency" ? accounts - AGENCY_ACCOUNTS : 0;
  const offer = withAccounts(base, extra);
  // Price bar: today, Black Friday and regular, each as a share of the regular price.
  const pct = (n: number) => `${Math.min(100, (n / offer.regular) * 100)}%`;

  return (
    <Frame labelId="std-focus-title" onClose={onClose} width="max-w-[640px]">
      <div className="flex flex-col gap-5 px-5 pt-5 pb-5 md:px-8 md:pt-7 md:pb-6 [@media(max-height:920px)]:gap-3 [@media(max-height:920px)]:md:pt-5 [@media(max-height:920px)]:md:pb-4">
        <header className="flex flex-col gap-3 pr-8">
          <Pill billing={billing} />
          <h2
            id="std-focus-title"
            className="text-[24px] leading-[1.15] font-semibold tracking-[-0.03em] text-black md:text-[30px]"
          >
            Your Cyber Monday upgrade
          </h2>
        </header>

        {/* Plan switch */}
        <div className="flex flex-col gap-3">
          <div
            role="radiogroup"
            aria-label="Plan"
            className="grid w-full grid-cols-2 rounded-[14px] bg-[#f3f4f6] p-1"
          >
            {TARGETS.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={t === target}
                onClick={() => setTarget(t)}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 py-2 text-[14px] font-semibold whitespace-nowrap transition",
                  t === target
                    ? "bg-white text-black shadow-[0_2px_6px_rgba(16,24,40,0.1)]"
                    : "text-[#5b6473] hover:text-black",
                )}
              >
                {PLAN_NAMES[t]}
                <span className="text-[12px] font-semibold text-[#b80068]">
                  -{s.offerFor(t).discount}
                </span>
              </button>
            ))}
          </div>
          <PeriodToggle
            periods={s.periods}
            period={s.period}
            onChange={s.setPeriod}
            offers={offers}
            className="self-center"
          />
        </div>

        {/* Price */}
        <div className="flex flex-col gap-4 rounded-[20px] bg-[linear-gradient(135deg,#fdf1f7_0%,#f2f6fd_100%)] p-5 [@media(max-height:920px)]:gap-3 [@media(max-height:920px)]:p-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <p className="flex items-baseline gap-2">
              <AnimatedNumber
                value={extra > 0 ? offer.perMonth : Math.ceil(offer.perMonth)}
                prefix="$"
                className="text-[44px] leading-none font-bold tracking-[-0.03em] text-black"
              />
              <span className="text-[15px] font-medium text-[#848484]">
                /month
              </span>
            </p>
            <p className="text-[13px] text-[#707070]">{offer.billed}</p>
          </div>
          <div className="flex flex-col gap-2 text-[12px]">
            <PriceBar
              label="You pay today"
              value={fmtPrice(s.current)}
              width={pct(s.current)}
              className="bg-[#c9ced6]"
            />
            <PriceBar
              label="Cyber Monday"
              value={`$${cents(extra > 0 ? offer.perMonth : Math.ceil(offer.perMonth))}`}
              width={pct(offer.perMonth)}
              className="bg-gradient-to-r from-[#950054] to-[#ee0086]"
              strong
            />
            <PriceBar
              label="Regular price"
              value={`$${offer.regular}`}
              width="100%"
              className="bg-[repeating-linear-gradient(45deg,#e4e6ea_0_6px,#eef0f3_6px_12px)]"
              strike
            />
          </div>
        </div>

        {/* Wins */}
        <ul className="grid grid-cols-3 gap-2.5">
          {HIGHLIGHTS[target].map((h) => (
            <li
              key={h.label}
              className="flex flex-col gap-1 rounded-[16px] border border-[#e6e8ee] p-3 [@media(max-height:920px)]:gap-0.5 [@media(max-height:920px)]:py-2"
            >
              <span className="text-[22px] leading-none font-bold tracking-[-0.02em] text-black">
                {h.big}
              </span>
              <span className="text-[12px] leading-4 text-[#344054]">
                {h.label}
              </span>
              <span className="mt-auto w-fit rounded-full bg-[#e7f4ec] px-1.5 py-0.5 text-[11px] font-semibold text-[#2e7d4f]">
                {h.from}
              </span>
            </li>
          ))}
        </ul>

        {target === "agency" && (
          <AccountsPicker
            value={accounts}
            onChange={setAccounts}
            offer={base}
          />
        )}

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => checkout(offer, onClose, extra)}
            className={cn(
              "flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full text-[16px] font-medium transition",
              PINK_BUTTON,
            )}
          >
            <img
              src="/assets/pricing/gift-white.svg"
              alt=""
              aria-hidden
              className="size-5"
            />
            Upgrade to {PLAN_NAMES[target]} · save {offer.save}
          </button>
        </div>
        <OfferTimer />
      </div>
    </Frame>
  );
}

function PriceBar({
  label,
  value,
  width,
  className,
  strong,
  strike,
}: {
  label: string;
  value: string;
  width: string;
  className: string;
  strong?: boolean;
  strike?: boolean;
}) {
  return (
    <div className="grid grid-cols-[96px_1fr_56px] items-center gap-3">
      <span
        className={cn(strong ? "font-semibold text-black" : "text-[#707070]")}
      >
        {label}
      </span>
      <span className="h-2.5 overflow-hidden rounded-full bg-white">
        <span
          className={cn(
            "block h-full rounded-full transition-[width] duration-500",
            className,
          )}
          style={{ width }}
        />
      </span>
      <span
        className={cn(
          "text-right tabular-nums",
          strong ? "font-semibold text-black" : "text-[#707070]",
          strike && "line-through",
        )}
      >
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Agency members: one offer (Agency yearly), sold on the discount     */
/* ------------------------------------------------------------------ */

// The AI models shown at the foot of the Agency modal. TODO: the design has seven (it also shows
// four more model logos); only these three are in the project's assets.
const AGENCY_MODELS = [
  { src: "/assets/modals/gemini-icon.svg", name: "Gemini" },
  { src: "/assets/modals/bytedance-icon.svg", name: "ByteDance Seedance" },
  { src: "/assets/modals/openai-black.svg", name: "OpenAI" },
];

// Agency monthly and quarterly members get the same pitch: the plan they have, at half price.
const AGENCY_PITCH: { title: [string, string]; note: string; cta: string } = {
  title: ["Keep everything you have.", "Pay half, your first year."],
  note: "The lowest price ever",
  cta: "Keep Agency at half price",
};

/**
 * Agency monthly and quarterly members get Agency yearly only, so there's no plan to compare:
 * the left panel sells the discount (everything they keep, the same for both), with
 * a year on their billing today next to the Black Friday year. Light, like the Compare design.
 */
export function AgencyUpgradeModal({
  offer,
  onClose,
}: {
  billing: "monthly" | "quarterly";
  offer: Offer;
  onClose: () => void;
}) {
  const t = LIGHT_COMPARE;
  const pitch = AGENCY_PITCH;
  const [accounts, setAccounts] = useState(PLAN_SPECS.agency.accounts);
  const extraAccounts = accounts - PLAN_SPECS.agency.accounts;

  return (
    <Frame
      labelId="agency-upgrade-title"
      onClose={onClose}
      width="max-w-[1024px]"
    >
      <div className="relative grid grid-cols-[minmax(0,1fr)] gap-4 p-3 md:grid-cols-[minmax(0,523fr)_minmax(0,467fr)] md:p-4">
        <section
          aria-label="What you keep"
          className={cn(
            "order-2 flex flex-col justify-between gap-5 rounded-[24px] border px-4 py-5 md:order-1 md:px-6 [@media(max-height:920px)]:gap-3 [@media(max-height:920px)]:py-4",
            t.surface,
          )}
        >
          <>
            <div className="flex flex-col gap-0.5">
              <p
                className={cn(
                  "text-[24px] leading-[1.2] font-semibold tracking-[-0.02em]",
                  t.heading,
                )}
              >
                Everything you keep
              </p>
              <p className={cn("text-[14px] md:text-[16px]", t.muted)}>
                Your Agency Unlimited plan, nothing moves
              </p>
            </div>
            <ul className="flex flex-col">
              {COMPARE_ROWS.filter(
                (r) => r.label !== "Competitor analytics",
              ).map((r) => {
                const Icon = ROW_ICONS[r.label];
                return (
                  <li
                    key={r.label}
                    className={cn(
                      "flex items-center justify-between gap-3 border-t py-2.5 text-[14px] [@media(max-height:920px)]:py-[7px]",
                      t.line,
                    )}
                  >
                    <span
                      className={cn(
                        "flex items-center gap-2 font-medium",
                        t.rowLabel,
                      )}
                    >
                      <Icon
                        className={cn("size-4 shrink-0", t.rowIcon)}
                        strokeWidth={1.75}
                      />
                      {r.label}
                    </span>
                    <span className="flex justify-end [&_svg]:mx-0">
                      <Cell
                        value={r.value(PLAN_SPECS.agency)}
                        col="agency"
                        picked
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          </>

          {/* The AI models every plan creates with, as in the design */}
          <div className="flex flex-col items-center gap-3 pt-2">
            <p
              className={cn(
                "text-[12px] font-semibold tracking-[0.02em]",
                t.muted,
              )}
            >
              Create with the Top AI Models Globally
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              {AGENCY_MODELS.map((m) => (
                <img key={m.name} src={m.src} alt={m.name} className="size-8" />
              ))}
            </div>
          </div>
        </section>

        <section className="order-1 flex flex-col justify-between gap-5 px-3 py-4 md:order-2 md:px-6 [@media(max-height:920px)]:gap-3 [@media(max-height:920px)]:py-2">
          <div className="flex flex-col gap-2.5 pr-8">
            <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-[12px] font-semibold text-white italic">
              Cyber Monday offer
            </span>
            <h2
              id="agency-upgrade-title"
              className={cn(
                "text-[22px] leading-[1.2] font-semibold tracking-[-0.03em] md:text-[24px]",
                t.title,
              )}
            >
              <span className="block">{pitch.title[0]}</span>
              <span className={cn("block", t.accent)}>{pitch.title[1]}</span>
            </h2>
          </div>

          <PlanSnapshotCard
            offer={offer}
            note={pitch.note}
            extraMonthly={extrasAt(offer, extraAccounts)}
            extraRegular={extraAccounts * EXTRA_ACCOUNT_MONTHLY}
          >
            <AccountsPicker
              value={accounts}
              onChange={setAccounts}
              offer={offer}
            />
          </PlanSnapshotCard>

          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => checkout(offer, onClose, extraAccounts)}
              className={cn(
                "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition",
                PINK_BUTTON,
              )}
            >
              {pitch.cta}
              <ArrowRight className="size-4" />
            </button>
            <p className="text-shimmer text-[13px] font-semibold">
              save {saveWith(offer, extraAccounts)} this year
            </p>
          </div>
          <OfferTimer roomy />
        </section>
      </div>
    </Frame>
  );
}

/** The one plan on offer, light: price, discount and what it's billed. */
function PlanSnapshotCard({
  offer,
  note,
  extraMonthly = 0,
  extraRegular = 0,
  children,
}: {
  offer: Offer;
  note: string;
  /** What the extra accounts add a month: discounted, and at full price. */
  extraMonthly?: number;
  extraRegular?: number;
  /** The accounts stepper. */
  children?: ReactNode;
}) {
  const t = LIGHT_COMPARE;
  return (
    <div className="flex flex-col gap-3 rounded-[18px] border border-[#cddcf1] bg-[#f4f8fd] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="flex items-center gap-1.5">
            <span className={cn("text-[16px] font-semibold", t.name)}>
              {PLAN_NAMES[offer.plan]}
            </span>
            <DiscountChip offer={offer} />
          </span>
          <span className={cn("text-[12px]", t.muted)}>
            Yearly · {billedLabel(offer)}
          </span>
        </div>
        <span className="flex flex-col items-end">
          <s className={cn("text-[13px] tabular-nums", t.strike)}>
            ${(offer.regular + extraRegular).toLocaleString("en-US")}
          </s>
          <span
            className={cn(
              "flex items-baseline text-[32px] leading-none font-semibold tracking-[-0.02em] tabular-nums",
              t.name,
            )}
          >
            ${cents(Math.ceil(offer.perMonth) + extraMonthly)}
            <span
              className={cn("text-[13px] font-medium tracking-normal", t.per)}
            >
              /mo
            </span>
          </span>
        </span>
      </div>
      {children}
      <span
        className={cn(
          "w-full rounded-[6px] bg-[#d5e9dc] px-3.5 py-1 text-[11px] font-medium text-[#2c6a45]",
        )}
      >
        {note}
      </span>
    </div>
  );
}

function SocialProof({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={cn(
        // Short laptop screens: it steps aside so the modal still fits.
        "flex w-fit items-center gap-2 self-center rounded-full py-1 pr-3 pl-1 [@media(max-height:760px)]:hidden",
        dark ? "bg-white/10" : "bg-[#f2f2f2]",
      )}
    >
      <span className="flex">
        {["angela", "thomas", "lawrence"].map((n) => (
          <img
            key={n}
            src={`/assets/footer/avatar-${n}.png`}
            alt=""
            aria-hidden
            className={cn(
              "-mr-2 size-7 rounded-full object-cover ring-2 last:mr-0",
              dark ? "ring-[#1b1b1b]" : "ring-[#f2f2f2]",
            )}
          />
        ))}
      </span>
      {/* TODO: placeholder count, replace with the real number of upgrades. */}
      <span
        className={cn(
          "text-[13px] font-medium",
          dark ? "text-white/85" : "text-[#1f2937]",
        )}
      >
        3,632 people have made the switch
      </span>
    </span>
  );
}
