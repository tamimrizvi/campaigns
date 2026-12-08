"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, type ReactNode } from "react";
import {
  Bell,
  ChevronUp,
  CreditCard,
  FolderTree,
  Gift,
  LayoutGrid,
  Lock,
  Mail,
  MoreVertical,
  PanelLeft,
  Settings,
  Share2,
  Stamp,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useVariants } from "@/lib/variants";
import { InlineCountdown } from "../trial/UpgradeModals";
import { API_OFFERS, apiOffersFor } from "../bf/segments";

// Billing & Plan for the Social Media API plan, as in the product: settings nav, Plan / Limits
// and usage / Invoices, the plan card, subscriptions table, payment method and cancel. Monthly and
// quarterly members get the Black Friday card under the tabs; it and "Upgrade Subscription" open
// the API upgrade modal (longer billing only).

type Tab = "plan" | "limits" | "invoices";

const ACCOUNT_NAV: { label: string; icon: LucideIcon; active?: boolean }[] = [
  { label: "Your Profile", icon: User },
  { label: "Billing & Plan", icon: CreditCard, active: true },
  { label: "Notifications", icon: Bell },
  { label: "Email Notification Status", icon: Mail },
  { label: "Refer & Earn", icon: Gift },
];
const WORKSPACE_NAV: { label: string; icon: LucideIcon; locked?: boolean }[] = [
  { label: "Basic Settings", icon: Settings },
  { label: "Social Accounts", icon: Share2 },
  { label: "Approval Workflows", icon: Stamp, locked: true },
  { label: "Team Members", icon: Users },
  { label: "Content Categories", icon: FolderTree },
  { label: "Miscellaneous", icon: LayoutGrid },
];

const PERIOD = {
  monthly: { label: "Monthly", renewal: "$19 / month", months: 1 },
  quarterly: { label: "Quarterly", renewal: "$57 / quarter", months: 3 },
  yearly: { label: "Yearly", renewal: "$228 / year", months: 12 },
} as const;

