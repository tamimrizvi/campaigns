"use client";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Check,
  Layers,
  Lock,
  Palette,
  Plus,
  Rss,
  ShieldCheck,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import { openCheckout } from "@/lib/checkout";
import { cn } from "@/lib/utils";
import { useChoice, type Billing, type PaidPlan } from "@/lib/variants";
import { AnimatedNumber } from "@/components/ui/animated-number";
import {
  BillingToggle,
  CONTEXT_ROWS,
  useUpgradeOffer,
  type Price,
  type Target,
} from "./GateUpgrade";
import {
  FEATURE_ADDONS,
  PLAN_NAMES,
  PLAN_SHORT,
  PLAN_SPECS,
  type FeatureAddOn,
  type FeatureAddOnId,
} from "./segments";
import {
  DesignBar,
  Frame,
  LIGHT_COMPARE,
  PINK_BUTTON,
} from "./StandardUpgrade";

// A feature add-on their plan can't take yet (Social listening needs Advanced; White-label and
// SSO need Agency Unlimited). Today that's two purchases: upgrade, then buy the add-on. These
// modals sell both as one: the plan it needs plus the add-on, one price, one checkout. Three
// designs, picked from settings or the bar under the modal:
//   Bundle  – a receipt: plan + add-on = total. Clarity first.
//   One step – the old two-step crossed out, then what each half gives them. Removes friction.
//   Preview – a picture of the feature working, its outcome, then the price. Desire first.
// The billing toggle and plan prices match the gate modal (their period and longer ones;
// quarterly and yearly carry the Black Friday discount on the plan).
// Trials get it too: add-ons need a plan, so it's the plan the add-on runs on (theirs, if it
// already can) plus the add-on, opening on yearly.

export const FEATURE_ADDON_DESIGNS = [
  { id: "bundle", label: "Bundle" },
  { id: "path", label: "One step" },
  { id: "preview", label: "Preview" },
] as const;

const ADDON_ICONS: Record<FeatureAddOnId, LucideIcon> = {
  listening: Rss,
  whiteLabel: Palette,
  sso: ShieldCheck,
};
const MONTHS: Record<Billing, number> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};
const TERM: Record<Billing, string> = {
  monthly: "billed monthly",
  quarterly: "for your first quarter",
  yearly: "for your first year",
};

type Props = {
  /** Their plan, or the plan a trial is trying (which can be the target itself). */
  current: PaidPlan;
  billing: Billing;
  addon: FeatureAddOnId;
  target: Target;
  /** On a trial: nothing paid today, every billing period, yearly first. */
  trial?: boolean;
  onClose: () => void;
};

/** The plan's price plus the add-on's, per month and for the first term. */
function bundleFor(price: Price, period: Billing, a: FeatureAddOn) {
  const plan = Math.ceil(price.perMonth);
  const perMonth = plan + a.monthly;
  const regular = price.regular + a.monthly;
  const planUpfront = price.offer
    ? Math.ceil(Number(price.offer.upfront.replace(/[$,]/g, "")))
    : plan;
  const upfront = planUpfront + a.monthly * MONTHS[period];
  return {
    plan,
    perMonth,
    regular,
    upfront,
    billed: `$${upfront.toLocaleString("en-US")} ${TERM[period]}`,
  };
}

function useBundle(props: Props) {
  const s = useUpgradeOffer(
    props.current,
    props.billing,
    props.target,
    props.trial,
  );
  const a = FEATURE_ADDONS[props.addon];
  return {
    ...s,
    a,
    Icon: ADDON_ICONS[props.addon],
    bundle: bundleFor(s.price, s.period, a),
  };
}

/** What the plan adds on top of theirs (accounts, workspaces, seats), as short lines. */
function planGains(current: Props["current"], target: Target) {
  return CONTEXT_ROWS.filter((r) => r.key !== "credits")
    .map((r) => ({
      r,
      now: r.value(PLAN_SPECS[current]),
      next: r.value(PLAN_SPECS[target]),
    }))
    .filter((g) => g.now !== g.next)
    .map(
      (g) =>
        `${g.next === "Unlimited" ? "Unlimited" : g.next} ${g.r.label.toLowerCase()}`,
    );
}

function checkout(
  target: Target,
  period: Billing,
  addOn: FeatureAddOn,
  onClose: () => void,
) {
  onClose();
  openCheckout({
    plan: target,
    period,
    addOn: { name: addOn.name, monthly: addOn.monthly },
  });
}

