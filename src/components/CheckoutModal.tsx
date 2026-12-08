"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  CalendarDays,
  CircleCheck,
  CreditCard,
  Gift,
  Headphones,
  Lock,
  ShieldCheck,
} from "lucide-react";

import { usePathname } from "next/navigation";

import { ModalFrame } from "@/components/dashboard/trial/UpgradeModals";
import { Celebration, UpgradedModal } from "@/components/UpgradedModal";
import { isPaid, useVariants } from "@/lib/variants";
import {
  CHECKOUT_PLANS,
  PERIOD_MONTHS,
  closeCheckout,
  useCheckout,
  type CheckoutPeriod,
  isAddOnsCheckout,
  type AddOnsCheckoutRequest,
  type PlanCheckoutRequest,
} from "@/lib/checkout";
import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";
import { ltdPct } from "@/components/dashboard/bf/segments";

// Checkout modal from Figma (59441:398577): order summary on the left, Paddle-style payment
// form on the right. A prototype: nothing is charged and nothing leaves the page; "Subscribe
// now" shows a confirmation.

const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// Monthly prices round up to whole dollars ($41.40 → $42); amounts charged keep their cents.
const perMonthLabel = (n: number) => `$${Math.ceil(n)}`;

const PERIOD_NOUN: Record<CheckoutPeriod, string> = {
  monthly: "month",
  quarterly: "quarter",
  yearly: "year",
};
const PERIOD_ADJ: Record<CheckoutPeriod, string> = {
  monthly: "monthly",
  quarterly: "quarterly",
  yearly: "yearly",
};

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "India",
  "Pakistan",
  "Other",
];

type Method = "card" | "paypal" | "apple" | "google";

/** Renders the open checkout, if any. Lives in the root layout. */
export default function CheckoutHost() {
  const req = useCheckout();
  const { user } = useVariants();
  const inApp = usePathname()?.startsWith("/dashboard");
  if (!req) return null;
  // A basket of add-ons (Lifetime Deal): the same checkout, with the add-ons as its lines.
  if (isAddOnsCheckout(req))
    return <AddOnsCheckout key={req.lines.length} req={req} />;
  // Paid members have a card on file: in the app, an upgrade goes through at once and is
  // celebrated instead (churned and past-due members, whose card just failed, and trials still
  // check out).
  if (
    inApp &&
    (isPaid(user.plan) ||
      user.plan === "api" ||
      user.plan.startsWith("classic-")) &&
    user.status !== "churned" &&
    user.status !== "past-due"
  )
    return <UpgradedModal key={`${req.plan}-${req.period}`} req={req} />;
  // Re-keyed per request so each opening starts fresh.
  return <CheckoutModal key={`${req.plan}-${req.period}`} req={req} />;
}

