"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, ImagePlus, Video } from "lucide-react";
import WaitlistCta from "@/components/WaitlistCta";
import { openCheckout, toCheckoutPlan } from "@/lib/checkout";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { cents, cn } from "@/lib/utils";
import {
  AGENCY_ACCOUNTS,
  EXTRA_ACCOUNT_MONTHLY,
  agencyAddOn,
} from "@/components/dashboard/bf/StandardUpgrade";
import {
  AccountStepper,
  DEFAULT_PERIOD,
  PERIODS,
  PLANS,
  type Period,
  type PeriodPrice,
  type Plan,
} from "@/components/pricingPlans";

const A = "/assets/pricing";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

// Same on every plan: what the AI credits unlock.
const AI_MODELS = [
  {
    icon: ImagePlus,
    highlight: "NanoBanana Pro & 24+ image models",
    logos: `${A}/models-image.png`,
  },
  {
    icon: Video,
    highlight: "Seedance 2.5 & 20+ video models",
    logos: `${A}/models-video.png`,
  },
];

const GUARANTEE_POINTS = [
  "30-day money-back guarantee",
  "Cancel or pause anytime",
  "No long-term contract",
];

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function BillingToggle({
  value,
  onChange,
  periods = PERIODS,
}: {
  value: Period;
  onChange: (p: Period) => void;
  periods?: typeof PERIODS;
}) {
  return (
    <div className="flex justify-center pt-6">
      <div
        role="radiogroup"
        aria-label="Billing period"
        className="flex w-full max-w-[520px] rounded-full border border-[#dfe3e8] bg-[#f3f4f6] p-0.5 drop-shadow-[0px_8px_12px_rgba(15,23,42,0.04)]"
      >
        {periods.map((p) => {
          const active = p.id === value;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(p.id)}
              className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-full border border-transparent px-1.5 py-2 transition-colors min-[400px]:flex-row min-[400px]:gap-1.5 sm:px-2.5 ${
                active
                  ? "bg-white shadow-[0px_2px_4px_rgba(16,24,40,0.08)]"
                  : "hover:bg-white/60"
              }`}
            >
              <span
                className={`text-[14px] leading-[13px] font-semibold tracking-[-0.39px] sm:text-[16px] ${
                  active ? "text-[#1d6fdf]" : "text-[#5b6473]"
                }`}
              >
                {p.label}
              </span>
              {p.badge && (
                <span
                  className={`rounded-[10px] px-2 py-1 text-[12px] font-semibold text-white italic ${p.badgeClass}`}
                >
                  {p.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GiftIcon({ white }: { white?: boolean }) {
  return (
    <img
      src={white ? `${A}/gift-white.svg` : `${A}/gift-dark.svg`}
      alt=""
      aria-hidden
      className="size-6 shrink-0"
    />
  );
}

function Chevron() {
  return (
    <img
      src={`${A}/chevron-down.svg`}
      alt=""
      aria-hidden
      className="size-4 shrink-0"
    />
  );
}

function InfoIcon() {
  return (
    <img src={`${A}/info.svg`} alt="" aria-hidden className="size-4 shrink-0" />
  );
}

function NetworkIcons({ icons }: { icons: { src: string; name: string }[] }) {
  return (
    <span className="ml-[30px] flex items-center">
      {icons.map((icon) => (
        <span
          key={icon.name}
          className="-mr-[11.667px] flex size-[28px] items-center justify-center rounded-full bg-[#424242] p-[4.667px] last:mr-0"
        >
          <img src={icon.src} alt={icon.name} className="size-[18.667px]" />
        </span>
      ))}
    </span>
  );
}

function Divider() {
  return <hr className="w-full border-t border-black/15" />;
}

// Delay between each card's strike animation, so they cross out one after another.
const STRIKE_STAGGER_MS = 150;

function PriceBlock({ p, index }: { p: PeriodPrice; index: number }) {
  return (
    <div className="flex flex-col items-start gap-2.5">
      <p className="flex flex-wrap items-end gap-2">
        {p.oldPrice !== undefined && (
          <s
            className="relative leading-none font-medium text-[rgba(183,10,13,0.5)] no-underline after:absolute after:inset-x-0 after:top-1/2 after:h-[2px] after:origin-left after:-translate-y-1/2 after:scale-x-0 after:bg-current after:transition-transform after:delay-(--strike-delay) after:duration-500 after:ease-out after:content-[''] group-data-[struck=true]/cards:after:scale-x-100 motion-reduce:after:transition-none"
            style={
              {
                "--strike-delay": `${index * STRIKE_STAGGER_MS}ms`,
              } as CSSProperties
            }
          >
            <span className="sr-only">Regular price </span>
            <span className="text-[28px]">$</span>
            <span className="text-[36px]">{p.oldPrice}</span>
          </s>
        )}
        <span className="flex items-end gap-1">
          <span className="flex items-end text-black">
            <span className="pb-0.5 text-[28px] leading-none font-bold">$</span>
            <span className="text-[48px] leading-9 font-bold tracking-[-1.44px]">
              <AnimatedNumber value={p.price} />
            </span>
          </span>
          <span className="text-[16px] font-medium text-[#848484]">/month</span>
        </span>
      </p>
      <p className="text-[16px] leading-6 text-[#707070]">{p.billed}</p>
    </div>
  );
}

/**
 * Agency Unlimited comes with 25 social accounts and can take more: the card's own accounts
 * stepper sets how many, and the plan's discount covers the extra ones too. Returns the price as
 * it stands with them (the plan's own price when there are none, or when `enabled` is off).
 */
export function useAgencyAccounts(plan: Plan, period: Period, enabled = true) {
  const base = plan.prices[period];
  const agency = toCheckoutPlan(plan.id) === "agency" && enabled;
  const [accounts, setAccounts] = useState(AGENCY_ACCOUNTS);
  const extra = agency ? accounts - AGENCY_ACCOUNTS : 0;
  const pct = base.discount
    ? Number(base.discount.match(/[0-9]+/)?.[0] ?? 0) / 100
    : 0;
  const extrasNow = extra * EXTRA_ACCOUNT_MONTHLY * (1 - pct);
  const months = period === "yearly" ? 12 : period === "quarterly" ? 3 : 1;
  const price: PeriodPrice =
    extra > 0
      ? {
          ...base,
          // The plan's price as shown, plus the extras to the cent.
          price: base.price + extrasNow,
          oldPrice:
            base.oldPrice !== undefined
              ? base.oldPrice + extra * EXTRA_ACCOUNT_MONTHLY
              : undefined,
          billed: `$${base.price} plan + $${cents(extrasNow)} extra accounts`,
          saved: base.saved?.replace(
            /[$]([0-9,.]+)/,
            (_, n: string) =>
              `$${Math.round(Number(n.replace(/,/g, "")) + extra * EXTRA_ACCOUNT_MONTHLY * pct * months).toLocaleString("en-US")}`,
          ),
        }
      : base;
  return { agency, accounts, setAccounts, extra, price };
}

function PlanCard({
  plan,
  period,
  index,
  yours,
  waitlist,
  trayOpen,
  onTrayChange,
}: {
  plan: Plan;
  period: Period;
  index: number;
  /** Their own plan (paused) or the one they're trying: a tag and its own button. */
  yours?: { tag: string; cta: string };
  waitlist: boolean;
  trayOpen: boolean;
  onTrayChange: (open: boolean) => void;
}) {
  const hl = plan.highlighted;
  const { agency, accounts, setAccounts, extra, price } = useAgencyAccounts(
    plan,
    period,
    !waitlist,
  );

  return (
    <article
      className={`relative flex h-max flex-col gap-6 rounded-[20px] px-5 py-7 ${
        hl
          ? "border-[3px] border-[#98085a] bg-[#f2ebef]"
          : yours
            ? "border-2 border-[#1d6fdf]/60 bg-[#f2f7ff]"
            : "border border-[#e6e8ee] bg-[#f7f7f7]"
      }`}
    >
      {/* Monthly is full price, so it can't be the lowest price ever */}
      {plan.ribbon && period !== "monthly" && (
        <span className="absolute -top-[14px] left-1/2 -translate-x-1/2 rounded-[10px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2 py-1.5 text-[12px] font-semibold whitespace-nowrap text-white italic">
          {plan.ribbon}
        </span>
      )}

      {/* Name + tagline */}
      <header className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-[24px] leading-6 font-bold text-black">
            {plan.name}
          </h3>
          {price.discount && (
            <span
              className={`rounded-[10px] px-2.5 text-[12px] font-semibold italic ${
                hl
                  ? "bg-gradient-to-r from-[#950054] to-[#cb0976] py-1.5 text-white"
                  : "bg-[rgba(159,212,248,0.3)] py-2 text-[#0061a2]"
              }`}
            >
              {price.discount}
            </span>
          )}
          {yours && (
            <span className="rounded-[10px] bg-[#1d6fdf] px-2.5 py-1.5 text-[12px] font-semibold text-white">
              {yours.tag}
            </span>
          )}
        </div>
        <p className="text-[16px] leading-6 text-black">{plan.tagline}</p>
      </header>

      <PriceBlock p={price} index={index} />

      {/* CTA + savings. On the waitlist page the CTA opens an email field instead of linking. */}
      <div className="flex flex-col items-center gap-1.5 pt-4">
        {waitlist ? (
          <WaitlistCta
            highlighted={hl}
            label={
              period === "monthly"
                ? `Get ${plan.name}`
                : (price.cta ?? plan.cta)
            }
            gift={period !== "monthly"}
            open={trayOpen}
            onOpenChange={onTrayChange}
          />
        ) : (
          <button
            type="button"
            onClick={() =>
              openCheckout({
                plan: toCheckoutPlan(plan.id),
                period,
                addOn: agencyAddOn(extra),
              })
            }
            className={`flex h-[55.625px] w-full cursor-pointer items-center justify-center gap-3 rounded-full text-[20px] font-medium tracking-[0.15px] transition ${
              hl
                ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-white hover:brightness-110"
                : yours
                  ? "bg-[#1d6fdf] text-white hover:bg-[#185fc0]"
                  : "border border-[#c3c3c3] bg-[#e7e7e7] text-black hover:bg-[#dedede]"
            }`}
          >
            {/* Monthly is full price: plain "Get <plan>" button, no deal gift icon. */}
            {yours && period === "monthly" ? (
              yours.cta
            ) : yours ? (
              <>
                <GiftIcon white />
                {yours.cta}
              </>
            ) : period === "monthly" ? (
              `Get ${plan.name}`
            ) : (
              <>
                <GiftIcon white={hl} />
                {price.cta ?? plan.cta}
              </>
            )}
          </button>
        )}
        {price.saved && (
          <p className="text-shimmer text-[16px] font-semibold whitespace-pre">
            {price.saved}
          </p>
        )}
      </div>

      {/* Quotas */}
      <ul className="flex flex-col gap-3">
        {plan.quotas.map((q, i) => (
          <li
            key={i}
            className="flex flex-wrap items-center gap-1.5 text-[14px] leading-[21.7px] font-medium text-black"
          >
            <span className="flex h-[21px] w-5 items-center justify-center pt-px">
              <img src={q.icon} alt="" aria-hidden className="size-4" />
            </span>
            {q.kind === "stepper" ? (
              <>
                <AccountStepper
                  initial={q.initial}
                  label={q.text}
                  // Agency Unlimited (not on the waitlist page): it prices the accounts picked.
                  {...(agency
                    ? {
                        value: accounts,
                        onChange: setAccounts,
                        min: AGENCY_ACCOUNTS,
                        max: 9999,
                      }
                    : {})}
                />
                <span>{q.text}</span>
              </>
            ) : (
              <span>
                {q.strong && <strong className="font-bold">{q.strong}</strong>}
                {q.text}
              </span>
            )}
          </li>
        ))}
      </ul>

      <Divider />

      {/* AI credits and the models they unlock */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between py-1">
          <span className="flex items-center gap-3 text-[14px] leading-[21px]">
            <img
              src={`${A}/sparkle.svg`}
              alt=""
              aria-hidden
              className="size-4"
            />
            <span className="font-medium text-[#344054]">
              <strong className="font-bold text-[#b80068]">
                {plan.credits}{" "}
              </strong>
              AI credits / month
            </span>
          </span>
          <Chevron />
        </div>
        {AI_MODELS.map((m) => (
          <p
            key={m.highlight}
            className="flex items-start gap-3 text-[14px] leading-5 font-medium text-[#344054]"
          >
            <m.icon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-[#5b6473]"
            />
            <span className="flex-1">
              Access{" "}
              <strong className="font-semibold text-[#b80068]">
                {m.highlight}
              </strong>
            </span>
            <img
              src={m.logos}
              alt=""
              aria-hidden
              className="h-7 w-auto shrink-0 mix-blend-multiply"
            />
          </p>
        ))}
      </div>

      <Divider />

      {/* Features */}
      <div className="flex flex-col gap-3">
        {plan.featuresHeading && (
          <h4 className="text-[16px] leading-[21.7px] font-bold text-black">
            {plan.featuresHeading}
          </h4>
        )}
        <ul className="flex flex-col gap-3">
          {plan.features.map((f) => {
            const text = typeof f === "string" ? f : f.text;
            return (
              <li
                key={text}
                className="flex items-center gap-2 text-[14px] leading-5 text-black"
              >
                <Check
                  aria-hidden
                  className="size-3.5 shrink-0 text-[#22c55e]"
                  strokeWidth={3}
                />
                <span className="flex-1">{text}</span>
                {typeof f !== "string" && "icons" in f && (
                  <NetworkIcons icons={f.icons} />
                )}
                {typeof f !== "string" && "logo" in f && (
                  <img
                    src={f.logo}
                    alt=""
                    aria-hidden
                    className="h-7 w-auto shrink-0 mix-blend-multiply"
                  />
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Add-ons */}
      {plan.addOns.length > 0 && (
        <>
          <Divider />
          <div className="flex flex-col gap-3">
            <h4 className="text-[16px] leading-[21.7px] font-bold text-black">
              Add-ons
            </h4>
            <ul className="flex flex-col gap-3">
              {plan.addOns.map((a) => (
                <li key={a.name} className="flex items-center py-1">
                  <span className="flex items-center gap-2 text-[14px] leading-[21px] text-black">
                    <span className="flex size-5 items-center justify-center">
                      <img src={a.icon} alt="" aria-hidden className="size-4" />
                    </span>
                    {a.name}
                    {a.info && <InfoIcon />}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </article>
  );
}

/** "Buy with confidence" money-back block. The paywall places it after its API plan instead. */
export function Guarantee() {
  return (
    <div className="flex justify-center py-12 md:py-16">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <img
          src={`${A}/money-back-30-days.svg`}
          alt="30 days money back guarantee"
          width={139}
          height={139}
          className="size-[138.75px] shrink-0"
        />
        <div className="flex flex-col items-center gap-4 sm:items-start">
          <h3 className="text-[26px] leading-9 font-semibold text-[#202324] md:text-[30px]">
            Buy with confidence
          </h3>
          <ul className="flex flex-col gap-2.5">
            {GUARANTEE_POINTS.map((t) => (
              <li
                key={t}
                className="flex items-center gap-2 text-[16px] leading-5 font-medium text-black"
              >
                <span className="flex size-4 shrink-0 items-center justify-center">
                  <img
                    src={`${A}/check-lg.svg`}
                    alt=""
                    aria-hidden
                    className="w-[11px]"
                  />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export default function Pricing({
  variant = "deal",
  heading = "Managing social media doesn't get cheaper than this.",
  guarantee = true,
  offers,
  initialPeriod = DEFAULT_PERIOD,
  yourPlan,
}: {
  variant?: "deal" | "waitlist";
  /** Section heading; `null` hides it visually (it stays for screen readers). */
  heading?: React.ReactNode;
  /** Show the money-back guarantee under the cards. */
  guarantee?: boolean;
  /** In-app paywall: which plan cards (and periods) to offer. Leaving it out shows them all. */
  offers?: (planId: string, period: Period) => boolean;
  /** The billing period it opens on (the paywall: a paid member's own). */
  initialPeriod?: Period;
  /** Paused members' own plan, or the plan a trial is trying: tagged, with its own button. */
  /** `period`: when set, it's their plan on that billing period only. */
  yourPlan?: { plan: string; tag: string; cta: string; period?: Period };
}) {
  const [chosen, setPeriod] = useState<Period>(initialPeriod);
  // Periods with nothing to offer drop out of the toggle (Agency monthly: quarterly and yearly).
  const periods = offers
    ? PERIODS.filter((p) => PLANS.some((plan) => offers(plan.id, p.id)))
    : PERIODS;
  const period = periods.some((p) => p.id === chosen)
    ? chosen
    : (periods.at(-1)?.id ?? DEFAULT_PERIOD);
  const plans = offers
    ? PLANS.filter((plan) => offers(plan.id, period))
    : PLANS;
  // Old prices get crossed out the first time the cards scroll into view.
  const cardsRef = useRef<HTMLDivElement>(null);
  const [struck, setStruck] = useState(false);
  // Waitlist page: id of the card whose email tray is open (opening one closes the others).
  const [openTray, setOpenTray] = useState<string | null>(null);

  useEffect(() => {
    const el = cardsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStruck(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="pricing-heading" className="bg-white">
      <div className="mx-auto max-w-[1312px] px-4 md:px-8">
        <h2
          id="pricing-heading"
          // DM Sans (the paywall) runs wider than Manrope, so it gets tighter tracking there.
          className={
            heading === null
              ? "sr-only"
              : "mx-auto max-w-[736px] py-8 text-center text-[30px] leading-[1.15] font-semibold tracking-[-0.22px] text-[#1c1e20] md:text-[44px] md:leading-[46.2px] [.font-scope-dm_&]:tracking-[-0.035em]"
          }
        >
          {heading ?? "Plans"}
        </h2>

        <BillingToggle value={period} onChange={setPeriod} periods={periods} />

        {/* Every "Claim this deal" link targets #pricing, so it lands on the plan cards
            just below the fixed navbar rather than on the section heading. */}
        <div
          id="pricing"
          ref={cardsRef}
          data-struck={struck}
          className={cn(
            "group/cards mt-12 grid scroll-mt-[104px] md:scroll-mt-[128px] grid-cols-1 items-start gap-x-5 gap-y-10 md:mt-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-5",
            // Fewer cards (the paywall shows only upgrades): centred, at the usual card width.
            plans.length === 2 && "mx-auto max-w-[860px] lg:grid-cols-2",
            plans.length === 1 &&
              "mx-auto max-w-[420px] md:grid-cols-1 lg:grid-cols-1",
          )}
        >
          {plans.map((plan, i) => (
            <div
              key={plan.id}
              className={
                plan.highlighted && plans.length === 3
                  ? "md:col-span-2 md:mx-auto md:w-full md:max-w-[calc(50%-10px)] lg:col-span-1 lg:max-w-none"
                  : undefined
              }
            >
              <PlanCard
                plan={plan}
                period={period}
                index={i}
                yours={
                  yourPlan?.plan === toCheckoutPlan(plan.id) &&
                  (!yourPlan.period || yourPlan.period === period)
                    ? yourPlan
                    : undefined
                }
                waitlist={variant === "waitlist"}
                trayOpen={openTray === plan.id}
                onTrayChange={(open) => setOpenTray(open ? plan.id : null)}
              />
            </div>
          ))}
        </div>

        {guarantee && <Guarantee />}
      </div>
    </section>
  );
}
