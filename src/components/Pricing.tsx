"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import WaitlistCta from "@/components/WaitlistCta";
import { AnimatedNumber } from "@/components/ui/animated-number";

const A = "/assets/pricing";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Period = "monthly" | "quarterly" | "yearly";

const PERIODS: { id: Period; label: string; badge?: string; badgeClass?: string }[] = [
  { id: "monthly", label: "Monthly" },
  {
    id: "quarterly",
    label: "Quarterly",
    badge: "-35%",
    badgeClass: "bg-gradient-to-r from-[#0099ff] to-[#086eb1]",
  },
  {
    id: "yearly",
    label: "Yearly",
    badge: "-50%",
    badgeClass: "bg-gradient-to-r from-[#950054] to-[#ee0086]",
  },
];

/** Period shown in the design; selected by default. */
const DEFAULT_PERIOD: Period = "yearly";

type PeriodPrice = {
  /** Struck-through regular price per month (omit to hide). */
  oldPrice?: number;
  /** Discounted price per month (shown rounded down). */
  price: number;
  /** Button label for this period, overriding the plan's `cta`. */
  cta?: string;
  /** Line under the price, e.g. "$228 billed annually". */
  billed: string;
  /** Green line under the CTA, e.g. "$834 saved" (omit to hide). */
  saved?: string;
  /** Discount badge next to the plan name (omit to hide). */
  discount?: string;
};

type Quota =
  | { kind: "text"; icon: string; strong?: string; text: string; info?: boolean }
  | { kind: "stepper"; icon: string; text: string; initial: number; info?: boolean };

/** A feature line; `icons` renders a small overlapping row of network logos after it. */
type Feature = string | { text: string; icons: { src: string; name: string }[] };

type AddOn = { icon: string; name: string; info?: boolean };

type Plan = {
  id: string;
  name: string;
  tagline: string;
  highlighted?: boolean;
  /** Ribbon on top of the highlighted card. */
  ribbon?: string;
  /** CTA button label. */
  cta: string;
  prices: Record<Period, PeriodPrice>;
  credits: string;
  quotas: Quota[];
  featuresHeading?: string;
  features: Feature[];
  addOns: AddOn[];
};

// TODO: point the CTA at the real checkout / signup URL.
const CTA_BEST_PRICE_HREF = "#";

const SOCIAL_LISTENING: AddOn = { icon: `${A}/rss.svg`, name: "Social listening" };
const ADD_ONS: AddOn[] = [
  { ...SOCIAL_LISTENING, info: true },
  { icon: `${A}/palette.svg`, name: "White-label", info: true },
  { icon: `${A}/shield.svg`, name: "SSO (SAML)", info: true },
  { icon: `${A}/dollar-circle.svg`, name: "White-label reseller", info: true },
];

const CONTENT_LIBRARY_NETWORKS = [
  { src: "/assets/hero/facebook.svg", name: "Facebook" },
  { src: "/assets/hero/instagram.svg", name: "Instagram" },
  { src: "/assets/hero/youtube.svg", name: "YouTube" },
];

