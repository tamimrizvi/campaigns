"use client";
/* eslint-disable @next/next/no-img-element */
import { useId, useState } from "react";
import { openCheckout, toCheckoutPlan } from "@/lib/checkout";
import {
  billingCycles,
  featureCategories,
  plans,
  socialNetworks,
  UNLIMITED,
  type BillingCycle,
  type CellValue,
  type FeatureCategory,
  type FeatureRow,
  type Plan,
} from "./compareFeaturesData";

// Shared column template so the sticky plan header lines up with the table below.
// Mobile: feature column + 3 compact value columns. md+: 40% / 20% / 20% / 20% (as in the design).
const COL_WIDTHS = [
  "w-[37%] md:w-[40%]",
  "w-[21%] md:w-[20%]",
  "w-[21%] md:w-[20%]",
  "w-[21%] md:w-[20%]",
];

// Sticky offset: sits just under the floating navbar. Pages without the navbar
// (the trial-expired paywall) pass `stickyTop="top-0"`.
const STICKY_TOP = "top-[76px] md:top-24";

export default function CompareFeatures({
  stickyTop = STICKY_TOP,
}: {
  stickyTop?: string;
}) {
  const [cycle, setCycle] = useState<BillingCycle>("yearly");

  return (
    <section
      id="compare-features"
      aria-labelledby="compare-features-title"
      className="scroll-mt-28 bg-white pt-12 pb-16 md:pb-24"
    >
      <div className="mx-auto grid max-w-[1152px] grid-cols-[37%_21%_21%_21%] px-4 md:grid-cols-[40%_20%_20%_20%] md:px-8">
        {/* Title + billing toggle: own row below lg, first header column (sticky) at lg+ */}
        <div
          className={`col-span-4 flex flex-col items-start gap-4 bg-white pb-6 lg:gap-8 lg:sticky lg:z-20 lg:col-span-1 lg:border-b lg:border-[#e5e7eb] lg:px-6 lg:pt-4 lg:pb-5 ${stickyTop}`}
        >
          <h2
            id="compare-features-title"
            className={`font-display text-[28px] leading-[1.1] font-bold tracking-[-0.02em] text-black md:text-[34px] md:leading-[34px]`}
          >
            Compare features
          </h2>
          <BillingToggle value={cycle} onChange={setCycle} />
        </div>

        {/* Empty feature-column cell keeps the plan headers aligned with the table below lg */}
        <div
          aria-hidden
          className={`sticky z-20 border-b border-[#e5e7eb] bg-white lg:hidden ${stickyTop}`}
        />

        {/* Plan header cells (sticky) */}
        {plans.map((plan) => (
          <PlanHeader
            key={plan.name}
            plan={plan}
            cycle={cycle}
            stickyTop={stickyTop}
          />
        ))}

        {/* Feature table */}
        <table className="col-span-4 w-full table-fixed border-collapse text-left">
          <caption className="sr-only">
            Feature comparison of ContentStudio plans
          </caption>
          <colgroup>
            {COL_WIDTHS.map((w, i) => (
              <col key={i} className={w} />
            ))}
          </colgroup>
          <thead className="sr-only">
            <tr>
              <th scope="col">Feature</th>
              {plans.map((plan) => (
                <th key={plan.name} scope="col">
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          {featureCategories.map((category, i) => (
            <Category
              key={category.title}
              category={category}
              first={i === 0}
            />
          ))}
        </table>
      </div>
    </section>
  );
}

/* ---------------------------------- Header --------------------------------- */

function BillingToggle({
  value,
  onChange,
}: {
  value: BillingCycle;
  onChange: (c: BillingCycle) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Billing cycle"
      className="grid h-[43px] w-full max-w-[387px] grid-cols-3 rounded-full border border-[#dfe3e8] bg-[#f3f4f6] p-[2px] shadow-[0px_8px_12px_rgba(15,23,42,0.04)]"
    >
      {billingCycles.map((c) => {
        const active = c.id === value;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(c.id)}
            className={`flex items-center justify-center gap-1 rounded-full px-1.5 text-[13px] leading-[13px] font-semibold tracking-[-0.39px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1d6fdf] ${
              active
                ? "bg-white text-[#1d6fdf] shadow-[0px_2px_4px_rgba(16,24,40,0.08)]"
                : "text-[#5b6473] hover:text-[#1b1b1b]"
            }`}
          >
            {c.label}
            {c.badge && (
              <span className="rounded-full bg-[#dceafb] px-1.5 py-1 text-[11px] leading-[11px] font-bold tracking-[-0.33px] whitespace-nowrap text-[#1d6fdf] sm:px-2">
                {c.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function PlanHeader({
  plan,
  cycle,
  stickyTop,
}: {
  plan: Plan;
  cycle: BillingCycle;
  stickyTop: string;
}) {
  return (
    <div
      className={`sticky z-20 flex flex-col items-center border-b border-[#e5e7eb] bg-white px-1 pt-3 pb-3 text-center md:px-3 lg:pt-4 lg:pb-5 ${stickyTop}`}
    >
      <p
        className={`font-display text-xs leading-4 font-bold text-[#101828] sm:text-sm md:text-base md:leading-6`}
      >
        {plan.name}
      </p>
      <p className="pt-1 font-bold text-[#101828] md:pt-1.5">
        <span className="text-sm leading-5 md:text-lg md:leading-[27px]">
          ${plan.price[cycle]}
        </span>
        <span className="text-[11px] leading-5 font-normal text-[#667085] md:text-sm md:leading-[21px]">
          {" "}
          /mo
        </span>
      </p>
      <button
        type="button"
        onClick={() =>
          openCheckout({ plan: toCheckoutPlan(plan.name), period: cycle })
        }
        className={`mt-2 flex cursor-pointer w-full max-w-[180px] items-center justify-center rounded-full border px-1 py-1.5 text-center text-[11px] leading-4 font-semibold transition md:whitespace-nowrap hover:brightness-95 sm:text-xs md:mt-4 md:px-4 md:py-2.5 md:text-sm md:leading-[21px] border-transparent bg-[#950054] bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%)] text-white hover:brightness-110`}
      >
        {cycle === "monthly" ? `Get ${plan.name}` : plan.ctaLabel}
        <span className="sr-only"> ({plan.name})</span>
      </button>
    </div>
  );
}

/* ---------------------------------- Table ---------------------------------- */

function Category({
  category,
  first,
}: {
  category: FeatureCategory;
  first: boolean;
}) {
  const [open, setOpen] = useState(true);
  const rowsId = useId();

  return (
    <>
      <tbody>
        <tr>
          <th
            colSpan={4}
            scope="colgroup"
            className={`p-0 font-normal ${first ? "" : "pt-3"}`}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={rowsId}
              onClick={() => setOpen((o) => !o)}
              className="flex w-full items-center justify-between gap-4 border-b border-[#e5e7eb] bg-white py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1d6fdf]"
            >
              <span className="px-2 text-base leading-6 font-bold text-[#101828] md:px-4 md:text-lg md:leading-[27px]">
                {category.title}
              </span>
              <img
                src="/assets/compare/chevron.svg"
                alt=""
                width={20}
                height={20}
                className={`size-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </button>
          </th>
        </tr>
      </tbody>
      <tbody id={rowsId} hidden={!open}>
        {category.rows.map((row) => (
          <Row key={row.feature} row={row} />
        ))}
      </tbody>
    </>
  );
}

function InfoIcon({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <img
      src="/assets/compare/info.svg"
      alt={label ?? ""}
      title={label}
      aria-hidden={label ? undefined : true}
      width={16}
      height={16}
      className={`inline-block size-4 shrink-0 ${className}`}
    />
  );
}

const cellBase =
  "border-b border-[#e5e7eb] py-2.5 text-xs leading-4 md:text-sm md:leading-5";

function Row({ row }: { row: FeatureRow }) {
  return (
    <tr>
      <th
        scope="row"
        className={`${cellBase} px-2 text-left font-normal text-[#1f2937] md:px-4`}
      >
        {row.feature}
        {row.info && (
          <InfoIcon
            label={row.tooltip}
            className="ml-1.5 align-[-3px] md:ml-4"
          />
        )}
      </th>
      {"networks" in row ? (
        <td colSpan={3} className={`${cellBase} px-2 md:px-4`}>
          <ul
            className="flex flex-wrap items-center justify-center gap-1.5 md:gap-3"
            aria-label="Supported social networks"
          >
            {socialNetworks.map((n) => (
              <li key={n.name}>
                <img
                  src={n.icon}
                  alt={n.name}
                  title={n.name}
                  width={37}
                  height={37}
                  className="size-6 md:size-[37px]"
                />
              </li>
            ))}
          </ul>
        </td>
      ) : (
        row.values.map((v, i) => {
          const featured = plans[i].featured;
          return (
            <td
              key={i}
              className={`${cellBase} px-1 text-center text-[#374151] md:px-3 ${featured ? "bg-[#f2ebef]" : ""}`}
            >
              <Value value={v} featured={featured} />
            </td>
          );
        })
      )}
    </tr>
  );
}

function Value({ value, featured }: { value: CellValue; featured?: boolean }) {
  if (value === true) {
    return (
      <>
        <img
          src="/assets/compare/check.svg"
          alt=""
          aria-hidden
          width={16}
          height={12}
          className="mx-auto h-[12.4375px] w-4"
        />
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <img
          src="/assets/compare/close.svg"
          alt=""
          aria-hidden
          width={24}
          height={24}
          className="mx-auto size-5 md:size-6"
        />
        <span className="sr-only">Not included</span>
      </>
    );
  }
  if (value === UNLIMITED) {
    return (
      <>
        <img
          src="/assets/compare/infinity.svg"
          alt=""
          aria-hidden
          width={24}
          height={24}
          className="mx-auto size-5 md:size-6"
        />
        <span className="sr-only">Unlimited</span>
      </>
    );
  }
  if (typeof value === "string") return <>{value}</>;
  if (!("text" in value)) return null;
  const text = value.emphasis ? (
    <span className="font-bold text-[#347452]">{value.text}</span>
  ) : (
    value.text
  );
  if (!value.info) return <>{text}</>;
  // Highlighted column: number stays centred, icon hangs to its right (md+). Other columns: text + icon centred as a group.
  return featured ? (
    <span className="relative inline-block">
      {text}
      <InfoIcon
        label={value.tooltip}
        className="ml-1 align-[-3px] md:absolute md:top-0.5 md:left-full md:ml-[7px] md:align-baseline"
      />
    </span>
  ) : (
    <span className="inline-flex items-center justify-center gap-1">
      {text}
      <InfoIcon label={value.tooltip} />
    </span>
  );
}
