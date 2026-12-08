"use client";
import { useState } from "react";
import {
  ArrowRight,
  AtSign,
  ChartColumn,
  Check,
  CircleCheck,
  Inbox,
  Layers,
  Link2,
  Lock,
  LockOpen,
  Sparkles,
  Users,
  type LucideIcon,
  X,
} from "lucide-react";

import { openCheckout } from "@/lib/checkout";
import { cents, cn } from "@/lib/utils";
import { useChoice, type Billing, type PaidPlan } from "@/lib/variants";
import { AnimatedNumber } from "@/components/ui/animated-number";
import {
  CURRENT_PER_MONTH,
  GATES,
  OFFERS,
  PLAN_NAMES,
  PLAN_SHORT,
  PLAN_SPECS,
  fmtPrice,
  limitTarget,
  type GateId,
  type Offer,
  type PlanSpec,
} from "./segments";
import {
  AGENCY_ACCOUNTS,
  AccountsPicker,
  DesignBar,
  DiscountChip,
  EXTRA_ACCOUNT_MONTHLY,
  Frame,
  LIGHT_COMPARE,
  PINK_BUTTON,
  Unlimited,
  agencyAddOn,
  billedLabel,
  extrasAt,
  withAccounts,
} from "./StandardUpgrade";

// A locked feature (Inbox, Approvals, Workspace…): unlock it on the smallest plan that has it,
// with one button and no countdown (this one is about converting, not urgency). The toggle covers their billing period and the longer ones (monthly members
// see all three, quarterly two, yearly none). Two designs, picked from settings or the bar.
// Trials get it too (`trial`): the plan they're trying next to the one that unlocks the feature,
// every billing period, opening on yearly. A trial that hits a usage limit gets the same modal
// about that limit (`limit`), since add-on packs only come with a plan.

export const GATE_DESIGNS = [
  { id: "spotlight", label: "Spotlight" },
  { id: "split", label: "Split" },
] as const;

export type Target = "advanced" | "agency";
const PERIODS: Billing[] = ["monthly", "quarterly", "yearly"];
const PERIOD_LABEL: Record<Billing, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
};

const GATE_ICONS: Record<GateId, LucideIcon> = {
  inbox: Inbox,
  approvals: CircleCheck,
  competitor: ChartColumn,
  workspaces: Layers,
  users: Users,
  easyConnect: Link2,
};

/** What the gated feature reads as on a plan (a yes/no, or a count for workspaces and seats). */
const GATE_VALUE: Record<GateId, (s: PlanSpec) => string | boolean> = {
  inbox: (s) => s.inbox,
  approvals: (s) => s.approvals,
  competitor: (s) => s.competitor,
  workspaces: (s) => s.workspaces,
  users: (s) => s.users,
  easyConnect: (s) => s.easyConnect,
};

export type Row = {
  key: string;
  label: string;
  icon: LucideIcon;
  value: (s: PlanSpec) => string | boolean;
};
export const CONTEXT_ROWS: Row[] = [
  {
    key: "accounts",
    label: "Social accounts",
    icon: AtSign,
    value: (s) => String(s.accounts),
  },
  {
    key: "workspaces",
    label: "Workspaces",
    icon: Layers,
    value: (s) => s.workspaces,
  },
  { key: "users", label: "Team members", icon: Users, value: (s) => s.users },
  {
    key: "credits",
    label: "AI credits / month",
    icon: Sparkles,
    value: (s) => s.credits,
  },
];

/** The gated feature first, then three plan basics for context. */
function rowsFor(gate: GateId): Row[] {
  const g = GATES[gate];
  const feature: Row = {
    key: gate,
    label: g.title,
    icon: GATE_ICONS[gate],
    value: GATE_VALUE[gate],
  };
  return [feature, ...CONTEXT_ROWS.filter((r) => r.key !== gate)].slice(0, 4);
}