function CheckoutModal({ req }: { req: PlanCheckoutRequest }) {
  const plan = CHECKOUT_PLANS[req.plan];
  const [period, setPeriod] = useState<CheckoutPeriod>(req.period);
  const [done, setDone] = useState(false);
  const p = plan.prices[period];
  const months = PERIOD_MONTHS[period];
  const regularTotal = plan.regular * months;
  // Extras bought with the plan (more API requests, more accounts). `discounted`: the plan's
  // Black Friday discount for this period covers them too.
  const extras = req.addOn ? req.addOn.monthly * months : 0;
  const extrasSaving =
    req.addOn?.discounted && regularTotal > 0
      ? extras * (1 - p.due / regularTotal)
      : 0;
  const saving = regularTotal - p.due + extrasSaving;
  const yearly = plan.prices.yearly;
  const yearlySaving = plan.regular * 12 - yearly.due;
  const renews = new Date();
  renews.setMonth(renews.getMonth() + months);
  const renewsOn = renews.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // What the plan costs after the Black Friday period, where it is not the full price (yearly
  // plans renew on the normal yearly discount).
  const renewal = p.renewal;
  const renewalPct = renewal
    ? Math.round((1 - renewal / regularTotal) * 100)
    : 0;

  return (
    <ModalFrame
      labelId="checkout-title"
      onClose={closeCheckout}
      tone="light"
      // No variant bar under checkout, so it can use the full height.
      backdropClassName="md:pb-4"
      className="font-scope-dm max-w-[1200px] md:max-h-[calc(100svh-32px)] md:rounded-[32px]"
      closeClassName="top-4 right-4 bg-transparent md:top-6 md:right-6"
    >
      {done ? (
        <Confirmation
          planName={plan.name}
          period={period}
          renewsOn={renewsOn}
        />
      ) : (
        <Shell
          title={`Get ${plan.name}`}
          subtitle={
            p.discount
              ? `Cyber Monday price, locked in for your first ${PERIOD_NOUN[period]}`
              : "Full price, billed monthly. Switch to yearly to save up to 50%"
          }
        >
          <section aria-label="Order summary" className={summaryBox}>
            <PriceHead
              name={plan.name}
              was={p.discount ? `$${plan.regular}` : undefined}
              now={perMonthLabel(p.perMonth)}
              discount={p.discount}
            />

            {period !== "yearly" && (
              <SwitchToYearly
                saving={yearlySaving}
                onSwitch={() => setPeriod("yearly")}
              />
            )}

            <EndsIn />

            <div className="flex flex-col gap-2">
              <span className={rule} />
              <div className={lines}>
                <Line
                  label={`${plan.name}, ${PERIOD_ADJ[period]}`}
                  sub={`$${plan.regular} × ${months} ${months === 1 ? "month" : "months"}`}
                  value={money(regularTotal)}
                />
                {req.addOn && (
                  <Line
                    label={req.addOn.name}
                    sub={`${money(req.addOn.monthly)} × ${months} ${months === 1 ? "month" : "months"}`}
                    value={money(extras)}
                  />
                )}
                {saving > 0 && (
                  <Line
                    deal
                    label={`Cyber Monday −${p.discount}`}
                    value={`−${money(saving)}`}
                  />
                )}
                <Line label="Tax" value="Added at payment" />
              </div>
              <span className={rule} />
            </div>

            <Renewal
              dueNow={p.due + extras - extrasSaving}
              saving={saving}
              full={regularTotal + extras}
              next={(renewal ?? regularTotal) + extras}
              nextPct={renewalPct}
              noun={PERIOD_NOUN[period]}
              renewsOn={renewsOn}
            />

            <Trust />
          </section>

          <PaymentForm onDone={() => setDone(true)} />
        </Shell>
      )}
    </ModalFrame>
  );
}

/**
 * The same checkout for a basket of add-ons (Lifetime Deal members): each add-on is a line in the
 * order summary, billed monthly or yearly, with the Black Friday discount on the first year.
 */