export default function ApiBillingPage() {
  const { user, setSurface } = useVariants();
  const [tab, setTab] = useState<Tab>("plan");
  const offers = apiOffersFor(user.billing);
  const p = PERIOD[user.billing];
  const next = new Date(2026, 8, 7);
  next.setMonth(next.getMonth() + p.months);
  const nextLabel = next.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const upgrade = () => offers.length && setSurface({ kind: "upgrade" });

  return (
    <div className="flex min-h-[calc(100svh-40px)] bg-[#f4f6f9]">
      <SettingsNav />
      <div className="min-w-0 flex-1 px-4 pt-5 pb-24 md:px-8 lg:pt-4">
        <div className="mx-auto flex max-w-[990px] flex-col gap-4">
          <Card className="px-5 pt-5 pb-0 md:px-6">
            <h1 className="text-xl font-medium text-[#1f2937] md:text-[22px]">
              Billing &amp; Plan
            </h1>
            <div
              role="tablist"
              aria-label="Billing & Plan"
              className="mt-3 flex gap-1"
            >
              {(
                [
                  ["plan", "Plan"],
                  ["limits", "Limits and usage"],
                  ["invoices", "Invoices"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "cursor-pointer border-b-2 px-3 pt-1 pb-3 text-[15px] transition",
                    tab === id
                      ? "border-[#2f6fed] font-medium text-[#2f6fed]"
                      : "border-transparent text-[#4b5563] hover:text-[#1f2937]",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </Card>

          {offers.length > 0 && <ApiDealCard onCta={upgrade} />}

          {tab === "plan" ? (
            <>
              <Card className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex flex-col gap-1">
                    <span className="flex items-center gap-2">
                      <span className="text-[18px] font-semibold text-[#1f2937]">
                        API Plan {p.label}
                      </span>
                      <span className="rounded-full bg-[#e7f6ec] px-2 py-0.5 text-[11px] font-medium text-[#22a06b]">
                        Active
                      </span>
                    </span>
                    <span className="text-[13px] text-[#4b5563]">
                      Billed {p.label.toLowerCase()}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={upgrade}
                    disabled={!offers.length}
                    className="h-10 rounded-lg bg-[#2f6fed] px-4 text-sm font-medium text-white transition hover:bg-[#245fd6] disabled:cursor-default disabled:opacity-50"
                  >
                    Upgrade Subscription
                  </button>
                </div>
                <div className="grid gap-4 border-t border-[#eef0f4] pt-4 md:grid-cols-3 md:divide-x md:divide-[#eef0f4]">
                  <Stat label="Renewal Amount" value={p.renewal} />
                  <Stat
                    label="Next Renewal"
                    value={nextLabel}
                    sub="Renews automatically"
                    className="md:pl-4"
                  />
                  <Stat
                    label="Subscribed on"
                    value="Sep 07, 2026"
                    className="md:pl-4"
                  />
                </div>
              </Card>

              <Card className="flex flex-col gap-3">
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-medium text-[#1f2937]">
                    Your Subscriptions
                  </span>
                  <span className="text-[13px] text-[#4b5563]">
                    Everything currently billing on this workspace.
                  </span>
                </span>
                <div className="overflow-x-auto rounded-xl border border-[#eceef2]">
                  <table className="w-full min-w-[640px] text-left text-[13px]">
                    <thead className="border-b border-[#eceef2] text-[12px] font-semibold text-[#374151]">
                      <tr>
                        {[
                          "Subscription Plan",
                          "Created Date",
                          "Renewal Amount",
                          "Renewal Date",
                          "Status",
                          "Action",
                        ].map((h) => (
                          <th key={h} className="px-4 py-3 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="text-[#374151]">
                      <tr>
                        <td className="px-4 py-4">API Plan {p.label}</td>
                        <td className="px-4 py-4">Sep 07, 2026 04:49 AM</td>
                        <td className="px-4 py-4">{p.renewal}</td>
                        <td className="px-4 py-4">{nextLabel} 04:49 AM</td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-[#e7f6ec] px-2 py-0.5 text-[11px] font-medium text-[#22a06b]">
                            Active
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <MoreVertical className="size-4 text-[#6b7280]" />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex flex-col gap-3">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[15px] font-medium text-[#1f2937]">
                      Payment Method
                    </span>
                    <span className="text-[13px] text-[#4b5563]">
                      The method we charge for renewals and purchases.
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-12 items-center justify-center rounded-md border border-[#e5e7eb] text-[13px] font-extrabold text-[#1a1f71] italic">
                      VISA
                    </span>
                    <span className="flex flex-col text-[13px]">
                      <span className="font-medium text-[#1f2937]">
                        Visa ending 4313
                      </span>
                      <span className="text-[#6b7280]">Expires 04/2030</span>
                    </span>
                  </span>
                </span>
                <button
                  type="button"
                  className="h-10 rounded-lg bg-[#2f6fed] px-4 text-sm font-medium text-white"
                >
                  Update Payment Method
                </button>
              </Card>

              <Card className="flex flex-col gap-3">
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-medium text-[#1f2937]">
                    Cancel plan
                  </span>
                  <span className="text-[13px] text-[#4b5563]">
                    Ends the subscription at the end of the current term.
                  </span>
                </span>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef0f4] pt-3">
                  <p className="max-w-[480px] text-[13px] text-[#4b5563]">
                    Your workspace stays active until {nextLabel}. After that
                    you’ll lose access to your work, so export anything you want
                    to keep first.
                  </p>
                  <span className="flex gap-2">
                    <button
                      type="button"
                      className="h-9 rounded-lg bg-[#f1f3f7] px-3 text-sm text-[#374151]"
                    >
                      Pause Subscription
                    </button>
                    <button
                      type="button"
                      className="h-9 rounded-lg border border-[#ef4444] px-3 text-sm font-medium text-[#ef4444]"
                    >
                      Cancel plan
                    </button>
                  </span>
                </div>
              </Card>
            </>
          ) : (
            <Card>
              <p className="text-[13px] text-[#6b7280]">
                {tab === "limits"
                  ? "Requests used: 84 / 3,000 · Resets on November 1, 2026"
                  : "No invoices yet."}
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

/** The Black Friday card for monthly and quarterly API members (same look as the app's). */
function ApiDealCard({ onCta }: { onCta: () => void }) {
  const o = API_OFFERS.yearly;
  return (
    <section
      aria-labelledby="api-billing-deal"
      className="relative overflow-hidden rounded-[22px] p-5 text-white md:p-7"
      style={{
        backgroundImage:
          "linear-gradient(120deg, #0f0f0f 0%, #111 40%, #000509 60%, #3c0022 100%)",
      }}
    >
      <img
        aria-hidden
        src="/assets/paywall/glow.svg"
        alt=""
        className="pointer-events-none absolute -top-[300px] left-1/2 w-[1600px] max-w-none -translate-x-1/2 opacity-70"
      />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div className="flex max-w-[560px] flex-col gap-3">
          <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1 text-xs font-semibold italic">
            Cyber Monday · for API members
          </span>
          <h2
            id="api-billing-deal"
            className="font-display text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] md:text-[30px]"
          >
            Go yearly, pay half
            <br />
            <span className="text-[#fcb5dd]">for your first year</span>
          </h2>
          <p className="text-sm leading-6 text-white/75 md:text-[15px]">
            Cyber Monday only: the API at ${o.perMonth}/mo instead of $
            {o.regular} for your first year, billed yearly. Same key, webhooks
            and integrations.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 lg:w-[300px]">
          <div className="flex items-end justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
            <span className="flex flex-col">
              <span className="text-xs text-white/60">API Yearly</span>
              <span className="font-display text-2xl font-semibold tabular-nums">
                ${o.perMonth}
                <span className="text-sm font-normal text-white/60">/mo</span>
              </span>
            </span>
            <span className="flex flex-col items-end gap-1">
              <span className="rounded-full bg-[#0099ff]/20 px-2 py-0.5 text-[11px] font-bold text-[#7cc4ff]">
                -{o.discount}
              </span>
              <s className="text-xs text-white/45 tabular-nums">
                ${o.regular}/mo
              </s>
            </span>
          </div>
          <button
            type="button"
            onClick={onCta}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-base font-medium text-white transition hover:brightness-110"
          >
            <img
              src="/assets/modals/gift.svg"
              alt=""
              aria-hidden
              className="size-5"
            />
            Switch &amp; save ${o.save}
          </button>
          <InlineCountdown icon={false} className="justify-center text-xs" />
        </div>
      </div>
    </section>
  );
}

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[18px] bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] md:p-6",
        className,
      )}
    >
      {children}
    </section>
  );
}

function Stat({
  label,
  value,
  sub,
  className,
}: {
  label: string;
  value: string;
  sub?: string;
  className?: string;
}) {
  return (
    <span className={cn("flex flex-col gap-1", className)}>
      <span className="text-[13px] text-[#6b7280]">{label}</span>
      <span className="text-[16px] font-semibold text-[#1f2937]">{value}</span>
      {sub && <span className="text-[12px] text-[#6b7280]">{sub}</span>}
    </span>
  );
}

function SettingsNav() {
  const { setDashView } = useVariants();
  return (
    <aside className="sticky top-0 hidden h-svh w-[248px] shrink-0 overflow-y-auto border-r border-[#eceef2] bg-[#fafbfc] px-3 py-4 lg:block">
      <div className="flex items-center justify-between px-2 pb-4">
        <span className="text-[15px] font-medium text-[#1f2937]">Settings</span>
        <button
          type="button"
          onClick={() => setDashView("home")}
          aria-label="Back to the API dashboard"
          className="rounded-md p-1 text-[#6b7280] hover:bg-[#eef0f4]"
        >
          <PanelLeft className="size-[18px]" />
        </button>
      </div>
      <Group title="Account Settings">
        {ACCOUNT_NAV.map(({ label, icon: Icon, active }) => (
          <span
            key={label}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
              active
                ? "bg-[#e8f0fe] font-medium text-[#1f2937]"
                : "text-[#374151]",
            )}
          >
            <Icon
              className={cn(
                "size-4",
                active ? "text-[#22a06b]" : "text-[#6b7280]",
              )}
              strokeWidth={1.75}
            />
            {label}
          </span>
        ))}
      </Group>
      <Group title="Workspace Settings">
        {WORKSPACE_NAV.map(({ label, icon: Icon, locked }) => (
          <span
            key={label}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
              locked ? "text-[#9aa1ab]" : "text-[#374151]",
            )}
          >
            <Icon
              className={cn(
                "size-4",
                locked ? "text-[#c3c8d0]" : "text-[#6b7280]",
              )}
              strokeWidth={1.75}
            />
            <span className="flex-1">{label}</span>
            {locked && <Lock className="size-4 text-[#6b7280]" />}
          </span>
        ))}
      </Group>
    </aside>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-3 flex flex-col gap-0.5">
      <p className="flex items-center justify-between rounded-lg bg-[#eef0f4] px-3 py-2 text-[13px] font-medium text-[#374151]">
        {title}
        <ChevronUp className="size-4" />
      </p>
      {children}
    </div>
  );
}