/** "Unlock social inbox on Advanced": "More workspaces" reads in lower case mid-sentence. */
const featureName = (gate: GateId) =>
  GATES[gate].title.startsWith("More")
    ? GATES[gate].title.toLowerCase()
    : GATES[gate].title;

export type Price = {
  perMonth: number;
  regular: number;
  billed: string;
  offer?: Offer;
  /** Carries extras priced to the cent: shown as it is, not rounded up. */
  exact?: boolean;
};

/** Monthly is the catalogue price; quarterly and yearly carry the Black Friday discount. */
export function priceFor(target: Target, period: Billing): Price {
  if (period === "monthly") {
    const n = CURRENT_PER_MONTH[`${target}-monthly`];
    return { perMonth: n, regular: n, billed: `$${n} billed monthly` };
  }
  const offer = OFFERS[`${target}-${period}`];
  return {
    perMonth: offer.perMonth,
    regular: offer.regular,
    billed: billedLabel(offer),
    offer,
  };
}

export type LimitKind = "accounts" | "credits";

type Props = {
  current: "standard" | "advanced";
  billing: Billing;
  /** On a trial of `current`: nothing paid today, every billing period, yearly first. */
  trial?: boolean;
  /** What the button opens in place of checkout (trials: their upgrade modal, to pick a plan). */
  onUpgrade?: () => void;
  onClose: () => void;
} & (
  | { gate: GateId; limit?: undefined }
  /** A usage limit they've hit, in place of a locked feature. */
  | { limit: LimitKind; gate?: undefined }
);

const LIMIT_SUBJECT: Record<
  LimitKind,
  {
    title: string;
    noun: string;
    icon: LucideIcon;
    description: (cur: PlanSpec, next: PlanSpec, name: string) => string;
  }
> = {
  accounts: {
    title: "Social accounts",
    noun: "social accounts",
    icon: AtSign,
    description: (c, n, name) =>
      `You’ve connected all ${c.accounts} social accounts on this plan. ${name} takes ${n.accounts}.`,
  },
  credits: {
    title: "AI credits",
    noun: "AI credits",
    icon: Sparkles,
    description: (c, n, name) =>
      `You’ve used this month’s ${c.credits} AI credits. ${name} gives you ${n.credits} a month.`,
  },
};

/** What the modal is about: a locked feature, or a limit they've hit. */
function subjectOf(props: Props) {
  const { current } = props;
  if (props.limit) {
    const l = LIMIT_SUBJECT[props.limit];
    const target = limitTarget(current) as Target;
    const first = CONTEXT_ROWS.find((r) => r.key === props.limit)!;
    return {
      Icon: l.icon,
      title: l.title,
      target,
      heading: `You’ve hit your ${l.noun} limit`,
      unlock: `Get more ${l.noun}.`,
      pill: `You’ve reached your ${l.noun} limit`,
      included: `More on ${PLAN_SHORT[target]}`,
      description: l.description(
        PLAN_SPECS[current],
        PLAN_SPECS[target],
        PLAN_SHORT[target],
      ),
      rows: [first, ...CONTEXT_ROWS.filter((r) => r !== first)],
    };
  }
  const { gate } = props;
  const target = GATES[gate].needs(current) as Target;
  return {
    Icon: GATE_ICONS[gate],
    title: GATES[gate].title,
    target,
    heading: `Unlock ${featureName(gate)} on ${PLAN_SHORT[target]}`,
    unlock: `Unlock ${featureName(gate)}.`,
    pill: `${GATES[gate].title} is a ${PLAN_SHORT[target]} feature`,
    included: `Included from ${PLAN_SHORT[target]}${target === "advanced" ? " and Agency Unlimited" : ""}`,
    description: GATES[gate].description,
    rows: rowsFor(gate),
  };
}

function useGateOffer(props: Props) {
  const subject = subjectOf(props);
  return {
    ...useUpgradeOffer(
      props.current,
      props.billing,
      subject.target,
      props.trial,
    ),
    ...subject,
  };
}