function AddOnsCheckout({ req }: { req: AddOnsCheckoutRequest }) {
  const [period, setPeriod] = useState<"monthly" | "yearly">(req.period);
  const [done, setDone] = useState(false);
  const yearly = period === "yearly";
  const months = PERIOD_MONTHS[period];
  const regular = req.lines.reduce((s, l) => s + l.monthly, 0);
  const regularTotal = regular * months;
  // What yearly takes off the first year, whichever period is showing.
  const yearlySaving = req.lines.reduce(
    (s, l) => s + l.monthly * (l.pct / 100) * 12,
    0,
  );
  // What this period takes off today's charge (monthly billing has its own, smaller discount).
  const saving = req.lines.reduce(
    (s, l) => s + l.monthly * (ltdPct(l.pct, period) / 100) * months,
    0,
  );
  const due = regularTotal - saving;
  const renews = new Date();
  renews.setMonth(renews.getMonth() + months);
  const renewsOn = renews.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Paid: the same celebration as a plan upgrade, in the add-ons' words.
  if (done)
    return (
      <Celebration
        title="You’re all set."
        accent={
          req.lines.length === 1
            ? "Your add-on is live."
            : "Your add-ons are live."
        }
        body={`${money(due)} charged to your card. ${req.lines.length === 1 ? "It’s" : "They’re"} on your account now; your lifetime deal stays as it is.`}
        reward={
          saving > 0
            ? {
                label: "Cyber Monday price, locked in",
                sub: `${money(due / months)}/mo for your first year`,
                saved: Math.round(saving),
              }
            : undefined
        }
        cta="Continue"
        footnote={`Receipt sent to your email · Renews ${renewsOn}`}
        onDone={closeCheckout}
      />
    );

  return (
    <ModalFrame
      labelId="checkout-title"
      onClose={closeCheckout}
      tone="light"
      backdropClassName="md:pb-4"
      className="font-scope-dm max-w-[1200px] md:max-h-[calc(100svh-32px)] md:rounded-[32px]"
      closeClassName="top-4 right-4 bg-transparent md:top-6 md:right-6"
    >
      <Shell
        title={req.title}
        subtitle={
          yearly
            ? "Cyber Monday price, locked in for your first year"
            : "Full price, billed monthly. Switch to yearly to save up to 50%"
        }
      >
        <section aria-label="Order summary" className={summaryBox}>
          <PriceHead
            was={saving > 0 ? money(regular) : undefined}
            now={money(due / months)}
          />

          {!yearly && yearlySaving > 0 && (
            <SwitchToYearly
              saving={yearlySaving}
              onSwitch={() => setPeriod("yearly")}
            />
          )}

          <EndsIn />

          <div className="flex flex-col gap-2">
            <span className={rule} />
            <div className={lines}>
              {req.lines.map((l) => (
                <Line
                  key={l.label}
                  label={l.label}
                  sub={`${money(l.monthly)} × ${months} ${months === 1 ? "month" : "months"}${
                    ltdPct(l.pct, period) > 0
                      ? ` · ${ltdPct(l.pct, period)}% off`
                      : ""
                  }`}
                  value={money(l.monthly * months)}
                />
              ))}
              {saving > 0 && (
                <Line
                  deal
                  label="Cyber Monday discount"
                  value={`−${money(saving)}`}
                />
              )}
              <Line label="Tax" value="Added at payment" />
            </div>
            <span className={rule} />
          </div>

          <Due
            amount={due}
            saving={saving}
            savingNote={` this ${PERIOD_NOUN[period]}`}
          >
            Then {money(regularTotal)}/{PERIOD_NOUN[period]} from {renewsOn}.
            Your lifetime deal stays as it is; remove add-ons anytime from
            Settings › Billing.
          </Due>

          <Trust />
        </section>

        <PaymentForm onDone={() => setDone(true)} />
      </Shell>
    </ModalFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Layout and order summary (Figma 239:17937)                          */
/* ------------------------------------------------------------------ */

const wholeMoney = (n: number) =>
  Number.isInteger(n) ? `$${n.toLocaleString("en-US")}` : money(n);

const summaryBox =
  "flex flex-col gap-5 rounded-[24px] bg-[#f2f2f2] p-5 md:p-6 [@media(max-height:840px)]:gap-3.5";
const rule = "h-px w-full bg-[#dcdcdc]";
const lines =
  "flex flex-col gap-4 py-2 text-[14px] leading-5 text-[#1b1b1b] [@media(max-height:840px)]:gap-2.5";

/** Title, subtitle, and the two columns: a fixed order summary and the payment form. */
function Shell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 p-5 md:p-6">
      <header className="flex flex-col gap-1 pr-10">
        <h2
          id="checkout-title"
          className="text-[24px] leading-[30px] font-semibold text-[#1b1b1b] md:text-[28px] md:leading-9"
        >
          {title}
        </h2>
        <p className="text-[16px] leading-6 text-black md:text-[20px] md:leading-7">
          {subtitle}
        </p>
      </header>
      <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-[512px_minmax(0,1fr)]">
        {children}
      </div>
    </div>
  );
}

