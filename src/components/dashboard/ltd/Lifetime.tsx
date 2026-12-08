"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowLeft,
  AtSign,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  HardDrive,
  Code,
  KeyRound,
  Layers,
  Minus,
  Palette,
  Plus,
  Rss,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import { PaymentForm } from "@/components/CheckoutModal";
import { openCheckout } from "@/lib/checkout";
import { DealModalView } from "@/components/modals/DealModal";
import { cn } from "@/lib/utils";
import { useChoice, useVariants, userKey } from "@/lib/variants";
import { claimArrival, type ArrivalMode } from "../bf/arrival";
import { introContent } from "../bf/intro";
import {
  FEATURE_ADDONS,
  FEATURE_ADDON_IDS,
  LTD_CREDITS,
  LTD_CREDIT_IDS,
  LTD_DISCOUNT,
  LTD_FEATURE_MONTHLY,
  LTD_FEATURE_PCT,
  LTD_INTRO,
  LTD_QTY,
  LTD_QTY_IDS,
  LTD_TIERS,
  ltdPct,
  ltdTier,
  type FeatureAddOnId,
  type LtdCreditId,
  type LtdQtyId,
} from "../bf/segments";
import { BfSnackbar } from "../bf/Snackbar";
import { DesignBar, Frame, PINK_BUTTON } from "../bf/StandardUpgrade";

// Lifetime Deal members: they own the product, so Black Friday sells them recurring add-ons.
// The same touchpoints as paid members (announcement on the first session, snackbar after, the
// banners, the header button, Billing & Plan) all open one modal. It is deliberately plain: one
// short row per add-on (what it is, what it's for, its price, its control), all on one screen:
// social accounts, workspaces, team members, API requests (counters) and
// White-label, SSO, Social listening (Add). Credits get cheaper the more packs are added; that
// shows as one quiet line on their rows. Monthly or yearly billing; the Black Friday discounts
// apply to the first year, on yearly. No card on file, so it ends in a payment step.

const ARRIVAL_DELAY_MS = 1500;
type Period = "monthly" | "yearly";
/** Where the credit sliders stop: the top tier starts at 21, so 30 keeps the three steps even. */
const CREDIT_SLIDER_MAX = 10;
/** The slider's zones, as wide as the steps each tier covers (the last runs to the slider's end). */
const ZONE_COLUMNS = LTD_TIERS.map(
  (t) => `${(t.to ?? CREDIT_SLIDER_MAX) - t.from + 1}fr`,
).join(" ");
/** The designs, switched from the bar under the modal. */
const LTD_DESIGNS = [
  { id: "list", label: "List" },
  { id: "bento", label: "Bento" },
  { id: "cards", label: "Cards" },
  { id: "cards-toggle", label: "Cards · Toggle" },
  { id: "cards-compact", label: "Cards · One screen" },
] as const;

const QTY_ICONS: Record<LtdQtyId, LucideIcon> = {
  accounts: AtSign,
  workspaces: Layers,
  team: Users,
  storage: HardDrive,
};
/** "13" accounts, "35 GB" of storage: what they'd have with `n` more steps. */
const qtyTotal = (id: LtdQtyId, n: number) =>
  `${LTD_QTY[id].included + n * (LTD_QTY[id].pack ?? 1)}${LTD_QTY[id].unit ?? ""}`;
/** "+3", "+20 GB" */
const qtyAdded = (id: LtdQtyId, n: number) =>
  `+${n * (LTD_QTY[id].pack ?? 1)}${LTD_QTY[id].unit ?? ""}`;
/** "each", or "per 10 GB" for storage. */
const qtyEach = (id: LtdQtyId) =>
  LTD_QTY[id].pack ? `per ${LTD_QTY[id].one}` : "each";
const CREDIT_ICONS: Record<LtdCreditId, LucideIcon> = { api: Code };
const FEATURE_ICONS: Record<FeatureAddOnId, LucideIcon> = {
  whiteLabel: Palette,
  sso: KeyRound,
  listening: Rss,
};
// The order they asked for: White-label, SSO, Social listening.
const FEATURES: FeatureAddOnId[] = (
  ["whiteLabel", "sso", "listening"] as FeatureAddOnId[]
).filter((f) => FEATURE_ADDON_IDS.includes(f));

const money = (n: number) =>
  `$${Number.isInteger(n) ? n.toLocaleString("en-US") : n.toFixed(2)}`;
const count = (n: number) => n.toLocaleString("en-US");
/** A tier's range in requests: "1K–10K", "21K+" (a step is 1,000 requests). */
const tierRange = (t: { from: number; to: number | null }) =>
  t.to ? `${t.from}K–${t.to}K` : `${t.from}K+`;
/** A month's price in the first year. `pct` is the yearly rate; monthly billing takes less off. */
const after = (monthly: number, pct: number, period: Period) =>
  monthly * (1 - ltdPct(pct, period) / 100);

/** What opened the modal, so that item starts added (and its tab is the one showing). */
export type LifetimeFocus = {
  qty?: LtdQtyId;
  credit?: LtdCreditId;
  feature?: FeatureAddOnId;
};