/** The upgrade's billing toggle and price, shared by the gate and limit modals. */
export function useUpgradeOffer(
  current: PaidPlan,
  billing: Billing,
  target: Target,
  trial = false,
) {
  // Their billing period and the longer ones; it opens on their own (the smallest change).
  // Trials pay nothing yet: it opens on yearly (the best price), with nothing to compare against.
  const periods = PERIODS.slice(PERIODS.indexOf(billing));
  const [period, setPeriod] = useState<Billing>(trial ? "yearly" : billing);
  // Agency Unlimited: priced with the social accounts they pick (25 come with it).
  const [accounts, setAccounts] = useState(AGENCY_ACCOUNTS);
  const extra = target === "agency" ? accounts - AGENCY_ACCOUNTS : 0;
  const base = priceFor(target, period);
  const price: Price =
    extra > 0
      ? {
          perMonth: Math.ceil(base.perMonth) + extrasAt(base.offer, extra),
          exact: true,
          regular: base.regular + extra * EXTRA_ACCOUNT_MONTHLY,
          billed: `$${Math.ceil(base.perMonth)} plan + $${cents(extrasAt(base.offer, extra))} extra accounts`,
          offer: base.offer && withAccounts(base.offer, extra),
        }
      : base;
  const more = trial
    ? 0
    : Math.ceil(price.perMonth) -
      Math.ceil(CURRENT_PER_MONTH[`${current}-${billing}`]);
  return {
    target,
    periods,
    period,
    setPeriod,
    price,
    more,
    accounts,
    setAccounts,
    extra,
    /** The offer before the extra accounts, for the stepper's per-account price. */
    baseOffer: base.offer,
  };
}

function checkout(
  target: Target,
  period: Billing,
  onClose: () => void,
  extraAccounts = 0,
) {
  onClose();
  openCheckout({ plan: target, period, addOn: agencyAddOn(extraAccounts) });
}

/* ------------------------------------------------------------------ */
/* Entry                                                               */
/* ------------------------------------------------------------------ */