function PriceHead({
  name,
  was,
  now,
  discount,
}: {
  name?: string;
  was?: string;
  now: string;
  discount?: string;
}) {
  return (
    <div className="flex flex-col gap-4 [@media(max-height:840px)]:gap-3">
      {name && (
        <div className="flex items-center gap-2">
          <h3 className="text-[20px] leading-5 font-semibold text-[#1b1b1b]">
            {name}
          </h3>
          {discount && (
            <span className="rounded-full bg-gradient-to-r from-[#950054] to-[#ee0086] px-2 py-0.5 text-[12px] leading-5 font-semibold text-white italic">
              −{discount}
            </span>
          )}
        </div>
      )}
      <p className="flex items-baseline gap-1 whitespace-nowrap">
        {was && <s className="text-[20px] text-black tabular-nums">{was}</s>}
        <span className="text-[32px] leading-[30px] font-bold text-[#1b1b1b] tabular-nums">
          {now}
        </span>
        <span className="text-[14px] text-black">/month</span>
      </p>
    </div>
  );
}

function SwitchToYearly({
  saving,
  onSwitch,
}: {
  saving: number;
  onSwitch: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#a9cdf6] bg-[#dbeafc] px-3 py-2 text-[13px] text-[#1d5fb3]">
      <span className="flex items-center gap-2">
        <CalendarDays className="size-4 shrink-0" />
        <span>
          Switch to yearly and save{" "}
          <strong className="font-semibold">{money(saving)}</strong>
        </span>
      </span>
      <button
        type="button"
        onClick={onSwitch}
        className="cursor-pointer text-[13px] font-semibold hover:underline"
      >
        Switch
      </button>
    </div>
  );
}

function Line({
  label,
  sub,
  value,
  deal,
}: {
  label: string;
  sub?: string;
  value: string;
  /** The Black Friday discount line, in the deal colour. */
  deal?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3",
        deal && "text-[#b80068]",
      )}
    >
      <span className="flex min-w-0 flex-col">
        <span>{label}</span>
        {sub && <span className="text-[12px] text-black">{sub}</span>}
      </span>
      <span className="shrink-0 text-right tabular-nums">{value}</span>
    </div>
  );
}

function Due({
  amount,
  saving,
  savingNote,
  children,
}: {
  amount: number;
  saving: number;
  savingNote: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3 py-2 text-[20px] leading-5 font-semibold">
        <span className="text-[#1b1b1b]">Due today</span>
        <span className="text-[#347452] tabular-nums">{money(amount)}</span>
      </div>
      {saving > 0 && (
        <p className="flex items-center gap-2 rounded-[8px] bg-[rgba(69,155,109,0.12)] px-3 py-2.5 text-[14px] leading-5 font-semibold text-[#347452]">
          <CircleCheck className="size-4 shrink-0" />
          You save {money(saving)}
          {savingNote}
        </p>
      )}
      <p className="text-[12px] leading-5 text-[#3b3b3b]">{children}</p>
    </div>
  );
}

