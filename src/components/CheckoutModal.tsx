"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { CalendarDays, CircleCheck, CreditCard, Gift, Headphones, Lock, ShieldCheck } from "lucide-react";

import { ModalFrame } from "@/components/dashboard/trial/UpgradeModals";
import {
  CHECKOUT_PLANS,
  PERIOD_MONTHS,
  closeCheckout,
  useCheckout,
  type CheckoutPeriod,
  type CheckoutRequest,
} from "@/lib/checkout";
import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";

// Checkout modal from Figma (59441:398577): order summary on the left, Paddle-style payment
// form on the right. A prototype: nothing is charged and nothing leaves the page; "Subscribe
// now" shows a confirmation.

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const perMonthLabel = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${Math.floor(n)}`);

const PERIOD_NOUN: Record<CheckoutPeriod, string> = { monthly: "month", quarterly: "quarter", yearly: "year" };
const PERIOD_ADJ: Record<CheckoutPeriod, string> = { monthly: "monthly", quarterly: "quarterly", yearly: "yearly" };
const PERIODS: CheckoutPeriod[] = ["monthly", "quarterly", "yearly"];

const COUNTRIES = ["United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "India", "Pakistan", "Other"];

type Method = "card" | "paypal" | "apple" | "google";

/** Renders the open checkout, if any. Lives in the root layout. */
export default function CheckoutHost() {
  const req = useCheckout();
  if (!req) return null;
  // Re-keyed per request so each opening starts fresh.
  return <CheckoutModal key={`${req.plan}-${req.period}`} req={req} />;
}

function CheckoutModal({ req }: { req: CheckoutRequest }) {
  const plan = CHECKOUT_PLANS[req.plan];
  const [period, setPeriod] = useState<CheckoutPeriod>(req.period);
  const [done, setDone] = useState(false);
  const p = plan.prices[period];
  const months = PERIOD_MONTHS[period];
  const regularTotal = plan.regular * months;
  const saving = regularTotal - p.due;
  const yearly = plan.prices.yearly;
  const yearlySaving = plan.regular * 12 - yearly.due;
  const renews = new Date();
  renews.setMonth(renews.getMonth() + months);
  const renewsOn = renews.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <ModalFrame
      labelId="checkout-title"
      onClose={closeCheckout}
      tone="light"
      className="font-scope-dm max-w-[1200px]"
      closeClassName="top-4 right-4 bg-transparent md:top-6 md:right-6"
    >
      {done ? (
        <Confirmation planName={plan.name} period={period} renewsOn={renewsOn} />
      ) : (
        <div className="flex flex-col gap-5 p-5 md:px-8 md:pt-7 md:pb-7">
          <header className="flex flex-col gap-1 pr-10">
            <h2 id="checkout-title" className="text-[26px] leading-tight font-semibold text-black md:text-[30px]">
              Get {plan.name}
            </h2>
            <p className="text-[16px] text-black/80 md:text-[18px]">
              {p.discount
                ? `Black Friday price, locked in for your first ${PERIOD_NOUN[period]}`
                : "Full price, billed monthly. Switch to yearly to save up to 50%"}
            </p>
          </header>

          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-6">
            {/* Order summary */}
            <section aria-label="Order summary" className="flex flex-col gap-3 rounded-[24px] bg-[#f2f2f2] p-5 md:p-6">
              <div className="flex flex-col gap-1">
                <p className="flex items-center gap-2 text-[20px] font-semibold text-black">
                  {plan.name}
                  {p.discount && (
                    <span className="rounded-full bg-gradient-to-r from-[#950054] to-[#ee0086] px-2 py-0.5 text-[12px] font-semibold text-white italic">
                      -{p.discount}
                    </span>
                  )}
                </p>
                <p className="flex items-baseline gap-1.5">
                  {p.discount && <s className="text-[20px] text-black/70 tabular-nums">${plan.regular}</s>}
                  <span className="text-[30px] font-bold text-black tabular-nums">{perMonthLabel(p.perMonth)}</span>
                  <span className="text-[14px] text-black/70">/month</span>
                </p>
              </div>

              <div role="radiogroup" aria-label="Billing period" className="flex w-fit rounded-[10px] bg-black/[0.06] p-1">
                {PERIODS.map((id) => {
                  const active = id === period;
                  const d = plan.prices[id].discount;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPeriod(id)}
                      className={cn(
                        "cursor-pointer rounded-[8px] px-3 py-1.5 text-[14px] whitespace-nowrap transition",
                        active ? "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.12)] ring-1 ring-black/10" : "text-black/70 hover:text-black",
                      )}
                    >
                      {id[0].toUpperCase() + id.slice(1)}
                      {id === "yearly" && d && <span className="hidden font-semibold text-[#2e7d4f] sm:inline"> · save {d}</span>}
                    </button>
                  );
                })}
              </div>

              {period !== "yearly" && (
                <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#a9cdf6] bg-[#dbeafc] px-4 py-3 text-[14px] text-[#1d5fb3]">
                  <span className="flex items-center gap-2">
                    <CalendarDays className="size-4 shrink-0" />
                    <span>
                      Switch to yearly and save <strong className="font-semibold">{money(yearlySaving)}</strong>
                    </span>
                  </span>
                  <button type="button" onClick={() => setPeriod("yearly")} className="cursor-pointer text-[13px] font-semibold hover:underline">
                    Switch
                  </button>
                </div>
              )}

              <EndsIn />

              <div className="flex flex-col gap-2.5 border-y border-black/10 py-3 text-[14px] text-black">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex flex-col">
                    <span>
                      {plan.name}, {PERIOD_ADJ[period]}
                    </span>
                    <span className="text-[12px] text-black/70">
                      ${plan.regular} × {months} {months === 1 ? "month" : "months"}
                    </span>
                  </span>
                  <span className="tabular-nums">{money(regularTotal)}</span>
                </div>
                {saving > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <span>Black Friday discount ({p.discount})</span>
                    <span className="text-[#b80068] tabular-nums">−{money(saving)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <span>Tax</span>
                  <span>Added at payment</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[20px] font-semibold text-black">Due today</span>
                <span className="text-[20px] font-semibold text-[#2e7d4f] tabular-nums">{money(p.due)}</span>
              </div>
              {saving > 0 && (
                <p className="flex items-center gap-2 rounded-[10px] bg-[#dcefe3] px-3 py-2.5 text-[14px] font-medium text-[#2e7d4f]">
                  <CircleCheck className="size-4 shrink-0" />
                  You save {money(saving)} this {PERIOD_NOUN[period]}
                </p>
              )}
              <p className="text-[12px] text-black/70">
                Then {money(regularTotal)}/{PERIOD_NOUN[period]} from {renewsOn}. Cancel anytime from Settings › Billing.
              </p>

              <ul className="mt-auto grid grid-cols-3 pt-1 text-center text-[13px] text-black/70">
                <TrustItem icon={<ShieldCheck className="size-6" />} label="30-day money-back guarantee" />
                <TrustItem icon={<CircleCheck className="size-6" />} label="Cancel or pause anytime" divider />
                <TrustItem icon={<Headphones className="size-6" />} label="Priority support" divider />
              </ul>
            </section>

            <PaymentForm onDone={() => setDone(true)} />
          </div>
        </div>
      )}
    </ModalFrame>
  );
}

function EndsIn() {
  const { days, hours, minutes, seconds } = useCountdown();
  return (
    <p className="flex items-center gap-2 text-[14px] text-black/75">
      <Gift className="size-4 text-[#b80068]" />
      Black Friday price ends in
      <span className="font-semibold text-black tabular-nums">
        {days}d {hours}h {minutes}m {seconds}s
      </span>
    </p>
  );
}

function TrustItem({ icon, label, divider }: { icon: ReactNode; label: string; divider?: boolean }) {
  return (
    <li className={cn("flex flex-col items-center gap-2 px-2", divider && "border-l border-black/10")}>
      <span className="text-black/70">{icon}</span>
      {label}
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Payment                                                             */
/* ------------------------------------------------------------------ */

const METHODS: { id: Method; label: string; icon: ReactNode }[] = [
  { id: "card", label: "Card", icon: <CreditCard className="size-4" /> },
  { id: "paypal", label: "PayPal", icon: <span className="text-[13px] leading-none font-black text-[#003087] italic">P</span> },
  { id: "apple", label: "Apple Pay", icon: <AppleLogo /> },
  { id: "google", label: "Google Pay", icon: <GoogleLogo /> },
];

const field =
  "h-10 w-full rounded-[8px] border border-black/15 bg-white px-3 text-[15px] text-black outline-none placeholder:text-black/40 focus:border-[#2f7fe6] focus:ring-2 focus:ring-[#2f7fe6]/20";

function PaymentForm({ onDone }: { onDone: () => void }) {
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
    <form onSubmit={submit} autoComplete="off" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[16px] font-semibold text-black">Payment</h3>
        <span className="flex items-center gap-1.5 text-[13px] text-black/80">
          <Lock className="size-3.5" />
          Secure checkout by Paddle
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[14px]">
          <button type="button" onClick={() => setShowCode((v) => !v)} className="cursor-pointer text-[#2f7fe6] underline underline-offset-2">
            Add discount code
          </button>
          <button type="button" onClick={() => setShowVat((v) => !v)} className="cursor-pointer text-[#2f7fe6] underline underline-offset-2">
            Add VAT number
          </button>
        </div>
        {(showCode || showVat) && (
          <div className="grid gap-2 sm:grid-cols-2">
            {showCode && <input aria-label="Discount code" placeholder="Discount code" className={field} />}
            {showVat && <input aria-label="VAT number" placeholder="VAT number" className={cn(field, !showCode && "sm:col-start-2")} />}
          </div>
        )}
      </div>

      <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                "flex cursor-pointer flex-col items-start gap-1 rounded-[8px] border bg-white px-3 py-2 text-[14px] text-black transition",
                active ? "border-[#2f7fe6] ring-1 ring-[#2f7fe6]" : "border-black/15 hover:border-black/30",
              )}
            >
              <span className="flex h-4 items-center">{m.icon}</span>
              {m.label}
            </button>
          );
        })}
      </div>

      <Field label="Email address">
        <input type="email" required placeholder="name@example.com" className={field} />
      </Field>

      {method === "card" ? (
        <>
          <Field label="Name on card">
            <input required placeholder="Cardholder name" className={field} />
          </Field>
          <Field label="Card details">
            <div className="overflow-hidden rounded-[8px] border border-black/15 focus-within:border-[#2f7fe6] focus-within:ring-2 focus-within:ring-[#2f7fe6]/20">
              <div className="flex items-center border-b border-black/15">
                <input
                  required
                  inputMode="numeric"
                  aria-label="Card number"
                  placeholder="1234 1234 1234 1234"
                  className="h-10 min-w-0 flex-1 px-3 text-[15px] text-black outline-none placeholder:text-black/40"
                />
                <span aria-hidden className="flex gap-1 pr-3">
                  <CardBrand className="bg-[#1a1f71] text-white">VISA</CardBrand>
                  <CardBrand className="bg-black">
                    <span className="size-2 rounded-full bg-[#eb001b]" />
                    <span className="-ml-1 size-2 rounded-full bg-[#f79e1b]/90" />
                  </CardBrand>
                  <CardBrand className="bg-[#2e77bb] text-white">AMEX</CardBrand>
                </span>
              </div>
              <div className="grid grid-cols-2">
                <input required aria-label="Expiry date" placeholder="MM / YY" className="h-10 min-w-0 border-r border-black/15 px-3 text-[15px] outline-none placeholder:text-black/40" />
                <input required inputMode="numeric" aria-label="CVV" placeholder="CVV" className="h-10 min-w-0 px-3 text-[15px] outline-none placeholder:text-black/40" />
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
          <select defaultValue="United States" className={cn(field, "cursor-pointer pr-8")}>
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="ZIP / Postcode">
          <input className={field} />
        </Field>
      </div>
      <p className="-mt-2 text-[12px] text-black/70">We collect this information to prevent fraud and secure your payment.</p>

      <label className="flex cursor-pointer items-start gap-3 text-[14px] text-black/85">
        <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[#2f7fe6]" />
        ContentStudio Inc may send me product updates and offers via email. It is possible to opt out anytime.
      </label>

      <button
        type="submit"
        disabled={busy}
        className="flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#2f7fe6] text-[16px] font-medium text-white transition hover:bg-[#2470d4] disabled:cursor-wait disabled:opacity-80"
      >
        {busy ? "Processing…" : method === "card" ? "Subscribe now" : `Continue with ${methodLabel}`}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-[14px] text-black">
      {label}
      {children}
    </label>
  );
}

function CardBrand({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn("flex h-4 w-7 items-center justify-center rounded-[3px] text-[7px] font-bold", className)}>{children}</span>
  );
}

function Confirmation({ planName, period, renewsOn }: { planName: string; period: CheckoutPeriod; renewsOn: string }) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-16 text-center md:py-20">
      <span className="flex size-14 items-center justify-center rounded-full bg-[#dcefe3] text-[#2e7d4f]">
        <CircleCheck className="size-8" />
      </span>
      <h2 id="checkout-title" className="text-[28px] font-semibold text-black">
        You&apos;re on {planName}
      </h2>
      <p className="max-w-[440px] text-[16px] text-black/75">
        Your Black Friday price is locked in until {renewsOn}. We&apos;ve emailed your receipt; your {PERIOD_ADJ[period]} plan is active now.
      </p>
      <button type="button" onClick={closeCheckout} className="mt-2 h-11 cursor-pointer rounded-full bg-[#2f7fe6] px-8 text-[15px] font-medium text-white hover:bg-[#2470d4]">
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
      <path fill="#4285F4" d="M22.5 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.9a5.04 5.04 0 0 1-2.19 3.31v2.75h3.55c2.08-1.92 3.24-4.74 3.24-8.07Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.55-2.75c-.98.66-2.24 1.05-3.73 1.05-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" />
    </svg>
  );
}