export function GateUpgradeModal(props: Props) {
  const design = useChoice("gateModal");
  return (
    <>
      {design === "split" ? (
        <SplitDesign {...props} />
      ) : (
        <SpotlightDesign {...props} />
      )}
      <DesignBar choice="gateModal" designs={GATE_DESIGNS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

export function BillingToggle({
  periods,
  period,
  onChange,
  target,
  className,
}: {
  periods: Billing[];
  period: Billing;
  onChange: (p: Billing) => void;
  target: Target;
  className?: string;
}) {
  if (periods.length < 2) return null;
  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      className={cn(
        "flex w-fit rounded-full border border-[#dfe3e8] bg-[#f3f4f6] p-0.5",
        className,
      )}
    >
      {periods.map((p) => {
        const off = priceFor(target, p).offer?.discount;
        return (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={p === period}
            onClick={() => onChange(p)}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors",
              p === period
                ? "bg-white text-[#1d6fdf] shadow-[0px_2px_4px_rgba(16,24,40,0.08)]"
                : "text-[#5b6473] hover:bg-white/60",
            )}
          >
            {PERIOD_LABEL[p]}
            {off && (
              <span
                className={cn(
                  "rounded-[8px] px-1.5 py-0.5 text-[11px] font-semibold text-white italic",
                  p === "yearly"
                    ? "bg-gradient-to-r from-[#950054] to-[#ee0086]"
                    : "bg-gradient-to-r from-[#0099ff] to-[#086eb1]",
                )}
              >
                -{off}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** One value: a green tick, a red ✕, an infinity sign, or the number (green on the plan that unlocks it). */
export function Value({
  value,
  on,
}: {
  value: string | boolean;
  on: boolean;
  green?: boolean;
}) {
  if (value === true)
    return (
      <Check
        className="size-4 text-[#347452]"
        strokeWidth={2.5}
        aria-label="Included"
      />
    );
  if (value === false)
    return (
      <X
        className="size-4 text-[#d92d20]"
        strokeWidth={2.25}
        aria-label="Not included"
      />
    );
  const cls = cn(
    "tabular-nums",
    on ? "font-semibold text-[#347452]" : "text-[#5b5959]",
  );
  if (value === "Unlimited")
    return (
      <span className={cn("inline-flex", cls)}>
        <Unlimited className="size-4" />
      </span>
    );
  return <span className={cls}>{value}</span>;
}

/** Price, crossed-out catalogue price and what it bills, animated as the period changes. */
function PriceLine({
  price,
  size = "md",
}: {
  price: Price;
  size?: "md" | "lg";
}) {
  return (
    <span className="flex items-baseline gap-1.5">
      {price.offer && (
        <s className="text-[13px] text-[rgba(183,10,13,0.5)] tabular-nums">
          ${price.regular}
        </s>
      )}
      <AnimatedNumber
        value={price.exact ? price.perMonth : Math.ceil(price.perMonth)}
        prefix="$"
        className={cn(
          "leading-none font-semibold tracking-[-0.02em] text-black",
          size === "lg" ? "text-[34px]" : "text-[26px]",
        )}
      />
      <span className="text-[13px] font-medium text-[#848484]">/mo</span>
    </span>
  );
}

function Cta({
  target,
  period,
  price,
  onClose,
  onUpgrade,
  label,
  className,
  extra = 0,
}: {
  /** Extra social accounts picked on Agency Unlimited. */
  extra?: number;
  target: Target;
  period: Billing;
  price: Price;
  onClose: () => void;
  onUpgrade?: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-1.5", className)}>
      <button
        type="button"
        onClick={() => {
          if (!onUpgrade) return checkout(target, period, onClose, extra);
          onClose();
          onUpgrade();
        }}
        className={cn(
          "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition",
          PINK_BUTTON,
        )}
      >
        {label ?? `Upgrade to ${PLAN_NAMES[target]}`}
        <ArrowRight className="size-4" />
      </button>
      {/* Always takes its line, so switching to monthly (no saving) doesn't shift the modal */}
      <p
        key={price.offer?.id ?? "none"}
        aria-hidden={!price.offer}
        className={cn(
          "h-5 text-[13px] font-semibold",
          price.offer ? "text-shimmer" : "invisible",
        )}
      >
        save {price.offer?.save}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* A. Spotlight: the feature on top, a small two-plan table, one button */
/* ------------------------------------------------------------------ */

function SpotlightDesign(props: Props) {
  const { current, trial, onClose } = props;
  const s = useGateOffer(props);
  const Icon = s.Icon;
  const cell = "border-t py-2.5 [@media(max-height:820px)]:py-2";

  // Figma 59697:10910.
  return (
    <Frame
      labelId="gate-title"
      onClose={onClose}
      width="max-w-[520px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="flex flex-col items-center gap-5 px-5 pt-6 pb-5 md:px-7 md:pt-7 md:pb-6 [@media(max-height:820px)]:gap-4">
        <header className="flex w-full flex-col gap-3 pr-8">
          {/* The feature, locked */}
          <span className="relative flex size-12 items-center justify-center rounded-2xl bg-[#f2f2f2] text-[#0d0f15]">
            <Icon className="size-6" strokeWidth={1.75} />
            <span className="absolute top-8 left-8 flex size-5 items-center justify-center rounded-full bg-[#0d0f15] text-white shadow-[0_0_0_2px_white]">
              <Lock className="size-2.5" strokeWidth={2.5} />
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <h2
              id="gate-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              {s.heading}
            </h2>
            <p className="text-[14px] leading-5 tracking-[-0.01em] text-[#5b6473]">
              {s.description}
            </p>
          </div>
        </header>

        {/* Your plan next to the one that unlocks it */}
        <table className="w-full table-fixed border-separate border-spacing-0 text-[14px] tracking-[-0.01em]">
          <thead>
            <tr>
              <th className="w-[46%]" />
              <th
                scope="col"
                className="py-2 text-center text-[13px] font-medium text-[#5b5959]"
              >
                {PLAN_SHORT[current]}
                {trial ? " trial" : ""}
                <span className="sr-only"> (your plan)</span>
              </th>
              <th
                scope="col"
                className="h-[54px] rounded-t-[14px] bg-[#fdeaf4] py-2 text-center text-[13px] font-semibold text-[#98085a]"
              >
                {PLAN_SHORT[s.target]}
              </th>
            </tr>
          </thead>
          <tbody>
            {s.rows.map((r, i) => {
              const last = i === s.rows.length - 1;
              const feature = i === 0;
              return (
                <tr key={r.key}>
                  <th
                    scope="row"
                    className={cn(
                      cell,
                      "border-black/[0.06] pr-2 text-left",
                      feature
                        ? "font-semibold text-black"
                        : "font-medium text-[#1f2937]",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <r.icon
                        className="size-4 shrink-0 text-[#cb0976]"
                        strokeWidth={1.75}
                      />
                      {r.label}
                    </span>
                  </th>
                  <td className={cn(cell, "border-black/[0.06] text-center")}>
                    <span className="inline-flex justify-center">
                      <Value value={r.value(PLAN_SPECS[current])} on={false} />
                    </span>
                  </td>
                  <td
                    className={cn(
                      cell,
                      "border-[#f3d3e5] bg-[#fdeaf4] text-center",
                      last && "rounded-b-[14px]",
                    )}
                  >
                    <span className="inline-flex justify-center">
                      <Value value={r.value(PLAN_SPECS[s.target])} on green />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <BillingToggle
          periods={s.periods}
          period={s.period}
          onChange={s.setPeriod}
          target={s.target}
        />

        {/* The price */}
        <div className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-[#ececf0] bg-[#fafafa] px-4 py-3">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5">
              <span className="text-[15px] font-semibold text-black">
                {PLAN_NAMES[s.target]}
              </span>
              {s.price.offer && <DiscountChip offer={s.price.offer} />}
            </span>
            <span className="truncate text-[12px] text-[#707070]">
              {s.price.billed}
            </span>
          </span>
          <PriceLine price={s.price} />
        </div>

        {s.target === "agency" && (
          <div className="w-full rounded-[16px] border border-[#ececf0] bg-[#fafafa] px-4 pb-3">
            <AccountsPicker
              value={s.accounts}
              onChange={s.setAccounts}
              offer={s.baseOffer}
              bare
            />
          </div>
        )}

        <Cta
          target={s.target}
          period={s.period}
          price={s.price}
          onClose={onClose}
          onUpgrade={props.onUpgrade}
          extra={s.extra}
          className="w-full"
        />
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* B. Split: the feature and plans side by side on the left, the offer */
/* on the right                                                        */
/* ------------------------------------------------------------------ */

function SplitDesign(props: Props) {
  const { current, trial, onClose } = props;
  const s = useGateOffer(props);
  const Icon = s.Icon;
  const t = LIGHT_COMPARE;

  return (
    <Frame labelId="gate-title" onClose={onClose} width="max-w-[880px]">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:p-4">
        {/* The feature, then your plan beside the one that unlocks it */}
        <section
          aria-label="Plans"
          className={cn(
            "order-2 flex flex-col justify-center gap-4 rounded-[24px] border px-4 py-5 md:order-1 md:px-5",
            t.surface,
          )}
        >
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#950054] to-[#ee0086] text-white shadow-[0_6px_16px_rgba(203,9,118,0.3)]">
              <Icon className="size-5" strokeWidth={2} />
            </span>
            <span className="flex flex-col">
              <span className="text-[16px] font-semibold text-black">
                {s.title}
              </span>
              <span className="text-[12px] text-[#707070]">{s.included}</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <PlanColumn
              name={PLAN_SHORT[current]}
              tag={trial ? "Your trial" : "Your plan"}
              spec={PLAN_SPECS[current]}
              rows={s.rows}
            />
            <PlanColumn
              name={PLAN_SHORT[s.target]}
              tag="Unlocks it"
              spec={PLAN_SPECS[s.target]}
              rows={s.rows}
              on
            />
          </div>
        </section>

        {/* The offer */}
        <section className="order-1 flex flex-col justify-between gap-4 px-3 py-3 md:order-2 md:px-5 md:py-4">
          <div className="flex flex-col gap-2.5 pr-8">
            <span className="w-fit rounded-full bg-[#f2ebef] px-2.5 py-1 text-[12px] font-medium text-[#98085a]">
              <Lock
                className="mr-1 inline size-3 -translate-y-px"
                strokeWidth={2.5}
              />
              {s.pill}
            </span>
            <h2
              id="gate-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              <span className="block">{s.unlock}</span>
              <span key={s.period} className="swap-in block text-[#9d1462]">
                {s.price.offer
                  ? `${s.price.offer.discount} off your first ${s.period === "yearly" ? "year" : "quarter"}.`
                  : s.more > 0
                    ? `Just $${s.more} more a month.`
                    : `Upgrade to ${PLAN_SHORT[s.target]}.`}
              </span>
            </h2>
            <p className="text-[14px] leading-5 text-[#5b6473]">
              {s.description}
            </p>
          </div>

          <BillingToggle
            periods={s.periods}
            period={s.period}
            onChange={s.setPeriod}
            target={s.target}
            className="self-center"
          />

          <div
            className={cn(
              "flex flex-col gap-1 rounded-[18px] border px-4 py-3.5",
              t.rowOn,
            )}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5">
                <span className="text-[15px] font-semibold text-black">
                  {PLAN_NAMES[s.target]}
                </span>
                {s.price.offer && <DiscountChip offer={s.price.offer} />}
              </span>
              <PriceLine price={s.price} size="lg" />
            </span>
            <span className="text-[12px] text-[#707070]">
              {s.price.billed}
              {s.more > 0 && ` · ${fmtPrice(s.more)}/mo more than today`}
            </span>
          </div>

          {s.target === "agency" && (
            <AccountsPicker
              value={s.accounts}
              onChange={s.setAccounts}
              offer={s.baseOffer}
            />
          )}

          <Cta
            target={s.target}
            period={s.period}
            price={s.price}
            onClose={onClose}
            onUpgrade={props.onUpgrade}
            extra={s.extra}
          />
        </section>
      </div>
    </Frame>
  );
}

function PlanColumn({
  name,
  tag,
  spec,
  rows,
  on = false,
}: {
  name: string;
  tag: string;
  spec: PlanSpec;
  rows: Row[];
  on?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-[16px] border p-3",
        on
          ? "border-[#f3d3e5] bg-[#fff6fb] shadow-[0_4px_14px_rgba(152,8,90,0.08)]"
          : "border-[#e6e6e6] bg-white",
      )}
    >
      <span className="flex flex-col gap-1">
        <span
          className={cn(
            "flex w-fit items-center gap-1 rounded-full px-1.5 text-[10px] leading-[15px] font-medium",
            on
              ? "bg-gradient-to-r from-[#950054] to-[#ee0086] text-white"
              : "bg-black/[0.06] text-black/60",
          )}
        >
          {on && <LockOpen className="size-2.5" />}
          {tag}
        </span>
        <span
          className={cn(
            "text-[15px] font-semibold",
            on ? "text-[#98085a]" : "text-[#5b5959]",
          )}
        >
          {name}
        </span>
      </span>
      <ul className="flex flex-col">
        {rows.map((r, i) => (
          <li
            key={r.key}
            className={cn(
              "flex flex-col gap-0.5 border-t py-2",
              on ? "border-[#f3d3e5]" : "border-black/[0.06]",
            )}
          >
            <span
              className={cn(
                "text-[11px]",
                i === 0 ? "font-semibold text-black" : "text-[#707070]",
              )}
            >
              {r.label}
            </span>
            <span className="flex h-5 items-center text-[14px]">
              <Value value={r.value(spec)} on={on} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