/** Everything under the price lines: what is due today, and the next charge as its own row. */
function Renewal({
  dueNow,
  saving,
  full,
  next,
  nextPct,
  noun,
  renewsOn,
}: {
  /** Charged now. */
  dueNow: number;
  saving: number;
  /** The period at full price: never charged when `nextPct` is above zero. */
  full: number;
  /** Charged at each renewal. */
  next: number;
  nextPct: number;
  noun: string;
  renewsOn: string;
}) {
  const off = nextPct > 0;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 py-2 text-[20px] leading-5 font-semibold">
        <span className="text-[#1b1b1b]">Due today</span>
        <span className="text-[#347452] tabular-nums">{money(dueNow)}</span>
      </div>
      {saving > 0 && (
        <p className="flex items-center gap-2 rounded-[8px] bg-[rgba(69,155,109,0.12)] px-3 py-2.5 text-[14px] leading-5 font-semibold text-[#347452]">
          <CircleCheck className="size-4 shrink-0" />
          You save {money(saving)} this {noun}
        </p>
      )}
      <div className="flex flex-col gap-2 rounded-[12px] border border-[#dcdcdc] bg-white p-3">
        <div className="flex items-start justify-between gap-3 text-[14px] leading-5 text-[#1b1b1b]">
          <span className="flex flex-col">
            <span className="font-semibold">Next charge</span>
            <span className="text-[12px] text-[#3b3b3b]">{renewsOn}</span>
          </span>
          <span className="flex flex-col items-end">
            <span className="font-semibold tabular-nums">
              {wholeMoney(next)}/{noun}
            </span>
            {off && (
              <span className="text-[12px] text-[#347452]">
                still {nextPct}% off
              </span>
            )}
          </span>
        </div>
        <p className="border-t border-[#ececec] pt-2 text-[12px] leading-5 text-[#3b3b3b]">
          {off && (
            <>
              You never pay the full <s>{money(full)}</s>.{" "}
            </>
          )}
          Cancel anytime from Settings › Billing.
        </p>
      </div>
    </div>
  );
}

function EndsIn() {
  const { days, hours, minutes, seconds } = useCountdown();
  return (
    <p className="flex items-center gap-1.5 text-[14px] leading-5 text-[#3b3b3b]">
      <Gift className="size-3.5 shrink-0 text-[#b80068]" />
      Cyber Monday price ends in
      <span className="font-semibold text-[#1b1b1b] tabular-nums">
        {days}d {hours}h {minutes}m {seconds}s
      </span>
    </p>
  );
}

const TRUST = [
  { Icon: ShieldCheck, label: "30-day money-back guarantee" },
  { Icon: CircleCheck, label: "Cancel or pause anytime" },
  { Icon: Headphones, label: "Priority support" },
];