const PLANS: Plan[] = [
  {
    id: "standard",
    name: "Standard",
    tagline: "For solo creators  managing one brand",
    cta: "Claim your deal",
    prices: {
      // TODO: monthly & quarterly prices are placeholders (design only shows yearly).
      monthly: { price: 29, billed: "$29 billed monthly" },
      quarterly: {
        oldPrice: 29,
        price: 22,
        billed: "$66 billed quarterly",
        saved: "save $21",
        discount: "-25%",
      },
      yearly: {
        oldPrice: 29,
        price: 19,
        billed: "$228 billed annually",
        saved: "save $120",
        discount: "-34%",
      },
    },
    credits: "25,225",
    quotas: [
      { kind: "text", icon: `${A}/at-sign.svg`, strong: "5", text: " social accounts", info: true },
      { kind: "text", icon: `${A}/infinity.svg`, text: "Unlimited posting" },
      { kind: "text", icon: `${A}/workspace.svg`, strong: "1", text: " workspace" },
      { kind: "text", icon: `${A}/users.svg`, strong: "1", text: " user" },
      { kind: "text", icon: `${A}/workspace.svg`, text: "1500 API requests / month" },
    ],
    features: [
      "Multi-view content planner",
      "Social media analytics",
      "AI Models",
      "AI brand knowledge & voice",
      "X threads",
      "MCP Integration",
      { text: "Content library", icons: CONTENT_LIBRARY_NETWORKS },
      "Audio library",
    ],
    addOns: [],
  },
  {
    id: "advanced",
    name: "Advanced",
    tagline: "For growing teams and small agencies",
    cta: "Claim your deal",
    prices: {
      // From the discount pricing sheet: $69/mo regular, 30% off quarterly, 40% off yearly.
      monthly: { price: 69, billed: "$69 billed monthly" },
      quarterly: {
        oldPrice: 69,
        price: 48, // $48.30
        billed: "$144.90 billed quarterly",
        saved: "save $62",
        discount: "-30%",
        cta: "Get 30% off",
      },
      yearly: {
        oldPrice: 69,
        price: 41, // $41.40
        billed: "$496.80 billed annually",
        saved: "save $331",
        discount: "-40%",
        cta: "Get 40% off",
      },
    },
    credits: "53,550",
    quotas: [
      { kind: "text", icon: `${A}/at-sign.svg`, strong: "10", text: " social accounts", info: true },
      { kind: "text", icon: `${A}/infinity.svg`, text: "Unlimited posting" },
      { kind: "text", icon: `${A}/workspace.svg`, strong: "2", text: " workspaces", info: true },
      { kind: "text", icon: `${A}/users.svg`, strong: "2", text: " users", info: true },
      { kind: "text", icon: `${A}/workspace.svg`, text: "3000 API requests / month" },
    ],
    featuresHeading: "Everything in Standard, plus:",
    features: [
      "Social inbox",
      "Approval Workflows",
      "Ads analytics",
      "Competitor analytics",
      "Campaign and label analytics",
    ],
    addOns: [SOCIAL_LISTENING],
  },
  {
    id: "agency-unlimited",
    name: "Agency Unlimited",
    tagline: "For agencies running social for multiple clients",
    highlighted: true,
    ribbon: "Our lowest price ever",
    cta: "Claim your deal",
    prices: {
      // From the discount pricing sheet: $139/mo regular, 35% off quarterly, 50% off yearly.
      monthly: { price: 139, billed: "$139 billed monthly" },
      quarterly: {
        oldPrice: 139,
        price: 90, // $90.35
        billed: "$271.05 billed quarterly",
        saved: "save $145",
        discount: "-35%",
      },
      yearly: {
        oldPrice: 139,
        price: 69, // $69.50
        billed: "$834 billed annually",
        saved: "save $834",
        discount: "-50%",
      },
    },
    credits: "138,875",
    quotas: [
      { kind: "stepper", icon: `${A}/at-sign.svg`, text: "social accounts", initial: 25, info: true },
      { kind: "text", icon: `${A}/infinity.svg`, text: "Unlimited posting" },
      { kind: "text", icon: `${A}/infinity.svg`, strong: "Unlimited", text: " workspaces" },
      { kind: "text", icon: `${A}/infinity.svg`, strong: "Unlimited", text: " users" },
      { kind: "text", icon: `${A}/workspace.svg`, text: "7500 API requests / month" },
    ],
    featuresHeading: "Everything in ‘Advanced’, plus:",
    features: ["EasyConnect", "Live training", "Priority Support"],
    addOns: ADD_ONS,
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

function BillingToggle({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div className="flex justify-center pt-6">
      <div
        role="radiogroup"
        aria-label="Billing period"
        className="flex w-full max-w-[520px] rounded-full border border-[#dfe3e8] bg-[#f3f4f6] p-0.5 drop-shadow-[0px_8px_12px_rgba(15,23,42,0.04)]"
      >
        {PERIODS.map((p) => {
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
  return <img src={`${A}/chevron-down.svg`} alt="" aria-hidden className="size-4 shrink-0" />;
}

function InfoIcon() {
  return <img src={`${A}/info.svg`} alt="" aria-hidden className="size-4 shrink-0" />;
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

function AccountStepper({ initial, label }: { initial: number; label: string }) {
  const [count, setCount] = useState(initial);
  const clamp = (n: number) => Math.min(999, Math.max(1, n));
  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        aria-label={`Fewer ${label}`}
        onClick={() => setCount((c) => clamp(c - 1))}
        className="flex size-8 cursor-pointer items-center justify-center rounded-l-[10px] border border-[#ced4da] hover:bg-white"
      >
        <img src={`${A}/minus.svg`} alt="" aria-hidden className="size-3" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={999}
        aria-label={`Number of ${label}`}
        value={count}
        onChange={(e) => setCount(clamp(Number(e.target.value) || 1))}
        className="h-8 w-10 [appearance:textfield] border border-[#ced4da] bg-white text-center text-[14px] font-semibold text-black outline-none focus:border-[#950054] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label={`More ${label}`}
        onClick={() => setCount((c) => clamp(c + 1))}
        className="flex size-8 cursor-pointer items-center justify-center rounded-r-[10px] border border-[#ced4da] hover:bg-white"
      >
        <img src={`${A}/plus.svg`} alt="" aria-hidden className="size-3" />
      </button>
    </div>
  );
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
            style={{ "--strike-delay": `${index * STRIKE_STAGGER_MS}ms` } as CSSProperties}
          >
            <span className="sr-only">Regular price </span>
            <span className="text-[28px]">$</span>
            <span className="text-[36px]">{p.oldPrice}</span>
          </s>
        )}
        <span className="flex items-end gap-1">
          <span className="text-[48px] leading-9 font-bold tracking-[-1.44px] text-black">
            <AnimatedNumber value={p.price} prefix="$" />
          </span>
          <span className="text-[16px] font-medium text-[#848484]">/month</span>
        </span>
      </p>
      <p className="text-[16px] leading-6 text-[#707070]">{p.billed}</p>
    </div>
  );
}

function PlanCard({
  plan,
  period,
  index,
  waitlist,
  trayOpen,
  onTrayChange,
}: {
  plan: Plan;
  period: Period;
  index: number;
  waitlist: boolean;
  trayOpen: boolean;
  onTrayChange: (open: boolean) => void;
}) {
  const price = plan.prices[period];
  const hl = plan.highlighted;

  return (
    <article
      className={`relative flex h-max flex-col gap-6 rounded-[20px] px-5 py-7 ${
        hl ? "border-[3px] border-[#98085a] bg-[#f2ebef]" : "border border-[#e6e8ee] bg-[#f7f7f7]"
      }`}
    >
      {plan.ribbon && (
        <span className="absolute -top-[14px] left-1/2 -translate-x-1/2 rounded-[10px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-2 py-1.5 text-[12px] font-semibold whitespace-nowrap text-white italic">
          {plan.ribbon}
        </span>
      )}

      {/* Name + tagline */}
      <header className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-[24px] leading-6 font-bold text-black">{plan.name}</h3>
          {price.discount && (
            <span
              className={`rounded-[10px] px-2.5 text-[12px] font-semibold italic ${
                hl
                  ? "bg-gradient-to-r from-[#0099ff] to-[#086eb1] py-1.5 text-white"
                  : "bg-[rgba(159,212,248,0.3)] py-2 text-[#0061a2]"
              }`}
            >
              {price.discount}
            </span>
          )}
        </div>
        <p className="text-[16px] leading-6 whitespace-pre-wrap text-black">{plan.tagline}</p>
      </header>

      <PriceBlock p={price} index={index} />

      {/* CTA + savings. On the waitlist page the CTA opens an email field instead of linking. */}
      <div className="flex flex-col items-center gap-1.5 pt-4">
        {waitlist ? (
          <WaitlistCta
            highlighted={hl}
            label={period === "monthly" ? `Get ${plan.name}` : (price.cta ?? plan.cta)}
            gift={period !== "monthly"}
            open={trayOpen}
            onOpenChange={onTrayChange}
          />
        ) : (
          <a
            href={CTA_BEST_PRICE_HREF}
            className={`flex h-[55.625px] w-full items-center justify-center gap-3 rounded-full text-[20px] font-medium tracking-[0.15px] transition ${
              hl
                ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-white hover:brightness-110"
                : "border border-[#c3c3c3] bg-[#e7e7e7] text-black hover:bg-[#dedede]"
            }`}
          >
            {/* Monthly is full price: plain "Get <plan>" button, no deal gift icon. */}
            {period === "monthly" ? (
              `Get ${plan.name}`
            ) : (
              <>
                <GiftIcon white={hl} />
                {price.cta ?? plan.cta}
              </>
            )}
          </a>
        )}
        {price.saved && <p className="text-shimmer text-[16px] font-semibold whitespace-pre">{price.saved}</p>}
      </div>

      {/* Quotas */}
      <ul className="flex flex-col gap-3">
        {plan.quotas.map((q, i) => (
          <li key={i} className="flex flex-wrap items-center gap-1.5 text-[14px] leading-[21.7px] font-medium text-black">
            <span className="flex h-[21px] w-5 items-center justify-center pt-px">
              <img src={q.icon} alt="" aria-hidden className="size-4" />
            </span>
            {q.kind === "stepper" ? (
              <>
                <AccountStepper initial={q.initial} label={q.text} />
                <span>{q.text}</span>
              </>
            ) : (
              <span>
                {q.strong && <strong className="font-bold">{q.strong}</strong>}
                {q.text}
              </span>
            )}
            {q.info && <InfoIcon />}
          </li>
        ))}
      </ul>

      <Divider />

      {/* AI credits */}
      <div className="flex items-center justify-between py-2">
        <span className="flex items-center gap-3 text-[14px] leading-[21px]">
          <img src={`${A}/sparkle.svg`} alt="" aria-hidden className="size-4" />
          <span className="font-medium text-[#344054]">
            <strong className="font-bold text-black">{plan.credits} </strong>AI Credits
          </span>
        </span>
        <Chevron />
      </div>

      <Divider />

      {/* Features */}
      <div className="flex flex-col gap-3">
        {plan.featuresHeading && (
          <h4 className="text-[16px] leading-[21.7px] font-bold text-black">{plan.featuresHeading}</h4>
        )}
        <ul className="flex flex-col gap-3">
          {plan.features.map((f) => {
            const text = typeof f === "string" ? f : f.text;
            return (
              <li key={text} className="flex items-center gap-1.5 text-[14px] leading-5 text-black">
                <span className="flex size-3.5 shrink-0 items-center justify-center">
                  <img src={`${A}/check.svg`} alt="" aria-hidden className="w-[9.5px]" />
                </span>
                {text}
                {typeof f !== "string" && <NetworkIcons icons={f.icons} />}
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
            <h4 className="text-[16px] leading-[21.7px] font-bold text-black">Add Ons</h4>
            <ul className="flex flex-col gap-3">
              {plan.addOns.map((a) => (
                <li key={a.name} className="flex items-center justify-between py-2">
                  <span className="flex items-center gap-2 text-[14px] leading-[21px] text-black">
                    <span className="flex size-5 items-center justify-center">
                      <img src={a.icon} alt="" aria-hidden className="size-4" />
                    </span>
                    {a.name}
                    {a.info && <InfoIcon />}
                  </span>
                  <Chevron />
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
            Buy with Confidence
          </h3>
          <ul className="flex flex-col gap-2.5">
            {GUARANTEE_POINTS.map((t) => (
              <li key={t} className="flex items-center gap-2 text-[16px] leading-5 font-medium text-black">
                <span className="flex size-4 shrink-0 items-center justify-center">
                  <img src={`${A}/check-lg.svg`} alt="" aria-hidden className="w-[11px]" />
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
}: {
  variant?: "deal" | "waitlist";
  /** Section heading; `null` hides it visually (it stays for screen readers). */
  heading?: React.ReactNode;
  /** Show the money-back guarantee under the cards. */
  guarantee?: boolean;
}) {
  const [period, setPeriod] = useState<Period>(DEFAULT_PERIOD);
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

        <BillingToggle value={period} onChange={setPeriod} />

        {/* Every "Claim this deal" link targets #pricing, so it lands on the plan cards
            just below the fixed navbar rather than on the section heading. */}
        <div
          id="pricing"
          ref={cardsRef}
          data-struck={struck}
          className="group/cards mt-12 grid scroll-mt-[104px] md:scroll-mt-[128px] grid-cols-1 items-start gap-x-5 gap-y-10 md:mt-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-5"
        >
          {PLANS.map((plan, i) => (
            <div
              key={plan.id}
              className={
                plan.highlighted
                  ? "md:col-span-2 md:mx-auto md:w-full md:max-w-[calc(50%-10px)] lg:col-span-1 lg:max-w-none"
                  : undefined
              }
            >
              <PlanCard
                plan={plan}
                period={period}
                index={i}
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