export function FeatureAddOnModal(props: Props) {
  const design = useChoice("featureAddon");
  return (
    <>
      {design === "path" ? (
        <PathDesign {...props} />
      ) : design === "preview" ? (
        <PreviewDesign {...props} />
      ) : (
        <BundleDesign {...props} />
      )}
      <DesignBar choice="featureAddon" designs={FEATURE_ADDON_DESIGNS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function LockedTile({ Icon }: { Icon: LucideIcon }) {
  return (
    <span className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#f2f2f2] text-[#0d0f15]">
      <Icon className="size-6" strokeWidth={1.75} />
      <span className="absolute top-8 left-8 flex size-5 items-center justify-center rounded-full bg-[#0d0f15] text-white shadow-[0_0_0_2px_white]">
        <Lock className="size-2.5" strokeWidth={2.5} />
      </span>
    </span>
  );
}

function Cta({
  label,
  target,
  period,
  addOn,
  save,
  onClose,
}: {
  label: string;
  target: Target;
  period: Billing;
  addOn: FeatureAddOn;
  save?: string;
  onClose: () => void;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={() => checkout(target, period, addOn, onClose)}
        className={cn(
          "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition",
          PINK_BUTTON,
        )}
      >
        {label}
        <ArrowRight className="size-4" />
      </button>
      {/* Always takes its line, so switching to monthly (no saving) doesn't shift the modal */}
      <p
        key={save ?? "none"}
        aria-hidden={!save}
        className={cn(
          "h-5 text-[13px] font-semibold",
          save ? "text-shimmer" : "invisible",
        )}
      >
        save {save} on the plan
      </p>
    </div>
  );
}

/** A monthly price (sized by its container), with the catalogue price crossed out when lower. */
function Money({ value, strike }: { value: number; strike?: number }) {
  return (
    <span className="flex items-baseline gap-1.5">
      {strike !== undefined && strike > value && (
        <s className="text-[13px] text-[rgba(183,10,13,0.5)] tabular-nums">
          ${strike}
        </s>
      )}
      <AnimatedNumber
        value={value}
        prefix="$"
        className="leading-none font-semibold tracking-[-0.02em] text-black"
      />
      <span className="text-[13px] font-medium text-[#848484]">/mo</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* A. Bundle: a receipt. Plan + add-on = one price.                     */
/* ------------------------------------------------------------------ */

function BundleDesign(props: Props) {
  const { current, target, onClose } = props;
  const s = useBundle(props);
  const gains = planGains(current, target);

  return (
    <Frame
      labelId="addon-title"
      onClose={onClose}
      width="max-w-[520px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="flex flex-col items-center gap-5 px-5 pt-6 pb-5 md:px-7 md:pt-7 md:pb-6 [@media(max-height:820px)]:gap-4">
        <header className="flex w-full flex-col gap-3 pr-8">
          <LockedTile Icon={s.Icon} />
          <div className="flex flex-col gap-1">
            <h2
              id="addon-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              Get {s.a.name} with {PLAN_SHORT[target]}
            </h2>
            <p className="text-[14px] leading-5 tracking-[-0.01em] text-[#5b6473]">
              {s.a.name} runs on {PLAN_NAMES[target]}. Get both together, in one
              checkout.
            </p>
          </div>
        </header>

        <BillingToggle
          periods={s.periods}
          period={s.period}
          onChange={s.setPeriod}
          target={target}
        />

        {/* The receipt */}
        <div className="flex w-full flex-col rounded-[18px] border border-[#ececf0] bg-[#fafafa]">
          <ReceiptLine
            icon={Layers}
            title={PLAN_NAMES[target]}
            chip={
              s.price.offer && (
                <PeriodChip
                  period={s.period}
                  discount={s.price.offer.discount}
                />
              )
            }
            note={`Unlocks ${s.a.name}${gains.length ? `, plus ${gains[0].toLowerCase()}` : ""}`}
            price={
              <Money
                value={s.bundle.plan}
                strike={s.price.offer ? s.price.regular : undefined}
              />
            }
          />
          <div className="flex items-center gap-2 px-4">
            <span className="h-px flex-1 bg-[#ececf0]" />
            <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#848484] ring-1 ring-[#ececf0]">
              <Plus className="size-3" strokeWidth={2.5} />
            </span>
            <span className="h-px flex-1 bg-[#ececf0]" />
          </div>
          <ReceiptLine
            icon={s.Icon}
            title={`${s.a.name} add-on`}
            note={s.a.bullets[0]}
            price={<Money value={s.a.monthly} />}
          />
          <div className="mx-4 border-t border-dashed border-[#d6d9df]" />
          <div className="flex items-center justify-between gap-3 px-4 py-3.5">
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold text-black">
                Total
              </span>
              <span className="text-[12px] text-[#707070]">
                {s.bundle.billed}
              </span>
            </span>
            <span className="flex items-baseline gap-1">
              {s.price.offer && (
                <s className="text-[13px] text-[rgba(183,10,13,0.5)] tabular-nums">
                  ${s.bundle.regular}
                </s>
              )}
              <AnimatedNumber
                value={s.bundle.perMonth}
                prefix="$"
                className="text-[30px] leading-none font-semibold tracking-[-0.02em] text-black"
              />
              <span className="text-[13px] font-medium text-[#848484]">
                /mo
              </span>
            </span>
          </div>
        </div>

        <Cta
          label={`Get ${PLAN_SHORT[target]} + ${s.a.name}`}
          target={target}
          period={s.period}
          addOn={s.a}
          save={s.price.offer?.save}
          onClose={onClose}
        />
      </div>
    </Frame>
  );
}

/** The plan's discount in the toggle's colours: blue for quarterly, magenta for yearly. */
function PeriodChip({
  period,
  discount,
}: {
  period: Billing;
  discount: string;
}) {
  return (
    <span
      className={cn(
        "rounded-[8px] px-1.5 py-0.5 text-[11px] leading-[16px] font-semibold text-white italic",
        period === "yearly"
          ? "bg-gradient-to-r from-[#950054] to-[#ee0086]"
          : "bg-gradient-to-r from-[#0099ff] to-[#086eb1]",
      )}
    >
      -{discount}
    </span>
  );
}

function ReceiptLine({
  icon: Icon,
  title,
  chip,
  note,
  price,
}: {
  icon: LucideIcon;
  title: string;
  chip?: ReactNode;
  note: string;
  price: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#0d0f15] ring-1 ring-[#ececf0]">
        <Icon className="size-[18px]" strokeWidth={1.75} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-1.5">
          <span className="text-[14px] font-semibold text-black">{title}</span>
          {chip}
        </span>
        <span className="truncate text-[12px] text-[#707070]">{note}</span>
      </span>
      <span className="shrink-0 [&_.leading-none]:text-[18px]">{price}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* B. One step: the two-step way crossed out, then both halves          */
/* ------------------------------------------------------------------ */

function PathDesign(props: Props) {
  const { current, target, onClose } = props;
  const s = useBundle(props);
  const t = LIGHT_COMPARE;
  const gains = planGains(current, target);

  return (
    <Frame
      labelId="addon-title"
      onClose={onClose}
      width="max-w-[900px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:p-4">
        {/* What they get, and why it's one step now */}
        <section
          aria-label="What you get"
          className={cn(
            "order-2 flex flex-col gap-3 rounded-[24px] border px-4 py-5 md:order-1 md:px-5",
            t.surface,
          )}
        >
          {/* The old way */}
          <div className="flex items-center gap-2 text-[12px] text-[#848484]">
            <span className="rounded-full bg-black/[0.06] px-2 py-0.5 font-medium">
              Before
            </span>
            <span className="line-through decoration-[#b70a0d]/60">
              Upgrade, check out, then buy the add-on
            </span>
          </div>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#347452]">
            <span className="rounded-full bg-[#e3f1e8] px-2 py-0.5">Now</span>
            Both in one step, one checkout
          </div>

          <HalfCard
            icon={Layers}
            tag="Your new plan"
            name={PLAN_NAMES[target]}
            lines={[`Unlocks ${s.a.name}`, ...gains.slice(0, 2)]}
          />
          <div className="-my-1.5 flex justify-center">
            <span className="z-10 flex size-7 items-center justify-center rounded-full bg-[#0d0f15] text-white shadow-[0_0_0_3px_#f2f2f2]">
              <Plus className="size-3.5" strokeWidth={2.5} />
            </span>
          </div>
          <HalfCard
            icon={s.Icon}
            tag="Add-on"
            name={s.a.name}
            lines={[...s.a.bullets]}
            accent
          />
        </section>

        {/* The offer */}
        <section className="order-1 flex flex-col justify-between gap-4 px-3 py-3 md:order-2 md:px-5 md:py-4">
          <div className="flex flex-col gap-2.5 pr-8">
            <span className="w-fit rounded-full bg-[#f2ebef] px-2.5 py-1 text-[12px] font-medium text-[#98085a]">
              <Lock
                className="mr-1 inline size-3 -translate-y-px"
                strokeWidth={2.5}
              />
              {s.a.name} needs {PLAN_SHORT[target]}
            </span>
            <h2
              id="addon-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              <span className="block">Skip the two-step.</span>
              <span key={s.period} className="swap-in block text-[#9d1462]">
                {s.price.offer
                  ? `Get both, ${s.price.offer.discount} off the plan’s first ${s.period === "yearly" ? "year" : "quarter"}.`
                  : "Get both in one go."}
              </span>
            </h2>
            <p className="text-[14px] leading-5 text-[#5b6473]">
              {s.a.description}
            </p>
          </div>

          <BillingToggle
            periods={s.periods}
            period={s.period}
            onChange={s.setPeriod}
            target={target}
            className="self-center"
          />

          <div
            className={cn(
              "flex flex-col gap-1 rounded-[18px] border px-4 py-3.5",
              t.rowOn,
            )}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="flex flex-col">
                <span className="text-[15px] font-semibold text-black">
                  {PLAN_SHORT[target]} + {s.a.name}
                </span>
                <span className="text-[12px] text-[#707070]">
                  {s.bundle.billed}
                </span>
              </span>
              <span className="flex items-baseline gap-1.5">
                {s.price.offer && (
                  <s className="text-[13px] text-[rgba(183,10,13,0.5)] tabular-nums">
                    ${s.bundle.regular}
                  </s>
                )}
                <AnimatedNumber
                  value={s.bundle.perMonth}
                  prefix="$"
                  className="text-[32px] leading-none font-semibold tracking-[-0.02em] text-black"
                />
                <span className="text-[13px] font-medium text-[#848484]">
                  /mo
                </span>
              </span>
            </span>
          </div>

          <Cta
            label="Get both now"
            target={target}
            period={s.period}
            addOn={s.a}
            save={s.price.offer?.save}
            onClose={onClose}
          />
        </section>
      </div>
    </Frame>
  );
}

function HalfCard({
  icon: Icon,
  tag,
  name,
  lines,
  accent = false,
}: {
  icon: LucideIcon;
  tag: string;
  name: string;
  lines: string[];
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-[16px] border p-3.5",
        accent ? "border-[#f3d3e5] bg-[#fff6fb]" : "border-[#e6e6e6] bg-white",
      )}
    >
      <span className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-[10px]",
            accent
              ? "bg-gradient-to-br from-[#950054] to-[#ee0086] text-white"
              : "bg-[#f2f2f2] text-[#0d0f15]",
          )}
        >
          <Icon className="size-4" strokeWidth={2} />
        </span>
        <span className="flex flex-col">
          <span className="text-[10px] font-semibold tracking-[0.06em] text-[#848484] uppercase">
            {tag}
          </span>
          <span
            className={cn(
              "text-[15px] font-semibold",
              accent ? "text-[#98085a]" : "text-black",
            )}
          >
            {name}
          </span>
        </span>
      </span>
      <ul className="flex flex-col gap-1.5 text-[13px] text-[#1f2937]">
        {lines.map((l) => (
          <li key={l} className="flex items-start gap-2">
            <Check
              className="mt-0.5 size-3.5 shrink-0 text-[#347452]"
              strokeWidth={3}
            />
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* C. Preview: the feature working, its outcome, then the price         */
/* ------------------------------------------------------------------ */

function PreviewDesign(props: Props) {
  const { addon, target, onClose } = props;
  const s = useBundle(props);

  return (
    <Frame
      labelId="addon-title"
      onClose={onClose}
      width="max-w-[560px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="flex flex-col gap-5 p-3 md:p-4 [@media(max-height:820px)]:gap-4">
        {/* The feature, working */}
        <div className="relative overflow-hidden rounded-[24px] bg-[linear-gradient(135deg,#fdf1f7_0%,#f2f6fd_100%)] px-6 pt-10 pb-6">
          <span className="absolute top-3.5 left-4 flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#98085a] backdrop-blur">
            <s.Icon className="size-3.5" strokeWidth={2} />
            {s.a.name}
          </span>
          <Mock addon={addon} />
        </div>

        <div className="flex flex-col gap-4 px-3 md:px-4">
          <header className="flex flex-col gap-1 pr-6">
            <h2
              id="addon-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              {s.a.pitch}
            </h2>
            <p className="text-[14px] leading-5 text-[#5b6473]">
              {s.a.description}
            </p>
          </header>
          {/* Short laptop screens: the description covers it, so the bullets step aside */}
          <ul className="flex flex-col gap-2 text-[14px] text-[#1f2937] [@media(max-height:800px)]:hidden">
            {s.a.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#e3f1e8]">
                  <Check
                    className="size-2.5 text-[#347452]"
                    strokeWidth={3.5}
                  />
                </span>
                {b}
              </li>
            ))}
          </ul>

          {/* The price, kept small: the picture does the selling */}
          <div className="flex flex-col gap-3 rounded-[18px] border border-[#ececf0] bg-[#fafafa] p-3.5">
            <BillingToggle
              periods={s.periods}
              period={s.period}
              onChange={s.setPeriod}
              target={target}
              className="self-center"
            />
            <span className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 flex-col">
                <span className="text-[14px] font-semibold text-black">
                  {PLAN_NAMES[target]} + {s.a.name}
                </span>
                <span className="truncate text-[12px] text-[#707070]">
                  {PLAN_SHORT[target]} ${s.bundle.plan} + add-on ${s.a.monthly}{" "}
                  · {s.bundle.billed}
                </span>
              </span>
              <span className="flex shrink-0 items-baseline gap-1">
                <AnimatedNumber
                  value={s.bundle.perMonth}
                  prefix="$"
                  className="text-[26px] leading-none font-semibold tracking-[-0.02em] text-black"
                />
                <span className="text-[13px] font-medium text-[#848484]">
                  /mo
                </span>
              </span>
            </span>
          </div>

          <Cta
            label={`Start using ${s.a.name}`}
            target={target}
            period={s.period}
            addOn={s.a}
            save={s.price.offer?.save}
            onClose={onClose}
          />
        </div>
      </div>
    </Frame>
  );
}

/** A small, static picture of each add-on in use. */
function Mock({ addon }: { addon: FeatureAddOnId }) {
  if (addon === "listening")
    return (
      <div className="mx-auto flex max-w-[380px] flex-col gap-2 rounded-[16px] bg-white p-3.5 shadow-[0_10px_30px_rgba(16,24,40,0.08)]">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-semibold text-black">Mentions · last 24h</span>
          <span className="flex items-center gap-1 font-semibold text-[#347452]">
            <TrendingUp className="size-3.5" /> 128 · +12%
          </span>
        </div>
        {[
          {
            who: "@marta.designs",
            text: "Switched our agency to ContentStudio, scheduling is so fast now",
            tone: "Positive",
            cls: "bg-[#e3f1e8] text-[#347452]",
          },
          {
            who: "r/socialmedia",
            text: "Anyone compared ContentStudio with other tools for listening?",
            tone: "Neutral",
            cls: "bg-[#f2f2f2] text-[#5b6473]",
          },
          {
            who: "@brandwatcher",
            text: "Their support replied in 5 minutes, impressed",
            tone: "Positive",
            cls: "bg-[#e3f1e8] text-[#347452]",
          },
        ].map((m) => (
          <div
            key={m.who}
            className="flex items-start gap-2.5 rounded-[10px] border border-[#f0f1f4] p-2"
          >
            <span className="mt-0.5 size-6 shrink-0 rounded-full bg-gradient-to-br from-[#cbd5e1] to-[#94a3b8]" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[11px] font-semibold text-black">
                {m.who}
              </span>
              <span className="truncate text-[11px] text-[#5b6473]">
                {m.text}
              </span>
            </span>
            <span
              className={cn(
                "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                m.cls,
              )}
            >
              {m.tone}
            </span>
          </div>
        ))}
      </div>
    );
  if (addon === "whiteLabel")
    return (
      <div className="mx-auto flex max-w-[380px] flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_10px_30px_rgba(16,24,40,0.08)]">
        <div className="flex items-center gap-1.5 border-b border-[#f0f1f4] px-3 py-2">
          <span className="size-2 rounded-full bg-[#f87171]" />
          <span className="size-2 rounded-full bg-[#fbbf24]" />
          <span className="size-2 rounded-full bg-[#34d399]" />
          <span className="ml-2 flex-1 rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[10px] text-[#5b6473]">
            social.youragency.com
          </span>
        </div>
        <div className="flex flex-col items-center gap-2.5 px-6 py-5">
          <span className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#0f766e] text-[14px] font-bold text-white">
              Y
            </span>
            <span className="text-[15px] font-semibold text-black">
              Your Agency
            </span>
          </span>
          <span className="text-[12px] text-[#5b6473]">
            Sign in to your social dashboard
          </span>
          <span className="h-7 w-full rounded-[8px] border border-[#e6e8ee]" />
          <span className="flex h-8 w-full items-center justify-center rounded-[8px] bg-[#0f766e] text-[12px] font-semibold text-white">
            Sign in
          </span>
        </div>
      </div>
    );
  return (
    <div className="mx-auto flex max-w-[340px] flex-col items-center gap-3 rounded-[16px] bg-white px-6 py-5 shadow-[0_10px_30px_rgba(16,24,40,0.08)]">
      <span className="flex size-10 items-center justify-center rounded-full bg-[#e8f0fe] text-[#1d6fdf]">
        <ShieldCheck className="size-5" strokeWidth={2} />
      </span>
      <span className="text-[14px] font-semibold text-black">
        Sign in to ContentStudio
      </span>
      <span className="flex h-9 w-full items-center justify-center gap-2 rounded-[10px] bg-[#0d0f15] text-[12px] font-semibold text-white">
        <Lock className="size-3.5" /> Continue with SSO
      </span>
      <span className="flex flex-wrap justify-center gap-1.5">
        {["Okta", "Microsoft Entra", "Google Workspace"].map((p) => (
          <span
            key={p}
            className="rounded-full bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium text-[#5b6473]"
          >
            {p}
          </span>
        ))}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Just the add-on: their plan can already take it                      */
/* ------------------------------------------------------------------ */

const BILL_NOUN: Record<Billing, string> = {
  monthly: "monthly",
  quarterly: "quarterly",
  yearly: "yearly",
};

/**
 * An add-on their plan can take (Social listening on Advanced; any add-on on Agency Unlimited):
 * no plan change, just pay to switch it on. Same look as the Bundle design, with one line.
 */
export function AddOnOnlyModal({
  plan,
  billing,
  addon,
  onClose,
}: {
  plan: PaidPlan;
  billing: Billing;
  addon: FeatureAddOnId;
  onClose: () => void;
}) {
  const a = FEATURE_ADDONS[addon];
  const Icon = ADDON_ICONS[addon];
  const term = a.monthly * MONTHS[billing];

  return (
    <Frame
      labelId="addon-title"
      onClose={onClose}
      width="max-w-[520px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="flex flex-col items-center gap-5 px-5 pt-6 pb-5 md:px-7 md:pt-7 md:pb-6">
        <header className="flex w-full flex-col gap-3 pr-8">
          <LockedTile Icon={Icon} />
          <div className="flex flex-col gap-1">
            <h2
              id="addon-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              Unlock {a.name}
            </h2>
            <p className="text-[14px] leading-5 tracking-[-0.01em] text-[#5b6473]">
              It’s an add-on for your {PLAN_NAMES[plan]} plan. {a.description}
            </p>
          </div>
        </header>

        <ul className="flex w-full flex-col gap-2 text-[14px] text-[#1f2937]">
          {a.bullets.map((b) => (
            <li key={b} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#e3f1e8]">
                <Check className="size-2.5 text-[#347452]" strokeWidth={3.5} />
              </span>
              {b}
            </li>
          ))}
        </ul>

        {/* The price */}
        <div className="flex w-full items-center gap-3 rounded-[18px] border border-[#ececf0] bg-[#fafafa] px-4 py-3.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#0d0f15] ring-1 ring-[#ececf0]">
            <Icon className="size-[18px]" strokeWidth={1.75} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-[14px] font-semibold text-black">
              {a.name} add-on
            </span>
            <span className="truncate text-[12px] text-[#707070]">
              {billing === "monthly"
                ? "Added to your monthly bill"
                : `$${term} added to your ${BILL_NOUN[billing]} bill`}
            </span>
          </span>
          <span className="flex shrink-0 items-baseline gap-1">
            <span className="text-[26px] leading-none font-semibold tracking-[-0.02em] text-black">
              ${a.monthly}
            </span>
            <span className="text-[13px] font-medium text-[#848484]">/mo</span>
          </span>
        </div>

        <div className="flex w-full flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              // Same plan and billing: the upgraded modal reads it as just the add-on.
              openCheckout({
                plan,
                period: billing,
                addOn: { name: a.name, monthly: a.monthly },
              });
            }}
            className={cn(
              "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition",
              PINK_BUTTON,
            )}
          >
            Add {a.name}
            <ArrowRight className="size-4" />
          </button>
          <p className="text-[12px] text-[#848484]">
            Charged to your card on file. Cancel the add-on anytime.
          </p>
        </div>
      </div>
    </Frame>
  );
}