function Trust() {
  return (
    <ul className="flex items-stretch py-2 [@media(max-height:840px)]:py-0">
      {TRUST.map(({ Icon, label }, i) => (
        <li
          key={label}
          className={cn(
            "relative flex flex-1 flex-col items-center gap-2 px-2 text-center text-[14px] leading-5 text-[#3b3b3b]",
            i > 0 &&
              "before:absolute before:top-1/2 before:left-0 before:h-5 before:w-px before:-translate-y-1/2 before:bg-[#c3c3c3]",
          )}
        >
          <Icon className="size-7 text-[#1b1b1b]" strokeWidth={1.5} />
          <span className="max-w-[112px]">{label}</span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Payment                                                             */
/* ------------------------------------------------------------------ */

const METHODS: { id: Method; label: string; icon: ReactNode }[] = [
  { id: "card", label: "Card", icon: <CreditCard className="size-4" /> },
  {
    id: "paypal",
    label: "PayPal",
    icon: (
      <span className="text-[13px] leading-none font-black text-[#003087] italic">
        P
      </span>
    ),
  },
  { id: "apple", label: "Apple Pay", icon: <AppleLogo /> },
  { id: "google", label: "Google Pay", icon: <GoogleLogo /> },
];

const field =
  "h-11 w-full rounded-[8px] border border-[#c3c3c3] bg-white px-3 text-[16px] font-normal text-black outline-none placeholder:text-black/45 focus:border-[#2d81e6] focus:ring-2 focus:ring-[#2d81e6]/20 [@media(max-height:840px)]:h-10";
const cardInput =
  "h-11 min-w-0 flex-1 bg-white px-3 text-[16px] font-normal text-black outline-none placeholder:text-black/45 [@media(max-height:840px)]:h-10";

/** The payment step, shared with the Lifetime Deal add-ons modal. */
export function PaymentForm({ onDone }: { onDone: () => void }) {
  const [method, setMethod] = useState<Method>("card");
  const [showCode, setShowCode] = useState(false);
  const [showVat, setShowVat] = useState(false);
  const [busy, setBusy] = useState(false);

  // Prototype: pretend to process, then confirm. Nothing is sent anywhere.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setTimeout(onDone, 1200);
  };
  const methodLabel = METHODS.find((m) => m.id === method)!.label;

  return (
    <form
      onSubmit={submit}
      autoComplete="off"
      className="flex flex-col gap-4 py-1 [@media(max-height:840px)]:gap-3"
    >
      <div className="flex h-5 items-center justify-between">
        <h3 className="text-[16px] leading-5 font-semibold text-[#1b1b1b]">
          Payment
        </h3>
        <span className="flex items-center gap-1 text-[12px] leading-5 text-black">
          <Lock className="size-3" />
          Secure checkout by Paddle
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[14px] leading-5">
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="cursor-pointer text-[#1b4d8a] underline underline-offset-2"
          >
            Add discount code
          </button>
          <button
            type="button"
            onClick={() => setShowVat((v) => !v)}
            className="cursor-pointer text-[#1b4d8a] underline underline-offset-2"
          >
            Add VAT number
          </button>
        </div>
        {(showCode || showVat) && (
          <div className="grid gap-2 sm:grid-cols-2">
            {showCode && (
              <input
                aria-label="Discount code"
                placeholder="Discount code"
                className={field}
              />
            )}
            {showVat && (
              <input
                aria-label="VAT number"
                placeholder="VAT number"
                className={cn(field, !showCode && "sm:col-start-2")}
              />
            )}
          </div>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label="Payment method"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {METHODS.map((m) => {
          const active = m.id === method;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setMethod(m.id)}
              className={cn(
                "flex cursor-pointer flex-col items-start justify-center gap-1 rounded-[8px] border bg-white px-3 py-2 text-[14px] leading-5 font-medium whitespace-nowrap text-[#1b1b1b] transition",
                active
                  ? "border-[#2d81e6]"
                  : "border-[#c3c3c3] hover:border-black/40",
              )}
            >
              <span className="flex size-5 shrink-0 items-center">
                {m.icon}
              </span>
              {m.label}
            </button>
          );
        })}
      </div>

      <Field label="Email address">
        <input
          type="email"
          required
          placeholder="name@example.com"
          className={field}
        />
      </Field>

      {method === "card" ? (
        <>
          <Field label="Name on card">
            <input required placeholder="Cardholder name" className={field} />
          </Field>
          <Field label="Card details">
            <div className="overflow-hidden rounded-[8px] border border-[#c3c3c3] bg-white focus-within:border-[#2d81e6] focus-within:ring-2 focus-within:ring-[#2d81e6]/20">
              <div className="flex items-center">
                <input
                  required
                  inputMode="numeric"
                  aria-label="Card number"
                  placeholder="1234 1234 1234 1234"
                  className={cardInput}
                />
                <span aria-hidden className="flex items-center gap-1 pr-3">
                  <CardBrand className="bg-[#1a1f71] text-white">
                    VISA
                  </CardBrand>
                  <CardBrand className="bg-black">
                    <span className="size-2 rounded-full bg-[#eb001b]" />
                    <span className="-ml-1 size-2 rounded-full bg-[#f79e1b]/90" />
                  </CardBrand>
                  <CardBrand className="bg-[#2e77bb] text-white">
                    AMEX
                  </CardBrand>
                </span>
              </div>
              <div className="flex border-t border-[#c3c3c3]">
                <input
                  required
                  aria-label="Expiry date"
                  placeholder="MM / YY"
                  className={cardInput}
                />
                <input
                  required
                  inputMode="numeric"
                  aria-label="CVV"
                  placeholder="CVV"
                  className={cn(cardInput, "border-l border-[#c3c3c3]")}
                />
              </div>
            </div>
          </Field>
        </>
      ) : (
        <p className="rounded-[8px] bg-black/[0.04] px-3 py-3 text-[14px] text-black/75">
          You&apos;ll confirm the payment with {methodLabel} in the next step.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Country">
          <select
            defaultValue="United States"
            className={cn(field, "cursor-pointer pr-8")}
          >
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="ZIP / Postcode">
          <input className={field} />
        </Field>
      </div>

      <label className="flex cursor-pointer items-start gap-1.5 text-[14px] leading-5 text-black">
        <input
          type="checkbox"
          className="m-0.5 size-4 shrink-0 accent-[#2d81e6]"
        />
        ContentStudio Inc may send me product updates and offers via email. It
        is possible to opt out anytime.
      </label>

      <button
        type="submit"
        disabled={busy}
        className="flex h-[66px] w-full cursor-pointer items-center justify-center rounded-full bg-[#2d81e6] text-[16px] font-semibold text-[#f2f2f2] transition hover:bg-[#2470d4] disabled:cursor-wait disabled:opacity-80 [@media(max-height:840px)]:h-[52px]"
      >
        {busy
          ? "Processing…"
          : method === "card"
            ? "Subscribe now"
            : `Continue with ${methodLabel}`}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-[14px] leading-5 font-medium text-[#3b3b3b]">
      {label}
      {children}
    </label>
  );
}

function CardBrand({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "flex h-4 w-7 items-center justify-center rounded-[3px] text-[7px] font-bold",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Confirmation({
  planName,
  period,
  renewsOn,
}: {
  planName: string;
  period: CheckoutPeriod;
  renewsOn: string;
}) {
  const { user, setUser } = useVariants();
  const open = useCheckout();
  const req = open && !isAddOnsCheckout(open) ? open : null;
  // Past due: the new subscription replaces the failed one, so the prototype moves them onto it.
  const done = () => {
    closeCheckout();
    if (
      req &&
      isPaid(user.plan) &&
      user.status === "past-due" &&
      req.plan !== "api"
    )
      setUser({ ...user, plan: req.plan, billing: period, status: "active" });
    if (
      req?.plan === "api" &&
      user.plan === "api" &&
      user.status === "past-due"
    )
      setUser({ ...user, billing: period, status: "active" });
  };
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-16 text-center md:py-20">
      <span className="flex size-14 items-center justify-center rounded-full bg-[#dcefe3] text-[#2e7d4f]">
        <CircleCheck className="size-8" />
      </span>
      <h2 id="checkout-title" className="text-[28px] font-semibold text-black">
        You&apos;re on {planName}
      </h2>
      <p className="max-w-[440px] text-[16px] text-black/75">
        Your Cyber Monday price is locked in until {renewsOn}. We&apos;ve
        emailed your receipt; your {PERIOD_ADJ[period]} plan is active now.
      </p>
      <button
        type="button"
        onClick={done}
        className="mt-2 h-11 cursor-pointer rounded-full bg-[#2f7fe6] px-8 text-[15px] font-medium text-white hover:bg-[#2470d4]"
      >
        Done
      </button>
    </div>
  );
}

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-black">
      <path d="M16.37 12.8c-.02-2.13 1.74-3.15 1.82-3.2-1-1.45-2.54-1.65-3.08-1.67-1.31-.13-2.56.77-3.22.77-.67 0-1.69-.75-2.78-.73-1.43.02-2.75.83-3.48 2.11-1.49 2.58-.38 6.4 1.07 8.49.71 1.02 1.55 2.17 2.65 2.13 1.07-.04 1.47-.69 2.76-.69s1.65.69 2.78.67c1.15-.02 1.88-1.04 2.58-2.07.81-1.19 1.15-2.34 1.16-2.4-.03-.01-2.23-.85-2.26-3.4ZM14.25 6.53c.59-.71.98-1.7.88-2.69-.85.03-1.87.56-2.48 1.27-.54.63-1.02 1.64-.89 2.61.94.07 1.9-.48 2.49-1.19Z" />
    </svg>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path
        fill="#4285F4"
        d="M22.5 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.9a5.04 5.04 0 0 1-2.19 3.31v2.75h3.55c2.08-1.92 3.24-4.74 3.24-8.07Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.55-2.75c-.98.66-2.24 1.05-3.73 1.05-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}