/** Arrival (announcement, then snackbar on later sessions) and the add-ons modal. */
export function LifetimeSurfaces() {
  const { user, surface, setSurface, sessionReplay } = useVariants();
  const mode = useChoice("session") as ArrivalMode;
  const key = userKey(user);

  useEffect(() => {
    const t = setTimeout(() => {
      const kind = claimArrival(key, mode);
      if (kind) setSurface({ kind });
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(t);
  }, [key, mode, sessionReplay, setSurface]);

  if (!surface) return null;
  const close = () => setSurface(null);
  const open = () => setSurface({ kind: "upgrade" });
  if (surface.kind === "intro")
    return (
      <DealModalView
        content={introContent(LTD_INTRO, open)}
        labelId="bf-intro-title"
        onClose={close}
        sheet
      />
    );
  if (surface.kind === "snackbar")
    return <BfSnackbar onClaim={open} onClose={close} />;

  // Locked add-ons (Listening, White Label, SSO) and the limit rows open it on that item.
  const focus: LifetimeFocus =
    surface.kind === "addon"
      ? { feature: surface.addon as FeatureAddOnId }
      : surface.kind === "limit"
        ? surface.limit.endsWith("requests")
          ? { credit: "api" }
          : { qty: LTD_QTY_IDS.find((q) => surface.limit.endsWith(q)) }
        : {};
  // A locked feature (Listening, White Label, SSO): only that add-on and what it costs.
  if (focus.feature)
    return (
      <LifetimeUnlockModal
        feature={focus.feature}
        onAll={open}
        onClose={close}
      />
    );
  return <LifetimeAddOnsModal focus={focus} onClose={close} />;
}

/**
 * A feature gate for Lifetime Deal members: the one add-on they clicked, what it does, its price
 * on monthly or yearly, and one button to checkout. Everything else is a link away.
 */
function LifetimeUnlockModal({
  feature,
  onAll,
  onClose,
}: {
  feature: FeatureAddOnId;
  onAll: () => void;
  onClose: () => void;
}) {
  const [period, setPeriod] = useState<Period>("yearly");
  const f = FEATURE_ADDONS[feature];
  const copy = BENTO_FEATURES[feature];
  const Icon = FEATURE_ICONS[feature];
  const yearly = period === "yearly";
  const price = after(
    LTD_FEATURE_MONTHLY[feature],
    LTD_FEATURE_PCT[feature],
    period,
  );
  // Social listening has no discount: full price, no badge, nothing crossed out.
  const pct = ltdPct(LTD_FEATURE_PCT[feature], period);
  const saving = LTD_FEATURE_MONTHLY[feature] * (pct / 100) * 12;
  const pay = () => {
    onClose();
    openCheckout({
      title: `Get ${f.name}`,
      period,
      lines: [
        {
          label: f.name,
          monthly: LTD_FEATURE_MONTHLY[feature],
          pct: LTD_FEATURE_PCT[feature],
        },
      ],
    });
  };

  return (
    <Frame
      labelId="ltd-unlock-title"
      onClose={onClose}
      width="max-w-[480px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="flex flex-col items-center gap-5 px-5 pt-6 pb-5 md:px-7 md:pt-7 md:pb-6">
        <header className="flex w-full flex-col gap-3 pr-8">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#f2f2f2] text-[#0d0f15]">
            <Icon className="size-6" strokeWidth={1.75} />
          </span>
          <div className="flex flex-col gap-1">
            <h2
              id="ltd-unlock-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              Unlock {f.name}
            </h2>
            <p className="text-[14px] leading-5 text-[#5b6473]">
              {copy.pitch}. An add-on for your lifetime deal, which stays as it
              is.
            </p>
          </div>
          <ul className="flex flex-col gap-2 text-[14px] text-[#1f2937]">
            {copy.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2">
                <Check
                  className="mt-0.5 size-4 shrink-0 text-[#347452]"
                  strokeWidth={3}
                />
                {b}
              </li>
            ))}
          </ul>
        </header>

        <PeriodToggle
          period={period}
          setPeriod={setPeriod}
          pct={LTD_FEATURE_PCT[feature]}
        />

        {/* The price of this add-on, and nothing else */}
        <div className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-[#ececf0] bg-[#fafafa] px-4 py-3">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5">
              <span className="text-[15px] font-semibold text-black">
                {f.name}
              </span>
              {pct > 0 && (
                <span className="rounded-[8px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-1.5 py-0.5 text-[11px] leading-none font-semibold text-white italic">
                  -{pct}%
                </span>
              )}
            </span>
            <span className="text-[12px] text-[#707070]">
              {pct === 0
                ? yearly
                  ? `${money(price * 12)} billed yearly`
                  : "Billed monthly"
                : yearly
                  ? `${money(price * 12)} for your first year`
                  : `Billed monthly, ${pct}% off your first year`}
            </span>
          </span>
          <span className="flex items-baseline gap-1.5">
            {pct > 0 && (
              <s className="text-[13px] text-[rgba(183,10,13,0.5)] tabular-nums">
                {money(LTD_FEATURE_MONTHLY[feature])}
              </s>
            )}
            <span
              key={period}
              className="swap-in text-[26px] leading-none font-semibold tracking-[-0.02em] text-black tabular-nums"
            >
              {money(price)}
            </span>
            <span className="text-[13px] font-medium text-[#848484]">/mo</span>
          </span>
        </div>

        <div className="flex w-full flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={pay}
            className={cn(
              "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition",
              PINK_BUTTON,
            )}
          >
            Add {f.name}
          </button>
          {/* Keeps its line when there's no saving, so the modal doesn't change height */}
          <p
            aria-hidden={pct === 0}
            className={cn(
              "h-5 text-[13px] font-semibold",
              pct > 0 ? "text-shimmer" : "invisible",
            )}
          >
            save {money(saving)} in your first year
          </p>
          <button
            type="button"
            onClick={onAll}
            className="cursor-pointer text-[13px] font-medium text-[#5b6473] underline-offset-2 hover:text-black hover:underline"
          >
            See all add-ons
          </button>
        </div>
      </div>
    </Frame>
  );
}

/** `feature`: billed monthly or yearly, with the discount on yearly. The rest take theirs either way. */
type Line = {
  key: string;
  label: string;
  monthly: number;
  pct: number;
  feature: boolean;
};

// What each one is for, in a few words.
const QTY_FOR: Record<LtdQtyId, string> = {
  accounts: "Connect more profiles",
  workspaces: "One per brand or client",
  team: "Bring in your team",
  storage: "Room for more media",
};
const CREDIT_FOR: Record<LtdCreditId, string> = {
  api: "Publish from your own tools",
};
// The bento tiles' own words: shorter, and what they get rather than what it is.
const BENTO_QTY: Record<LtdQtyId, string> = {
  accounts: "More profiles",
  workspaces: "One per client",
  team: "Invite teammates",
  storage: "More media",
};
const BENTO_FEATURES: Record<
  FeatureAddOnId,
  { pitch: string; bullets: [string, string] }
> = {
  whiteLabel: {
    pitch: "Your brand, not ours",
    bullets: [
      "Your brand on the app, reports and emails",
      "Your own domain, like social.youragency.com",
    ],
  },
  listening: {
    pitch: "Catch every mention of your brand",
    bullets: [
      "Mentions from social, news, blogs and forums",
      "Spot bad press before it spreads",
    ],
  },
  sso: {
    pitch: "One login for your whole team",
    bullets: [
      "Sign in with Okta, Microsoft Entra or Google",
      "Add and remove people from your identity provider",
    ],
  },
};
/** "10% off 1–10 packs, 30% off 11–20, 50% off 21+" */
const tiersLine = (period: Period) =>
  LTD_TIERS.map(
    (t, i) =>
      `${ltdPct(t.pct, period)}% off ${tierRange(t)}${i === 0 ? " requests" : ""}`,
  ).join(", ");

export function LifetimeAddOnsModal({
  focus = {},
  inline = false,
  onClose,
}: {
  focus?: LifetimeFocus;
  /** On the Billing & Plan page: the same cards as a section of the page, not a modal. */
  inline?: boolean;
  onClose: () => void;
}) {
  const [period, setPeriod] = useState<Period>("yearly");
  const [qty, setQty] = useState<Partial<Record<LtdQtyId, number>>>(
    focus.qty ? { [focus.qty]: 1 } : {},
  );
  const [packs, setPacks] = useState<Partial<Record<LtdCreditId, number>>>(
    focus.credit ? { [focus.credit]: 1 } : {},
  );
  const [on, setOn] = useState<Partial<Record<FeatureAddOnId, boolean>>>(
    focus.feature ? { [focus.feature]: true } : {},
  );
  const [done, setDone] = useState(false);
  // Lifetime Deal members have no card on file, so the add-ons go through a payment step.
  const [stage, setStage] = useState<"pick" | "pay">("pick");
  const paying = stage === "pay" && !done;
  const yearly = period === "yearly";
  const design = useChoice("lifetimeModal");

  const lines: Line[] = [
    ...LTD_QTY_IDS.filter((id) => (qty[id] ?? 0) > 0).map((id) => ({
      key: id as string,
      label: `${LTD_QTY[id].label} ${qtyAdded(id, qty[id] ?? 0)}`,
      monthly: LTD_QTY[id].monthly * (qty[id] ?? 0) * (LTD_QTY[id].pack ?? 1),
      pct: LTD_DISCOUNT,
      feature: false,
    })),
    ...LTD_CREDIT_IDS.filter((id) => (packs[id] ?? 0) > 0).map((id) => ({
      key: id as string,
      label: `${LTD_CREDITS[id].label} +${count((packs[id] ?? 0) * LTD_CREDITS[id].pack)}`,
      monthly: LTD_CREDITS[id].monthly * (packs[id] ?? 0),
      pct: ltdTier(packs[id] ?? 0)?.pct ?? 0,
      feature: false,
    })),
    ...FEATURES.filter((id) => on[id]).map((id) => ({
      key: id as string,
      label: FEATURE_ADDONS[id].name,
      monthly: LTD_FEATURE_MONTHLY[id],
      pct: LTD_FEATURE_PCT[id],
      feature: true,
    })),
  ];
  const regular = lines.reduce((s, l) => s + l.monthly, 0);
  // Monthly or yearly applies to every add-on: both take a Black Friday discount for the first
  // year (credits by their volume tier), and yearly takes the bigger one.
  const linePrice = (l: Line) => after(l.monthly, l.pct, period);
  const perMonth = lines.reduce((s, l) => s + linePrice(l), 0);
  // What yearly takes off the first year, whichever period is showing.
  const yearlySaving = lines.reduce(
    (s, l) => s + l.monthly * (l.pct / 100) * 12,
    0,
  );
  // What the period showing takes off the first year.
  const saving = lines.reduce(
    (s, l) => s + l.monthly * (ltdPct(l.pct, period) / 100) * 12,
    0,
  );
  // Charged now: a year up front on yearly, the first month on monthly.
  const dueToday = yearly ? perMonth * 12 : perMonth;
  const then =
    regular === 0
      ? ""
      : yearly
        ? `Then ${money(regular * 12)}/year`
        : `Then ${money(regular)}/month`;

  // Payment is the app's own checkout, with the picked add-ons as its line items.
  const pay = () => {
    onClose();
    openCheckout({
      title: "Get your add-ons",
      period,
      lines: lines.map((l) => ({
        label: l.label,
        monthly: l.monthly,
        pct: l.pct,
      })),
    });
  };

  const clearAll = () => {
    setQty({});
    setPacks({});
    setOn({});
  };
  const setCount = (id: LtdQtyId, n: number) =>
    setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(LTD_QTY[id].max, n)) }));
  const setPack = (id: LtdCreditId, n: number) =>
    setPacks((p) => ({
      ...p,
      [id]: Math.max(0, Math.min(LTD_CREDITS[id].max, Math.round(n) || 0)),
    }));

  // The page version: the modal's cards as they are (toggle, premium cards, sliders, counters and
  // the total with its Pay button), in the page's own white card. List and Bento are modal-only
  // designs, so those fall back to the cards.
  if (inline)
    return (
      <MotionConfig reducedMotion="user">
        <section
          aria-labelledby="ltd-title"
          className="rounded-[18px] bg-white shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
        >
          {/* Every group at once, no Credits / More room switch: the page scrolls. */}
          <CardsLayout
            inline
            period={period}
            setPeriod={setPeriod}
            qty={qty}
            packs={packs}
            on={on}
            setCount={setCount}
            setPack={setPack}
            toggle={(id) => setOn((o) => ({ ...o, [id]: !o[id] }))}
            count={lines.length}
            onClear={clearAll}
            dueToday={dueToday}
            saving={saving}
            then={then}
            paying={paying}
            done={done}
            onPay={() => pay()}
            onBack={() => setStage("pick")}
            onPaid={() => setDone(true)}
            onClose={onClose}
          />
        </section>
      </MotionConfig>
    );

  return (
    <MotionConfig reducedMotion="user">
      <Frame
        labelId="ltd-title"
        onClose={onClose}
        width={cn(
          design === "list" ? "max-w-[900px]" : "max-w-[980px]",
          "sleek-scroll md:rounded-[32px] md:border md:border-[#e6e8ee]",
        )}
      >
        {design === "cards" ||
        design === "cards-toggle" ||
        design === "cards-compact" ? (
          <CardsLayout
            combined={design === "cards-toggle"}
            compact={design === "cards-compact"}
            period={period}
            setPeriod={setPeriod}
            qty={qty}
            packs={packs}
            on={on}
            setCount={setCount}
            setPack={setPack}
            toggle={(id) => setOn((o) => ({ ...o, [id]: !o[id] }))}
            count={lines.length}
            onClear={clearAll}
            dueToday={dueToday}
            saving={saving}
            then={then}
            paying={paying}
            done={done}
            onPay={() => pay()}
            onBack={() => setStage("pick")}
            onPaid={() => setDone(true)}
            onClose={onClose}
          />
        ) : (
          <div
            data-fit=""
            className="grid grid-cols-[minmax(0,1fr)] gap-4 p-3 md:grid-cols-[minmax(0,1fr)_300px] md:p-4"
          >
            {paying ? (
              <section className="flex flex-col gap-4 px-2 pt-3 pb-2 md:px-3 md:pt-4">
                <header className="flex flex-col gap-2 pr-8 md:pr-0">
                  <button
                    type="button"
                    onClick={() => setStage("pick")}
                    className="flex w-fit cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#5b6473] hover:text-black"
                  >
                    <ArrowLeft className="size-3.5" />
                    Back to add-ons
                  </button>
                  <h2
                    id="ltd-title"
                    className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
                  >
                    Add a payment method
                  </h2>
                  <p className="text-[13px] leading-5 text-[#5b6473]">
                    Your lifetime deal has no card on file. This one is only
                    used for your add-ons.
                  </p>
                </header>
                <PaymentForm onDone={() => setDone(true)} />
              </section>
            ) : (
              <section className="flex flex-col gap-4 px-2 pt-3 pb-2 md:px-3 md:pt-4 short:gap-3 short:pt-2">
                <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pr-8 md:pr-0">
                  <div className="flex flex-col gap-1">
                    <h2
                      id="ltd-title"
                      className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
                    >
                      Grow your lifetime deal for half the price
                    </h2>
                    <p className="text-[14px] leading-5 text-[#5b6473]">
                      Cyber Monday:{" "}
                      <span className="font-semibold text-[#b80068]">
                        {ltdPct(LTD_DISCOUNT, period)}% off your first year
                      </span>{" "}
                      on {period} billing.
                    </p>
                  </div>
                  {/* Monthly or yearly, for everything */}
                  <PeriodToggle period={period} setPeriod={setPeriod} />
                </header>

                {design === "bento" ? (
                  <Bento
                    period={period}
                    qty={qty}
                    packs={packs}
                    on={on}
                    setCount={setCount}
                    setPack={setPack}
                    toggle={(id) => setOn((o) => ({ ...o, [id]: !o[id] }))}
                  />
                ) : (
                  <ul className="flex flex-col divide-y divide-[#eef0f3] rounded-[18px] border border-[#ececf0] bg-white">
                    {LTD_QTY_IDS.map((id) => {
                      const a = LTD_QTY[id];
                      return (
                        <Row
                          key={id}
                          icon={QTY_ICONS[id]}
                          title={a.label}
                          what={QTY_FOR[id]}
                          price={
                            <Price
                              monthly={a.monthly}
                              pct={LTD_DISCOUNT}
                              period={period}
                              suffix={qtyEach(id)}
                            />
                          }
                        >
                          <Stepper
                            label={a.label}
                            value={qty[id] ?? 0}
                            max={a.max}
                            onChange={(v) => setCount(id, v)}
                          />
                        </Row>
                      );
                    })}
                    {LTD_CREDIT_IDS.map((id) => {
                      const c = LTD_CREDITS[id];
                      const n = packs[id] ?? 0;
                      const pct = ltdTier(n)?.pct ?? 0;
                      return (
                        <Row
                          key={id}
                          icon={CREDIT_ICONS[id]}
                          title={c.label}
                          what={CREDIT_FOR[id]}
                          price={
                            <Price
                              monthly={c.monthly}
                              pct={pct}
                              period={period}
                              suffix={`per ${count(c.pack)} ${c.unit}`}
                            />
                          }
                          // Volume discount, said once and quietly.
                          note={
                            n > 0
                              ? `${ltdPct(pct, period)}% off with ${count(n * c.pack)} requests. ${tiersLine(period)}.`
                              : `${tiersLine(period)}.`
                          }
                        >
                          <Stepper
                            label={c.label}
                            value={n}
                            max={c.max}
                            onChange={(v) => setPack(id, v)}
                            editable
                          />
                        </Row>
                      );
                    })}
                    {FEATURES.map((id) => {
                      const f = FEATURE_ADDONS[id];
                      const added = Boolean(on[id]);
                      return (
                        <Row
                          key={id}
                          icon={FEATURE_ICONS[id]}
                          title={f.name}
                          what={f.pitch}
                          price={
                            <Price
                              monthly={LTD_FEATURE_MONTHLY[id]}
                              pct={LTD_FEATURE_PCT[id]}
                              period={period}
                            />
                          }
                        >
                          <button
                            type="button"
                            aria-pressed={added}
                            onClick={() =>
                              setOn((o) => ({ ...o, [id]: !added }))
                            }
                            className={cn(
                              "flex h-8 w-[104px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border text-[13px] font-semibold transition active:scale-95",
                              added
                                ? REMOVE_BUTTON
                                : "border-[#0d0f15] bg-[#0d0f15] text-white hover:bg-black",
                            )}
                          >
                            {added ? (
                              <X className="size-3.5" strokeWidth={2.5} />
                            ) : (
                              <Plus className="size-3.5" />
                            )}
                            {added ? "Remove" : "Add"}
                          </button>
                        </Row>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}

            {/* Summary. Phones: pinned to the bottom of the sheet. */}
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
                    Your add-ons are live
                  </p>
                  <p className="text-[13px] text-[#5b6473]">
                    They’re on your lifetime deal now. Pick up where you left
                    off.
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
                  <p className="flex h-8 items-center text-[16px] font-semibold text-black md:mr-9">
                    Summary
                  </p>

                  <ul className="flex min-h-[48px] flex-col pt-1 text-[13px] max-md:hidden">
                    <AnimatePresence initial={false} mode="popLayout">
                      {lines.length === 0 ? (
                        <motion.li
                          key="empty"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="text-[#848484]"
                        >
                          Pick an add-on to see your total.
                        </motion.li>
                      ) : (
                        lines.map((l) => (
                          <motion.li
                            key={l.key}
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-baseline justify-between gap-2 pb-2"
                          >
                            <span className="text-[#1f2937]">{l.label}</span>
                            <span className="shrink-0 font-medium text-black tabular-nums">
                              {money(linePrice(l))}/mo
                            </span>
                          </motion.li>
                        ))
                      )}
                    </AnimatePresence>
                  </ul>

                  <div className="mt-auto flex flex-col gap-0.5 border-t border-black/[0.06] pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[14px] font-semibold text-black">
                        {regular > 0 ? "Due today" : "Total"}
                      </span>
                      <span className="text-[26px] leading-none font-semibold tracking-[-0.02em] text-black tabular-nums">
                        {money(dueToday)}
                      </span>
                    </div>
                    {regular > 0 && (
                      <p className="text-right text-[12px] text-[#848484] tabular-nums">
                        {then}
                      </p>
                    )}
                  </div>
                  {/* One line: the saving, or how to get it */}
                  {saving > 0 && (
                    <p className="text-[13px] font-medium text-[#347452] max-md:hidden">
                      You save {money(saving)} in your first year
                    </p>
                  )}
                  {!yearly && yearlySaving > saving && (
                    <button
                      type="button"
                      onClick={() => setPeriod("yearly")}
                      className="w-fit cursor-pointer text-left text-[13px] font-medium text-[#b80068] underline underline-offset-2 max-md:hidden"
                    >
                      Save {money(yearlySaving - saving)} more with yearly
                    </button>
                  )}

                  {!paying && (
                    <button
                      type="button"
                      disabled={regular === 0}
                      onClick={() => pay()}
                      className={cn(
                        "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition disabled:cursor-default disabled:opacity-40 disabled:hover:brightness-100",
                        PINK_BUTTON,
                      )}
                    >
                      {regular > 0
                        ? `Pay ${money(dueToday)} now`
                        : "Add something to continue"}
                    </button>
                  )}
                  {!paying && lines.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="mx-auto flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#5b6473] hover:text-[#b70a0d]"
                    >
                      <X className="size-3.5" />
                      Clear all
                    </button>
                  )}
                  <p className="text-[11px] leading-4 text-[#848484] max-md:hidden">
                    Excludes VAT and sales tax.
                  </p>
                </>
              )}
            </section>
          </div>
        )}
      </Frame>
      <DesignBar choice="lifetimeModal" designs={LTD_DESIGNS} />
    </MotionConfig>
  );
}

/**
 * The second design: a bento grid. On top, set apart in a tinted panel, the three features as
 * small plan-like cards (what it does, two value props, price, one button): nobody buys a feature
 * from its name. Under them, the plain tiles for more of what they have: social accounts,
 * workspaces, team members, then API requests. A picked tile gets a filled
 * border and a check.
 */
function Bento({
  period,
  qty,
  packs,
  on,
  setCount,
  setPack,
  toggle,
}: {
  period: Period;
  qty: Partial<Record<LtdQtyId, number>>;
  packs: Partial<Record<LtdCreditId, number>>;
  on: Partial<Record<FeatureAddOnId, boolean>>;
  setCount: (id: LtdQtyId, n: number) => void;
  setPack: (id: LtdCreditId, n: number) => void;
  toggle: (id: FeatureAddOnId) => void;
}) {
  // Which premium add-on is expanded (one at a time).
  const [open, setOpen] = useState<FeatureAddOnId | null>("whiteLabel");
  const qtyTile = (id: LtdQtyId, span: string, big = false) => {
    const a = LTD_QTY[id];
    const n = qty[id] ?? 0;
    return (
      <Tile
        key={id}
        span={span}
        picked={n > 0}
        icon={QTY_ICONS[id]}
        title={a.label}
        desc={BENTO_QTY[id]}
        big={big}
      >
        <div className={cn("mt-auto flex gap-2", "items-end justify-between")}>
          <Price
            monthly={a.monthly}
            pct={LTD_DISCOUNT}
            period={period}
            suffix={qtyEach(id)}
            plain
          />
          <Stepper
            label={a.label}
            value={n}
            max={a.max}
            onChange={(v) => setCount(id, v)}
          />
        </div>
      </Tile>
    );
  };
  // Credits: a slider, because the discount depends on how many packs. The track is split into the
  // three steps so the next one is always in sight.
  const creditCard = (id: LtdCreditId) => {
    const c = LTD_CREDITS[id];
    const Icon = CREDIT_ICONS[id];
    const n = packs[id] ?? 0;
    const tier = ltdTier(n);
    const pct = ltdPct(tier?.pct ?? 0, period);
    return (
      <div
        key={id}
        className={cn(
          "relative flex flex-col gap-1.5 rounded-[18px] border-2 px-3.5 py-3 transition-colors",
          n > 0
            ? "border-[#347452] bg-[rgba(52,116,82,0.07)]"
            : "border-[#ececf0] bg-white",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col">
            <span className="flex items-center gap-2 text-[14px] font-semibold text-black">
              <Icon className="size-[18px] shrink-0" strokeWidth={1.75} />
              {c.label}
            </span>
            <span className="pl-[26px] text-[12px] whitespace-nowrap text-[#5b6473]">
              {CREDIT_FOR[id]}
            </span>
          </div>
          <span className="flex shrink-0 flex-col items-end">
            <span
              key={n}
              className="swap-in text-[14px] font-semibold text-black tabular-nums"
            >
              {n === 0 ? "None" : `+${count(n * c.pack)}`}
            </span>
            {pct > 0 && (
              <span
                key={pct}
                className="swap-in rounded-[6px] bg-[#b80068] px-1.5 py-px text-[11px] font-semibold text-white"
              >
                {pct}% off
              </span>
            )}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={CREDIT_SLIDER_MAX}
          step={1}
          value={Math.min(n, CREDIT_SLIDER_MAX)}
          aria-label={c.label}
          aria-valuetext={`${count(n * c.pack)} requests${pct ? `, ${pct}% off` : ""}`}
          onChange={(e) => setPack(id, Number(e.target.value))}
          className="ltd-range h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none"
          style={{
            background: `linear-gradient(90deg, #b80068 ${(Math.min(n, CREDIT_SLIDER_MAX) / CREDIT_SLIDER_MAX) * 100}%, #e6e8ee ${(Math.min(n, CREDIT_SLIDER_MAX) / CREDIT_SLIDER_MAX) * 100}%)`,
          }}
        />
        {/* The three steps, under the part of the track they cover */}
        <div
          className="grid text-center text-[11px] whitespace-nowrap tabular-nums"
          style={{ gridTemplateColumns: ZONE_COLUMNS }}
        >
          {LTD_TIERS.map((t) => (
            <span
              key={t.from}
              className={cn(
                "transition-colors",
                tier === t ? "font-semibold text-[#b80068]" : "text-[#9aa1ab]",
              )}
            >
              {tierRange(t)}: {ltdPct(t.pct, period)}%
            </span>
          ))}
        </div>

        <Price
          monthly={c.monthly}
          pct={pct}
          period={period}
          suffix={`per ${count(c.pack)} ${c.unit}`}
          plain
        />
      </div>
    );
  };

  // Premium add-ons as an accordion: one open at a time, White-label to start, so it's clear they
  // open. Closed, a row still says what it is and has its price and button.
  const featureRow = (id: FeatureAddOnId) => {
    const f = FEATURE_ADDONS[id];
    const copy = BENTO_FEATURES[id];
    const added = Boolean(on[id]);
    const isOpen = open === id;
    const Icon = FEATURE_ICONS[id];
    return (
      <div
        key={id}
        className={cn(
          "rounded-[16px] border-2 bg-white transition-colors",
          added
            ? "border-[#347452]"
            : "border-transparent shadow-[0_1px_2px_rgba(16,24,40,0.06)]",
        )}
      >
        <div className="flex items-center gap-3 px-3 py-2">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={`ltd-feature-${id}`}
            onClick={() => setOpen(isOpen ? null : id)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-[#fdeaf4] text-[#b80068]">
              <Icon className="size-[18px]" strokeWidth={1.75} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[15px] font-semibold text-black">
                {f.name}
              </span>
              <span className="truncate text-[12px] text-[#5b6473]">
                {copy.pitch}
              </span>
            </span>
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-[#848484] transition-transform",
                isOpen && "rotate-180",
              )}
            />
          </button>
          <Price
            monthly={LTD_FEATURE_MONTHLY[id]}
            pct={LTD_FEATURE_PCT[id]}
            period={period}
            plain
          />
          <button
            type="button"
            aria-pressed={added}
            onClick={() => toggle(id)}
            className={cn(
              "flex h-8 w-[84px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border text-[13px] font-semibold transition active:scale-95",
              added
                ? REMOVE_BUTTON
                : "border-[#0d0f15] bg-[#0d0f15] text-white hover:bg-black",
            )}
          >
            {added ? (
              <X className="size-3.5" strokeWidth={2.5} />
            ) : (
              <Plus className="size-3.5" />
            )}
            {added ? "Remove" : "Add"}
          </button>
        </div>
        {isOpen && (
          <ul
            id={`ltd-feature-${id}`}
            className="swap-in grid gap-x-4 gap-y-1 px-3 pb-3 pl-[60px] text-[12px] leading-[17px] text-[#1f2937] sm:grid-cols-2"
          >
            {[...copy.bullets, f.bullets[2]].map((b) => (
              <li key={b} className="flex items-start gap-1.5">
                <Check
                  className="mt-0.5 size-3 shrink-0 text-[#347452]"
                  strokeWidth={3}
                />
                {b}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {/* New features, set apart: they're a different kind of purchase from "more of what you have" */}
      <div className="flex flex-col gap-2 rounded-[22px] border border-[#f6d5e6] bg-[#fdf3f8] p-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1">
          <span className="rounded-[8px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-1.5 py-0.5 text-[11px] font-semibold text-white italic">
            New for you
          </span>
          <span className="text-[14px] font-semibold text-black">
            Premium add-ons
          </span>
        </div>
        {featureRow("whiteLabel")}
        {featureRow("listening")}
        {featureRow("sso")}
      </div>

      {/* More of what they already have */}
      <div className="flex flex-col gap-2">
        <p className="px-1 text-[14px] font-semibold text-black">More room</p>
        <div className="grid grid-cols-6 gap-2">
          {LTD_QTY_IDS.map((id) =>
            qtyTile(id, "col-span-3 sm:col-span-3 lg:col-span-3"),
          )}
        </div>
      </div>

      {/* Credits, on their own: the discount grows with the packs */}
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap items-baseline gap-x-2 px-1">
          <span className="text-[14px] font-semibold text-black">Credits</span>
          <span className="text-[12px] font-medium text-[#ad3a7b]">
            Add more requests, save up to {ltdPct(LTD_DISCOUNT, period)}%
          </span>
        </p>
        {creditCard("api")}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Third design: cards, in the style of the other upgrade modals         */
/* ------------------------------------------------------------------ */

// Premium add-ons as plan cards (name, discount chip, big price, one button, what you get), then
// smaller cards for more room, then the credits with a slider split into its three discount zones.
// Card rows scroll sideways, with a shadow on the edge that has more. The total and the pay button
// sit in a bar pinned to the bottom, so the cards get the full width.

const DARK_BUTTON = "bg-[#111] text-white hover:bg-black";
/** An added add-on's button: "✕ Remove". The card's green border already says it's added. */
const REMOVE_BUTTON =
  "border-[#d9dde3] bg-white text-[#1f2937] hover:border-[#e3a5a6] hover:text-[#b70a0d]";
// The slider's three zones, lightest to deepest: the further along, the bigger the discount.
const ZONE = ["#f3b7d6", "#d9589c", "#98085a"];

function CardsLayout({
  combined,
  compact,
  inline,
  period,
  setPeriod,
  qty,
  packs,
  on,
  setCount,
  setPack,
  toggle,
  count: picked,
  onClear,
  dueToday,
  saving,
  then,
  paying,
  done,
  onPay,
  onBack,
  onPaid,
  onClose,
}: {
  /** Credits and more room share one section, switched with a toggle. */
  combined?: boolean;
  /** Credits and more room both showing, tightened so the whole modal fits one screen. */
  compact?: boolean;
  /** A section of the Billing & Plan page: a section heading in place of the modal's headline. */
  inline?: boolean;
  period: Period;
  setPeriod: (p: Period) => void;
  qty: Partial<Record<LtdQtyId, number>>;
  packs: Partial<Record<LtdCreditId, number>>;
  on: Partial<Record<FeatureAddOnId, boolean>>;
  setCount: (id: LtdQtyId, n: number) => void;
  setPack: (id: LtdCreditId, n: number) => void;
  toggle: (id: FeatureAddOnId) => void;
  /** How many add-ons are picked. */
  count: number;
  onClear: () => void;
  dueToday: number;
  saving: number;
  /** "then $44.50/month · features renew at $1,188/year" */
  then: string;
  paying: boolean;
  done: boolean;
  onPay: () => void;
  onBack: () => void;
  onPaid: () => void;
  onClose: () => void;
}) {
  const yearly = period === "yearly";
  // What this billing period takes off everything that isn't a credit pack.
  const off = ltdPct(LTD_DISCOUNT, period);
  const roomSub = `${off}% off your first year`;
  // The combined design shows credits or more room, one at a time.
  // Opens on more room (their limits); on credits when a credit pack is what opened it.
  const [tab, setTab] = useState<"credits" | "room">(() =>
    Object.values(packs).some((n) => (n ?? 0) > 0) ? "credits" : "room",
  );

  if (done)
    return (
      <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
        <CircleCheck className="size-12 text-[#347452]" strokeWidth={1.75} />
        <h2
          id="ltd-title"
          className="text-[24px] font-semibold tracking-[-0.03em] text-black"
        >
          Your add-ons are live
        </h2>
        <p className="text-[14px] text-[#5b6473]">
          They’re on your lifetime deal now. Pick up where you left off.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-2 h-11 cursor-pointer rounded-full bg-[#1d6fdf] px-10 text-[15px] font-medium text-white transition hover:bg-[#185fc0]"
        >
          Done
        </button>
      </div>
    );

  const creditCards = (
    <>
      {LTD_CREDIT_IDS.map((id) => {
        const c = LTD_CREDITS[id];
        const n = packs[id] ?? 0;
        // Nothing added yet: show what the first pack costs, so the discount is there from the start.
        const pct = (ltdTier(n) ?? LTD_TIERS[0]).pct;
        // The same tier, as this billing period's rate.
        const shown = ltdPct(pct, period);
        // How far the next, bigger discount is.
        const next = LTD_TIERS.find((t) => t.from > Math.max(n, 1));
        const nudge =
          n === 0
            ? `${shown}% off from your first ${count(c.pack)}`
            : next
              ? `${count((next.from - n) * c.pack)} more requests for ${ltdPct(next.pct, period)}% off`
              : "Biggest discount unlocked";
        return (
          <article
            key={id}
            className={cn(
              "flex flex-col rounded-[20px] transition-colors",
              compact ? "gap-2 px-4 py-3" : "gap-3 p-4 short:gap-2 short:py-3",
              n > 0
                ? "border-2 border-[#347452] bg-[#f1f7f3]"
                : "border border-[#e6e8ee] bg-[#f7f7f7]",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h3 className="text-[16px] font-bold text-black">{c.label}</h3>
                <p className="text-[13px] text-[#707070]">{CREDIT_FOR[id]}</p>
              </div>
              <p className="flex shrink-0 flex-col items-end">
                <span
                  key={n}
                  className="swap-in text-[16px] font-bold text-black tabular-nums"
                >
                  {count(n * c.pack)} requests
                </span>
                <span className="text-[12px] text-[#707070] tabular-nums">
                  {compact ? (
                    // One screen: the price sits here, so the row under the slider can go.
                    <>
                      {shown > 0 && (
                        <span className="mr-1 font-semibold text-[#0061a2]">
                          -{shown}%
                        </span>
                      )}
                      <span className="font-semibold text-black">
                        {money(after(c.monthly, pct, period))}
                      </span>
                      /mo per {count(c.pack)} {c.unit}
                    </>
                  ) : (
                    "a month, on top of your deal"
                  )}
                </span>
              </p>
            </div>
            <ZoneSlider
              period={period}
              compact={compact}
              label={c.label}
              value={n}
              onChange={(v) => setPack(id, v)}
            />
            <p
              className={cn(
                "flex items-baseline justify-between gap-2 text-[13px] text-[#707070]",
                compact && "hidden",
              )}
            >
              <span className="flex items-baseline gap-1">
                {shown > 0 && (
                  <s className="font-medium text-[rgba(183,10,13,0.5)] tabular-nums">
                    ${c.monthly}
                  </s>
                )}
                <span
                  key={pct}
                  className="swap-in text-[18px] leading-none font-bold text-black tabular-nums"
                >
                  {money(after(c.monthly, pct, period))}
                </span>
                /mo per {count(c.pack)} requests
              </span>
              {off > 0 && (
                <span
                  key={nudge}
                  className="swap-in text-right text-[12px] font-medium text-[#b80068]"
                >
                  {nudge}
                </span>
              )}
            </p>
          </article>
        );
      })}
    </>
  );
  const roomCards = (
    <>
      {LTD_QTY_IDS.map((id) => {
        const a = LTD_QTY[id];
        const n = qty[id] ?? 0;
        if (compact)
          // One screen: name and price on one row, what they'd have and the counter under it.
          return (
            <article
              key={id}
              className={cn(
                "flex flex-col gap-1.5 rounded-[18px] px-3.5 py-3 transition-colors",
                n > 0
                  ? "border-2 border-[#347452] bg-[#f1f7f3]"
                  : "border border-[#e6e8ee] bg-[#f7f7f7]",
              )}
            >
              <div className="flex flex-col">
                <h3 className="text-[15px] font-bold whitespace-nowrap text-black">
                  {a.label}
                </h3>
                <p className="text-[12px] whitespace-nowrap text-[#707070] tabular-nums">
                  <span className="font-semibold text-black">
                    {money(after(a.monthly, LTD_DISCOUNT, period))}
                  </span>
                  /mo {qtyEach(id)}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#707070] tabular-nums">
                  {qtyTotal(id, 0)}
                  {n > 0 ? (
                    <span
                      key={n}
                      className="swap-in ml-1.5 inline-block font-semibold text-[#347452]"
                    >
                      {" "}
                      → {qtyTotal(id, n)}
                    </span>
                  ) : (
                    " now"
                  )}
                </span>
                <Stepper
                  label={a.label}
                  value={n}
                  max={a.max}
                  onChange={(v) => setCount(id, v)}
                />
              </div>
            </article>
          );
        return (
          <article
            key={id}
            className={cn(
              "flex flex-col rounded-[20px] transition-colors",
              compact ? "gap-2 px-4 py-3" : "gap-3 p-4 short:gap-2 short:py-3",
              n > 0
                ? "border-2 border-[#347452] bg-[#f1f7f3]"
                : "border border-[#e6e8ee] bg-[#f7f7f7]",
            )}
          >
            <div className="flex flex-col gap-0.5">
              <h3 className="text-[16px] font-bold text-black">{a.label}</h3>
              <p className="text-[13px] text-[#707070]">
                {qtyTotal(id, 0)} in your plan
                {n > 0 && (
                  <span
                    key={n}
                    className="swap-in ml-1.5 inline-block font-semibold text-[#347452]"
                  >
                    {" "}
                    → {qtyTotal(id, n)}
                  </span>
                )}
              </p>
            </div>
            {/* Price on its own line, the counter under it: the cards are narrow */}
            <div className="mt-auto flex flex-col gap-2.5 short:gap-1.5">
              <p className="flex h-[26px] items-baseline gap-1 whitespace-nowrap">
                {off > 0 && (
                  <s className="text-[13px] font-medium text-[rgba(183,10,13,0.5)] tabular-nums">
                    {money(a.monthly)}
                  </s>
                )}
                <span className="text-[22px] leading-none font-bold tracking-[-0.02em] text-black tabular-nums">
                  {money(after(a.monthly, LTD_DISCOUNT, period))}
                </span>
                <span className="text-[12px] font-medium text-[#848484]">
                  /mo {qtyEach(id)}
                </span>
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#848484]">
                  {a.pack ? `${a.pack}${a.unit ?? ""} steps` : ""}
                </span>
                <Stepper
                  label={a.label}
                  value={n}
                  max={a.max}
                  onChange={(v) => setCount(id, v)}
                />
              </div>
            </div>
          </article>
        );
      })}
    </>
  );

  return (
    <div className="flex flex-col" data-fit={inline ? undefined : ""}>
      {paying ? (
        <section className="mx-auto flex w-full max-w-[560px] flex-col gap-4 px-5 pt-6 pb-5">
          <header className="flex flex-col gap-2 pr-8">
            <button
              type="button"
              onClick={onBack}
              className="flex w-fit cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#5b6473] hover:text-black"
            >
              <ArrowLeft className="size-3.5" />
              Back to add-ons
            </button>
            <h2
              id="ltd-title"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
            >
              Add a payment method
            </h2>
            <p className="text-[13px] leading-5 text-[#5b6473]">
              Your lifetime deal has no card on file. This one is only used for
              your add-ons.
            </p>
          </header>
          <PaymentForm onDone={onPaid} />
        </section>
      ) : (
        <div
          className={cn(
            "flex flex-col px-5 md:px-8",
            compact
              ? "gap-4 pt-5 pb-4 short:gap-3 short:pt-4 short:pb-3"
              : "gap-6 pt-6 pb-6 short:gap-4 short:pt-4 short:pb-4",
          )}
        >
          {inline ? (
            // On the Billing & Plan page: a section heading, with the toggle on the right.
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <h2
                  id="ltd-title"
                  className="flex flex-wrap items-center gap-2 text-[20px] font-semibold tracking-[-0.02em] text-black"
                >
                  Add-ons
                  <span className="rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2.5 py-1 text-[12px] font-semibold tracking-normal text-white italic">
                    Cyber Monday · up to {LTD_DISCOUNT}% off your first year
                  </span>
                </h2>
                <p className="text-[13px] text-[#707070]">
                  Billed on their own. Your lifetime deal stays as it is, and
                  you can remove them any time.
                </p>
              </div>
              <PeriodToggle period={period} setPeriod={setPeriod} />
            </header>
          ) : (
            <header className="flex flex-col items-center gap-2.5 px-6 text-center short:gap-1.5">
              <span className="rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2.5 py-1 text-[12px] font-semibold text-white italic shorter:hidden">
                Cyber Monday · for Lifetime Deal members
              </span>
              <h2
                id="ltd-title"
                className="text-[24px] leading-[1.15] font-semibold tracking-[-0.03em] text-black md:text-[30px] short:text-[24px]"
              >
                Grow your lifetime deal{" "}
                <span className="bg-gradient-to-r from-[#950054] to-[#ee0086] bg-clip-text text-transparent">
                  for half the price.
                </span>
              </h2>
              {/* Monthly or yearly, for everything */}
              <PeriodToggle period={period} setPeriod={setPeriod} />
            </header>
          )}

          {/* On the Billing & Plan page, more room comes first: it's what they came to look at. */}
          {inline && (
            <CardsSection title="Raise your plan limits" sub={roomSub} cols={4}>
              {roomCards}
            </CardsSection>
          )}

          {/* Premium add-ons: plan cards */}
          <CardsSection
            title="Premium add-ons"
            sub={compact ? "" : "New features for your account"}
            cols={3}
          >
            {FEATURES.map((id) => {
              const f = FEATURE_ADDONS[id];
              const copy = BENTO_FEATURES[id];
              const added = Boolean(on[id]);
              // Each add-on's own discount (Social listening has none).
              const featureOff = ltdPct(LTD_FEATURE_PCT[id], period);
              const featurePrice = after(
                LTD_FEATURE_MONTHLY[id],
                LTD_FEATURE_PCT[id],
                period,
              );
              return (
                <article
                  key={id}
                  className={cn(
                    "relative flex flex-col rounded-[24px] transition-colors",
                    compact
                      ? "gap-2.5 px-5 py-4 short:gap-2 short:py-3"
                      : "gap-3.5 p-5 short:gap-2 short:py-3.5",
                    added
                      ? "border-2 border-[#347452] bg-[#f1f7f3]"
                      : "border border-[#e6e8ee] bg-[#f7f7f7]",
                  )}
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[18px] font-bold text-black">
                        {f.name}
                      </h3>
                      {featureOff > 0 && (
                        <span className="rounded-[8px] bg-[rgba(159,212,248,0.3)] px-2 py-1 text-[11px] leading-none font-semibold text-[#0061a2] italic">
                          -{featureOff}%
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-[#707070]">{copy.pitch}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="flex h-9 items-baseline gap-1.5">
                      {featureOff > 0 && (
                        <s className="text-[16px] font-medium text-[rgba(183,10,13,0.5)] tabular-nums">
                          ${LTD_FEATURE_MONTHLY[id]}
                        </s>
                      )}
                      <span
                        key={period}
                        className="swap-in text-[34px] leading-none font-bold tracking-[-0.03em] text-black tabular-nums"
                      >
                        {money(featurePrice)}
                      </span>
                      <span className="text-[14px] font-medium text-[#848484]">
                        /month
                      </span>
                    </p>
                    <p className="text-[13px] text-[#707070]">
                      {featureOff === 0
                        ? yearly
                          ? `${money(featurePrice * 12)} billed yearly`
                          : "Billed monthly"
                        : yearly
                          ? `${money(featurePrice * 12)} for your first year`
                          : `${money(featurePrice)} a month for your first year`}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={added}
                    onClick={() => toggle(id)}
                    className={cn(
                      "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium transition short:h-10",
                      added ? cn("border", REMOVE_BUTTON) : DARK_BUTTON,
                    )}
                  >
                    {added ? (
                      <X className="size-4" strokeWidth={2.5} />
                    ) : (
                      <Plus className="size-4" />
                    )}
                    {added ? "Remove" : `Add ${f.name.replace(" (SAML)", "")}`}
                  </button>
                </article>
              );
            })}
          </CardsSection>

          {compact ? (
            // Credits and more room together, no switch and nothing to scroll
            <section className="flex flex-col gap-2.5 short:gap-2">
              <div className="flex flex-col">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-black">
                  API requests and plan limits
                </h3>
                <p className="text-[13px] text-[#707070] short:hidden">
                  Credits get cheaper with every step. Everything else is {off}%
                  off your first year.
                </p>
              </div>
              <div className="grid gap-3">{creditCards}</div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {roomCards}
              </div>
            </section>
          ) : combined ? (
            // One section, switched: credits or more room
            <CardsSection
              title={
                tab === "credits"
                  ? "Buy API requests"
                  : "Raise your plan limits"
              }
              sub={
                tab === "credits"
                  ? "Each step is 1,000 requests. The more you add, the bigger your discount"
                  : `Accounts, workspaces, team members and storage. ${roomSub}`
              }
              grid={tab === "credits"}
              cols={tab === "room" ? 4 : undefined}
              swap={{ key: tab, from: tab === "credits" ? 1 : -1 }}
              aside={
                <div
                  role="tablist"
                  aria-label="Plan limits or API requests"
                  className="flex rounded-full bg-black/[0.06] p-0.5 text-[13px] font-medium"
                >
                  {(
                    [
                      [
                        "room",
                        "Plan limits",
                        LTD_QTY_IDS.filter((id) => (qty[id] ?? 0) > 0).length,
                      ],
                      [
                        "credits",
                        "API requests",
                        LTD_CREDIT_IDS.filter((id) => (packs[id] ?? 0) > 0)
                          .length,
                      ],
                    ] as const
                  ).map(([id, label, n]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={tab === id}
                      onClick={() => setTab(id)}
                      className={cn(
                        "flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 transition",
                        tab === id
                          ? "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                          : "text-[#5b6473] hover:text-black",
                      )}
                    >
                      {label}
                      {n > 0 && (
                        <span className="flex size-[18px] items-center justify-center rounded-full bg-[#347452] text-[11px] font-semibold text-white">
                          {n}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              }
            >
              {tab === "credits" ? creditCards : roomCards}
            </CardsSection>
          ) : (
            <>
              {/* Credits: sliders split into their discount zones */}
              <CardsSection
                title="Buy API requests"
                sub="Each step is 1,000 requests. The more you add, the bigger your discount"
                grid
              >
                {creditCards}
              </CardsSection>

              {/* More room: smaller cards (already at the top on the page version) */}
              {!inline && (
                <CardsSection
                  title="Raise your plan limits"
                  sub={roomSub}
                  cols={4}
                >
                  {roomCards}
                </CardsSection>
              )}
            </>
          )}
        </div>
      )}

      {/* Total and pay, pinned under the cards */}
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-b-[inherit] border-t border-[#e6e8ee] bg-white/95 px-5 py-3 backdrop-blur md:px-8 short:py-2.5">
        {picked === 0 ? (
          <p className="text-[14px] text-[#707070]">
            Pick an add-on to see your total.
          </p>
        ) : (
          <div className="flex flex-col">
            <p className="flex items-baseline gap-2">
              <span className="text-[13px] font-medium text-[#707070]">
                Due today
              </span>
              <span
                key={dueToday}
                className="swap-in text-[24px] leading-none font-bold tracking-[-0.02em] text-black tabular-nums"
              >
                {money(dueToday)}
              </span>
              {saving > 0 && (
                <span className="text-shimmer text-[13px] font-semibold">
                  save {money(saving)} in your first year
                </span>
              )}
            </p>
            {then && (
              <p className="text-[12px] text-[#848484] tabular-nums">
                {then.replace(/^t/, "T").replace(/^f/, "F")}
              </p>
            )}
          </div>
        )}
        {!paying && (
          <div className="flex items-center gap-4 max-sm:w-full max-sm:flex-col-reverse max-sm:gap-2">
            {picked > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#5b6473] hover:text-[#b70a0d]"
              >
                <X className="size-3.5" />
                Clear all
              </button>
            )}
            <button
              type="button"
              disabled={picked === 0}
              onClick={onPay}
              className={cn(
                "flex h-11 min-w-[220px] cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium transition disabled:cursor-default disabled:opacity-40 disabled:hover:brightness-100 max-sm:w-full",
                PINK_BUTTON,
              )}
            >
              {picked > 0
                ? `Pay ${money(dueToday)} now`
                : "Add something to continue"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** A titled row of cards. It scrolls sideways when the cards don't fit, with a shadow and an arrow on the side that has more. */
/** A row of cards: columns on desktop, a sideways-scrolling row on phones. */
const PHONE_ROW =
  "-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] max-md:[&>*]:shrink-0 max-md:[&>*]:snap-start md:mx-0 md:grid md:gap-4 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden";

function CardsSection({
  title,
  sub,
  aside,
  grid,
  cols,
  swap,
  children,
}: {
  title: string;
  sub: string;
  aside?: React.ReactNode;
  /** Two equal columns instead of a scrolling row (the credit sliders need the width). */
  grid?: boolean;
  /** Equal columns, no scrolling (three premium cards, four for more room). */
  cols?: 3 | 4;
  /** When this changes, the cards slide in from that side (the credits / more room switch). */
  swap?: { key: string; from: 1 | -1 };
  children: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const measure = () => {
    const el = track.current;
    if (!el) return;
    setMore({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  };
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const nudge = (dir: 1 | -1) =>
    track.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  // The new set of cards slides in from the side its tab is on, while the heading cross-fades.
  const enter = swap
    ? {
        initial: { opacity: 0, x: swap.from * 28 },
        animate: { opacity: 1, x: 0 },
        transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const },
      }
    : {};
  // The row can change with the swap, so the scroll shadows are measured again.
  useEffect(() => {
    measure();
  }, [swap?.key]);

  return (
    <section className="flex flex-col gap-3 short:gap-2">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div key={swap?.key} className={cn("flex flex-col", swap && "swap-in")}>
          <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-black">
            {title}
          </h3>
          {sub && (
            <p className="text-[13px] text-[#707070] shorter:hidden">{sub}</p>
          )}
        </div>
        {aside}
      </div>
      {cols ? (
        <motion.div
          key={swap?.key}
          {...enter}
          // Phones: one row that scrolls sideways, with the next card peeking in.
          className={cn(
            PHONE_ROW,
            cols === 4
              ? "max-md:[&>*]:w-[62%] md:grid-cols-4"
              : "max-md:[&>*]:w-[80%] md:grid-cols-3",
          )}
        >
          {children}
        </motion.div>
      ) : grid ? (
        <motion.div
          key={swap?.key}
          {...enter}
          className={cn(
            PHONE_ROW,
            // Two sliders side by side; one takes the full width.
            LTD_CREDIT_IDS.length > 1
              ? "max-md:[&>*]:w-[88%] md:grid-cols-2"
              : "max-md:[&>*]:w-full md:grid-cols-1",
          )}
        >
          {children}
        </motion.div>
      ) : (
        <motion.div key={swap?.key} {...enter} className="relative">
          <div
            ref={track}
            onScroll={measure}
            className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {children}
          </div>
          {/* Scroll shadows: only on a side that has more cards */}
          {(["left", "right"] as const).map((side) => (
            <span
              key={side}
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 w-16 transition-opacity duration-300",
                side === "left"
                  ? "left-0 bg-gradient-to-r"
                  : "right-0 bg-gradient-to-l",
                "from-white via-white/70 to-transparent",
                more[side] ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
          {more.left && (
            <button
              type="button"
              aria-label="Previous"
              onClick={() => nudge(-1)}
              className="absolute top-1/2 left-1 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#e6e8ee] bg-white text-black shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition hover:bg-[#f7f7f7]"
            >
              <ChevronLeft className="size-4" />
            </button>
          )}
          {more.right && (
            <button
              type="button"
              aria-label="Next"
              onClick={() => nudge(1)}
              className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#e6e8ee] bg-white text-black shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition hover:bg-[#f7f7f7]"
            >
              <ChevronRight className="size-4" />
            </button>
          )}
        </motion.div>
      )}
    </section>
  );
}

/**
 * The credit slider, with its track split into the three discount zones: each zone is labelled
 * with its discount above and its pack range below, and gets deeper in colour as the discount
 * grows. Zones light up as the thumb passes into them.
 */
function ZoneSlider({
  label,
  value,
  onChange,
  period,
}: {
  /** Monthly billing has its own, smaller rates. */
  period: Period;
  label: string;
  value: number;
  onChange: (n: number) => void;
  /** Kept for callers; the slider is the same size in every design. */
  compact?: boolean;
}) {
  const v = Math.min(value, CREDIT_SLIDER_MAX);
  const tier = ltdTier(v);
  const at = v / CREDIT_SLIDER_MAX;
  return (
    <div className="flex flex-col gap-1">
      {/* The discount they're on, riding above the thumb */}
      <div className="relative h-5">
        <span
          className={cn(
            "absolute top-0 -translate-x-1/2 rounded-full px-2 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap transition-[left] duration-150",
            tier
              ? "bg-gradient-to-r from-[#950054] to-[#ee0086] text-white italic shadow-[0_2px_6px_rgba(184,0,104,0.3)]"
              : "bg-[#ececec] text-[#707070]",
          )}
          style={{
            // Follows the thumb (18px wide), kept inside the card at both ends.
            left: `clamp(44px, calc(${at * 100}% + ${9 - at * 18}px), calc(100% - 44px))`,
          }}
        >
          {tier
            ? `${ltdPct(tier.pct, period)}% off`
            : `Save ${ltdPct(LTD_TIERS[0].pct, period)}–${ltdPct(LTD_TIERS[LTD_TIERS.length - 1].pct, period)}%`}
        </span>
      </div>
      <div className="relative h-5">
        {/* The zones */}
        <div
          className="absolute inset-x-0 top-1/2 grid h-2.5 -translate-y-1/2 gap-1"
          style={{ gridTemplateColumns: ZONE_COLUMNS }}
        >
          {LTD_TIERS.map((t, i) => {
            // How much of this zone the thumb has covered.
            const span = (t.to ?? CREDIT_SLIDER_MAX) - t.from + 1;
            const filled = Math.max(0, Math.min(1, (v - t.from + 1) / span));
            return (
              <span
                key={t.from}
                className="relative overflow-hidden rounded-full"
                style={{ background: `${ZONE[i]}40` }}
              >
                <span
                  className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-150"
                  style={{ width: `${filled * 100}%`, background: ZONE[i] }}
                />
              </span>
            );
          })}
        </div>
        <input
          type="range"
          min={0}
          max={CREDIT_SLIDER_MAX}
          step={1}
          value={v}
          aria-label={label}
          aria-valuetext={`${count(v * 1000)} requests${tier ? `, ${ltdPct(tier.pct, period)}% off` : ""}`}
          onChange={(e) => onChange(Number(e.target.value))}
          className="ltd-range absolute inset-0 w-full cursor-pointer appearance-none bg-transparent outline-none"
        />
      </div>
      {/* Each zone: its packs and what it takes off */}
      <div
        className="grid gap-1 text-center text-[11px] whitespace-nowrap tabular-nums"
        style={{ gridTemplateColumns: ZONE_COLUMNS }}
      >
        {LTD_TIERS.map((t) => (
          <span
            key={t.from}
            className="transition-colors"
            style={{
              color: tier === t ? ZONE[2] : "#9a9a9a",
              fontWeight: tier === t ? 600 : 400,
            }}
          >
            {tierRange(t)} · {ltdPct(t.pct, period)}%
          </span>
        ))}
      </div>
    </div>
  );
}

function Tile({
  span,
  picked,
  icon: Icon,
  title,
  desc,
  big,
  children,
}: {
  span: string;
  picked: boolean;
  icon: LucideIcon;
  title: string;
  /** Two or three words on what it's for. */
  desc?: string;
  big?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col gap-1.5 rounded-[18px] border-2 p-3.5 transition-colors",
        big && "min-h-[132px]",
        span,
        picked
          ? "border-[#347452] bg-[rgba(52,116,82,0.07)]"
          : "border-[#ececf0] bg-white",
      )}
    >
      {picked && (
        <span className="swap-in absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-[#347452] text-white">
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}
      <span
        className={cn(
          "flex items-center gap-2 pr-6 font-semibold whitespace-nowrap text-black",
          big ? "text-[17px]" : "text-[14px]",
        )}
      >
        <Icon
          className={cn("shrink-0", big ? "size-5" : "size-[18px]")}
          strokeWidth={1.75}
        />
        {title}
      </span>
      {desc && (
        <span className="-mt-1 pl-[26px] text-[12px] text-[#5b6473]">
          {desc}
        </span>
      )}
      {children}
    </div>
  );
}

/** Monthly or yearly, for the feature add-ons: yearly takes the Black Friday discount. */
function PeriodToggle({
  period,
  setPeriod,
  pct = LTD_DISCOUNT,
}: {
  period: Period;
  setPeriod: (p: Period) => void;
  /** The yearly discount of what's being priced: no badges when it has none (Social listening). */
  pct?: number;
}) {
  // The upgrade modals' billing toggle (GateUpgrade → BillingToggle), with the two periods
  // add-ons are billed on.
  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      className="flex w-fit rounded-full border border-[#dfe3e8] bg-[#f3f4f6] p-0.5"
    >
      {(["monthly", "yearly"] as Period[]).map((p) => (
        <button
          key={p}
          type="button"
          role="radio"
          aria-checked={period === p}
          onClick={() => setPeriod(p)}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors",
            period === p
              ? "bg-white text-[#1d6fdf] shadow-[0px_2px_4px_rgba(16,24,40,0.08)]"
              : "text-[#5b6473] hover:bg-white/60",
          )}
        >
          {p === "monthly" ? "Monthly" : "Yearly"}
          {ltdPct(pct, p) > 0 && (
            <span
              className={cn(
                "rounded-[8px] px-1.5 py-0.5 text-[11px] font-semibold italic",
                // Yearly, the bigger one, in magenta; monthly in blue, like the other toggles.
                p === "yearly"
                  ? "bg-gradient-to-r from-[#950054] to-[#ee0086] text-white"
                  : "bg-gradient-to-r from-[#0099ff] to-[#086eb1] text-white",
              )}
            >
              -{ltdPct(pct, p)}%
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/** One add-on: icon, name and what it's for, its price, and its control on the right. */
function Row({
  icon: Icon,
  title,
  what,
  price,
  note,
  children,
}: {
  icon: LucideIcon;
  title: string;
  what: string;
  price: React.ReactNode;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 px-3.5 py-2.5 short:py-1.5">
      <Icon
        className="size-[18px] shrink-0 text-[#0d0f15]"
        strokeWidth={1.75}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[14px] font-semibold text-black">{title}</span>
          <span className="text-[12px] text-[#848484]">{what}</span>
        </span>
        {price}
        {note && (
          <span className="text-[11px] leading-4 text-[#848484] shorter:hidden">
            {note}
          </span>
        )}
      </div>
      {children}
    </li>
  );
}

/** − n +, with the count typed directly when `editable` (credit packs can go high). */
function Stepper({
  label,
  value,
  max,
  onChange,
  editable,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (n: number) => void;
  editable?: boolean;
}) {
  const button =
    "flex size-8 cursor-pointer items-center justify-center rounded-full border transition active:scale-90 disabled:cursor-default disabled:opacity-40 disabled:active:scale-100";
  return (
    <div
      className="flex shrink-0 items-center gap-1.5"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        aria-label={`Fewer ${label.toLowerCase()}`}
        disabled={value === 0}
        onClick={() => onChange(value - 1)}
        className={cn(
          button,
          "border-[#e6e8ee] bg-white text-[#5b6473] hover:border-[#c9ced6]",
        )}
      >
        <Minus className="size-3.5" />
      </button>
      {editable ? (
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          onFocus={(e) => e.target.select()}
          className="h-9 w-12 [appearance:textfield] rounded-[10px] border border-[#e6e8ee] bg-white text-center text-[14px] font-semibold text-black tabular-nums outline-none focus:border-[#1d6fdf] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      ) : (
        <span
          className="w-8 text-center text-[14px] font-semibold text-black tabular-nums"
          aria-live="polite"
        >
          <span key={value} className="swap-in inline-block">
            {value}
          </span>
        </span>
      )}
      <button
        type="button"
        aria-label={`More ${label.toLowerCase()}`}
        disabled={value === max}
        onClick={() => onChange(value + 1)}
        className={cn(
          button,
          "border-[#0d0f15] bg-[#0d0f15] text-white hover:bg-black",
        )}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

/** "$2.50/mo per account", with the regular price struck through when a discount applies. */
function Price({
  monthly,
  pct,
  period,
  suffix,
  plain,
}: {
  monthly: number;
  pct: number;
  period: Period;
  suffix?: string;
  /** No crossed-out regular price (the header already says it's discounted). */
  plain?: boolean;
}) {
  const off = ltdPct(pct, period) > 0 && !plain;
  return (
    <span className="flex flex-wrap items-baseline gap-x-1.5 text-[13px] text-[#5b6473] tabular-nums">
      <span
        key={`${period}-${pct}`}
        className="swap-in inline-block font-medium text-[#1f2937]"
      >
        {money(after(monthly, pct, period))}/mo
      </span>
      {off && <s className="text-[#9aa1ab]">{money(monthly)}</s>}
      {suffix && <span className="whitespace-nowrap">{suffix}</span>}
    </span>
  );
}
