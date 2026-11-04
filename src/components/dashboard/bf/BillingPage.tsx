"use client";

import { ArrowLeft, CreditCard, Download } from "lucide-react";

import { cn } from "@/lib/utils";
import { isPaid, useVariants, type Billing } from "@/lib/variants";
import { DealCard, useBfUser } from "./BlackFriday";
import { CURRENT_PER_MONTH, OFFERS, PLAN_NAMES, PLAN_SPECS, fmtPrice } from "./segments";

const PERIOD: Record<Billing, { label: string; months: number }> = {
  monthly: { label: "Billed monthly", months: 1 },
  quarterly: { label: "Billed quarterly", months: 3 },
  yearly: { label: "Billed yearly", months: 12 },
};

// Placeholder usage and invoices for the prototype.
const INVOICES = [
  { date: "Nov 1, 2026", id: "INV-20431" },
  { date: "Oct 1, 2026", id: "INV-19876" },
  { date: "Sep 1, 2026", id: "INV-19302" },
];

/** Billing & plan page, with the Black Friday banner on top for users who have a deal. */
export default function BillingPage() {
  const { user, setDashView, setSurface } = useVariants();
  const bf = useBfUser();
  if (!isPaid(user.plan)) return null;
  const spec = PLAN_SPECS[user.plan];
  const perMonth = CURRENT_PER_MONTH[`${user.plan}-${user.billing}`];
  const period = PERIOD[user.billing];
  const charge = fmtPrice(Math.round(perMonth * period.months * 100) / 100);

  const usage = [
    { label: "Social accounts", used: Math.max(1, spec.accounts - 1), cap: spec.accounts },
    { label: "AI credits this month", used: Math.round(Number(spec.credits.replace(/,/g, "")) * 0.72), cap: Number(spec.credits.replace(/,/g, "")) },
    { label: "Workspaces", used: 1, cap: spec.workspaces === "Unlimited" ? null : Number(spec.workspaces) },
    { label: "Users", used: 1, cap: spec.users === "Unlimited" ? null : Number(spec.users) },
  ];

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setDashView("home")}
          aria-label="Back to home"
          className="flex size-10 items-center justify-center rounded-xl border border-[#e6e8ee] bg-white text-[#1f2937] transition hover:bg-[#f1f3f7]"
        >
          <ArrowLeft className="size-4" />
        </button>
        <h1 className="text-xl font-semibold text-[#1f2937] md:text-2xl">Billing &amp; plan</h1>
      </div>

      {bf && (
        <DealCard
          badge={bf.copy.badge}
          title={bf.copy.billingTitle}
          body={bf.copy.billingBody}
          offer={OFFERS[bf.copy.featured]}
          cta={bf.copy.cta}
          onCta={() => setSurface({ kind: "upgrade" })}
          labelId="bf-billing-banner"
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section aria-labelledby="current-plan" className="flex flex-col gap-5 rounded-[22px] border border-[#eceef2] bg-white p-5 md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[#6b7280]">Current plan</p>
              <h2 id="current-plan" className="mt-1 text-2xl font-semibold text-[#1f2937]">
                {PLAN_NAMES[user.plan]}
              </h2>
              <p className="mt-1 text-sm text-[#6b7280]">{period.label}</p>
            </div>
            <StatusPill status={user.status} />
          </div>
          <div className="flex items-end gap-1">
            <span className="text-[32px] leading-none font-semibold text-[#1f2937] tabular-nums">{fmtPrice(perMonth)}</span>
            <span className="text-sm text-[#6b7280]">/month</span>
          </div>
          <p className="text-sm text-[#4b5563]">
            {user.status === "cancel-scheduled"
              ? "Your plan ends on Dec 12, 2026. You won’t be charged again."
              : user.status === "paused"
                ? "Your plan is paused. Posts won’t publish until you resume."
                : `Next charge ${charge} on Dec 12, 2026.`}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => (bf ? setSurface({ kind: "upgrade" }) : undefined)}
              className="h-10 rounded-xl bg-[#2f6fed] px-4 text-sm font-semibold text-white transition hover:bg-[#245fd6]"
            >
              Change plan
            </button>
            <button type="button" className="h-10 rounded-xl bg-[#eef0f4] px-4 text-sm font-medium text-[#4b5563] transition hover:bg-[#e3e6ec]">
              {user.status === "paused" ? "Resume plan" : "Pause plan"}
            </button>
            <button type="button" className="h-10 px-2 text-sm font-medium text-[#6b7280] hover:text-[#1f2937] hover:underline">
              Cancel plan
            </button>
          </div>
        </section>

        <section aria-labelledby="usage" className="flex flex-col gap-4 rounded-[22px] border border-[#eceef2] bg-white p-5 md:p-6">
          <h2 id="usage" className="text-base font-semibold text-[#1f2937]">
            Usage
          </h2>
          <ul className="flex flex-col gap-4">
            {usage.map((u) => {
              const pct = u.cap ? Math.min(100, (u.used / u.cap) * 100) : 8;
              return (
                <li key={u.label} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#374151]">{u.label}</span>
                    <span className="text-[#6b7280] tabular-nums">
                      {u.used.toLocaleString("en-US")} / {u.cap ? u.cap.toLocaleString("en-US") : "Unlimited"}
                    </span>
                  </div>
                  <span className="h-2 overflow-hidden rounded-full bg-[#eef0f4]">
                    <span
                      className={cn("block h-full rounded-full", pct >= 80 ? "bg-[#f08a24]" : "bg-[#2f6fed]")}
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <section aria-labelledby="payment" className="flex flex-col gap-4 rounded-[22px] border border-[#eceef2] bg-white p-5 md:p-6">
          <h2 id="payment" className="text-base font-semibold text-[#1f2937]">
            Payment method
          </h2>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#f1f3f7] text-[#4b5563]">
              <CreditCard className="size-5" />
            </span>
            <span className="flex flex-col text-sm">
              <span className="font-medium text-[#1f2937]">Card ending in ••••</span>
              <span className="text-[#6b7280]">Managed by Paddle</span>
            </span>
            <button type="button" className="ml-auto text-sm font-medium text-[#2f6fed] hover:underline">
              Update
            </button>
          </div>
        </section>

        <section aria-labelledby="invoices" className="flex flex-col gap-3 rounded-[22px] border border-[#eceef2] bg-white p-5 md:p-6">
          <h2 id="invoices" className="text-base font-semibold text-[#1f2937]">
            Invoices
          </h2>
          <ul className="divide-y divide-[#eef0f4]">
            {INVOICES.map((inv) => (
              <li key={inv.id} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="w-[110px] text-[#374151]">{inv.date}</span>
                <span className="flex-1 text-[#6b7280]">{inv.id}</span>
                <span className="font-medium text-[#1f2937] tabular-nums">{charge}</span>
                <button type="button" aria-label={`Download ${inv.id}`} className="rounded-lg p-1.5 text-[#6b7280] hover:bg-[#f1f3f7]">
                  <Download className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    active: ["Active", "bg-[#e7f6ee] text-[#16794b]"],
    "cancel-scheduled": ["Cancels Dec 12", "bg-[#fff1e6] text-[#b45309]"],
    paused: ["Paused", "bg-[#eef0f4] text-[#4b5563]"],
  };
  const [label, cls] = map[status] ?? map.active;
  return <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", cls)}>{label}</span>;
}
