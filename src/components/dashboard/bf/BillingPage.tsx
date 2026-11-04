"use client";

import { useState } from "react";
import {
  Bell,
  BookOpen,
  Building2,
  ChevronUp,
  CreditCard,
  Database,
  Download,
  FolderTree,
  Gift,
  KeyRound,
  LayoutGrid,
  Lock,
  Mail,
  Palette,
  PanelLeft,
  Plug,
  Settings,
  Share2,
  Sparkles,
  Stamp,
  User,
  Users,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { isPaid, useVariants, type Billing, type PaidPlan } from "@/lib/variants";
import { DealCard, useBfUser } from "./BlackFriday";
import { CURRENT_PER_MONTH, OFFERS, PLAN_NAMES, PLAN_SHORT, fmtPrice, limitTarget, offerForPlan, type LimitId } from "./segments";

// Billing & Plan, as in the product (Settings → Billing & Plan): a settings sub-nav, the
// Plan / Limits and usage / Invoices tabs, usage limits in three groups and the X wallet.
// The Black Friday banner sits between the tabs and the tab content.

type Tab = "plan" | "limits" | "invoices";
const TABS: { id: Tab; label: string }[] = [
  { id: "plan", label: "Plan" },
  { id: "limits", label: "Limits and usage" },
  { id: "invoices", label: "Invoices" },
];

const ACCOUNT_NAV: { label: string; icon: LucideIcon; active?: boolean; locked?: boolean }[] = [
  { label: "Your Profile", icon: User },
  { label: "Billing & Plan", icon: CreditCard, active: true },
  { label: "Notifications", icon: Bell },
  { label: "Email Notification Status", icon: Mail },
  { label: "Refer & Earn", icon: Gift },
  { label: "White Label", icon: Palette, locked: true },
  { label: "Single Sign-On (SSO)", icon: KeyRound, locked: true },
];

const WORKSPACE_NAV: { label: string; icon: LucideIcon }[] = [
  { label: "Basic Settings", icon: Settings },
  { label: "Social Accounts", icon: Share2 },
  { label: "Approval Workflows", icon: Stamp },
  { label: "Brand Knowledge", icon: BookOpen },
  { label: "Team Members", icon: Users },
  { label: "Content Categories", icon: FolderTree },
  { label: "Other Integrations", icon: Plug },
  { label: "Miscellaneous", icon: LayoutGrid },
];

/* ------------------------------------------------------------------ */
/* Limits                                                              */
/* ------------------------------------------------------------------ */

// `null` cap = unlimited. Unit is appended to the numbers (e.g. "K", " GB").
/** `raise`: which Black Friday modal opens when they're near the cap. */
type Limit = { label: string; used: number; cap: number | null; unit?: string; raise?: LimitId | "workspaces" };
type Group = { title: string; icon: LucideIcon; limits: Limit[]; note?: string };

// Caps per plan. Advanced matches the screenshot; Standard and Agency are scaled placeholders.
// TODO: replace with the real allowances per plan.
const CAPS: Record<PaidPlan, Record<string, number | null>> = {
  standard: { workspaces: 1, accounts: 5, team: 1, text: 25, image: 25, video: 100, clips: 100, reply: 50, automations: 5, storage: 5, api: 1.5 },
  advanced: { workspaces: 2, accounts: 10, team: 2, text: 50, image: 50, video: 200, clips: 200, reply: 100, automations: 10, storage: 15, api: 3 },
  agency: { workspaces: null, accounts: 25, team: null, text: 125, image: 125, video: 500, clips: 500, reply: 250, automations: 25, storage: 50, api: 7.5 },
};

function groupsFor(plan: PaidPlan): Group[] {
  const c = CAPS[plan];
  // A Standard user close to their account limit, so the usage nudge has something to show.
  const accountsUsed = plan === "standard" ? 4 : 1;
  return [
    {
      title: "Workspaces & Social",
      icon: Building2,
      limits: [
        { label: "Workspaces", used: 1, cap: c.workspaces, raise: "workspaces" },
        { label: "Social Accounts", used: accountsUsed, cap: c.accounts, raise: "accounts" },
        { label: "Team Members", used: 0, cap: c.team },
      ],
      note: "X posting moved to the prepaid X Wallet.",
    },
    {
      title: "AI Credits",
      icon: Sparkles,
      limits: [
        { label: "AI Text Credits (words)", used: 0.74, cap: c.text, unit: "K", raise: "credits" },
        { label: "AI Image Credits", used: 11, cap: c.image, raise: "credits" },
        { label: "AI Video Credits", used: 0, cap: c.video },
        { label: "Video Clips Credits", used: 0, cap: c.clips },
        { label: "AI Auto Reply Credits", used: 0, cap: c.reply },
      ],
    },
    {
      title: "Automations & Storage",
      icon: Database,
      limits: [
        { label: "Automation Campaigns", used: 0, cap: c.automations },
        { label: "Media Storage", used: 0.03, cap: c.storage, unit: " GB" },
        { label: "API Credits", used: 0, cap: c.api, unit: "K" },
      ],
    },
  ];
}

const num = (n: number, unit = "") => {
  if (n === 0) return "0";
  if (unit === " GB" && n < 1) return `${Math.round(n * 1000 * 100) / 100} MB`;
  if (unit === "K" && n < 1) return String(Math.round(n * 1000));
  return `${Number.isInteger(n) ? n : Math.round(n * 100) / 100}${unit}`;
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function BillingPage() {
  const { user, setSurface } = useVariants();
  const bf = useBfUser();
  const [tab, setTab] = useState<Tab>("limits");
  if (!isPaid(user.plan)) return null;
  const plan = user.plan;

  return (
    <div className="flex min-h-[calc(100svh-40px)] bg-[#f4f6f9]">
      <SettingsNav />
      {/* Right padding keeps the floating help buttons off the usage numbers. */}
      <div className="min-w-0 flex-1 px-4 pt-5 pb-32 md:px-8 lg:pt-4 lg:pr-[104px]">
        <div className="mx-auto flex max-w-[1104px] flex-col gap-6">
          {/* Title + tabs */}
          <div className="rounded-[18px] bg-white px-5 pt-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] md:px-6">
            <h1 className="text-xl font-medium text-[#1f2937] md:text-[22px]">Billing &amp; Plan</h1>
            <div role="tablist" aria-label="Billing & Plan" className="mt-3 flex gap-1 overflow-x-auto">
              {TABS.map((t) => {
                const selected = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "shrink-0 cursor-pointer border-b-2 px-3 pt-1 pb-3 text-[15px] transition",
                      selected ? "border-[#2f6fed] font-medium text-[#2f6fed]" : "border-transparent text-[#4b5563] hover:text-[#1f2937]",
                    )}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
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

          {tab === "plan" && <PlanTab plan={plan} billing={user.billing} status={user.status} />}
          {tab === "limits" && (
            <>
              <UsageLimits plan={plan} />
              <XWallet />
            </>
          )}
          {tab === "invoices" && <Invoices perMonth={CURRENT_PER_MONTH[`${plan}-${user.billing}`]} billing={user.billing} />}
        </div>
      </div>
    </div>
  );
}

function SettingsNav() {
  const { setDashView } = useVariants();
  return (
    <aside className="sticky top-0 hidden h-svh w-[258px] shrink-0 overflow-y-auto border-r border-[#eceef2] bg-[#fafbfc] px-3 py-4 lg:block">
      <div className="flex items-center justify-between px-2 pb-4">
        <p className="text-base font-medium text-[#1f2937]">Settings</p>
        <button
          type="button"
          onClick={() => setDashView("home")}
          aria-label="Close settings"
          title="Back to home"
          className="rounded-md p-1 text-[#6b7280] hover:bg-[#eef0f4]"
        >
          <PanelLeft className="size-[18px]" />
        </button>
      </div>
      <NavGroup title="Account Settings">
        {ACCOUNT_NAV.map(({ label, icon: Icon, active, locked }) => (
          <a
            key={label}
            href="#"
            onClick={(e) => e.preventDefault()}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
              active ? "bg-[#e8f0fe] font-medium text-[#1f2937]" : locked ? "text-[#9aa1ab]" : "text-[#374151] hover:bg-[#eef0f4]",
            )}
          >
            <Icon className={cn("size-4", active ? "text-[#22a06b]" : "text-[#6b7280]", locked && "text-[#c3c8d0]")} strokeWidth={1.75} />
            <span className="flex-1">{label}</span>
            {locked && <Lock className="size-4 text-[#6b7280]" />}
          </a>
        ))}
      </NavGroup>
      <NavGroup title="Workspace Settings">
        {WORKSPACE_NAV.map(({ label, icon: Icon }) => (
          <a
            key={label}
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-[#374151] transition hover:bg-[#eef0f4]"
          >
            <Icon className="size-4 text-[#6b7280]" strokeWidth={1.75} />
            {label}
          </a>
        ))}
      </NavGroup>
    </aside>
  );
}

function NavGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <p className="flex items-center justify-between rounded-lg bg-[#f0f2f5] px-3 py-2 text-[13px] font-medium text-[#1f2937]">
        {title}
        <ChevronUp className="size-4 text-[#6b7280]" />
      </p>
      <nav aria-label={title} className="mt-1.5 flex flex-col gap-0.5">
        {children}
      </nav>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Limits and usage                                                    */
/* ------------------------------------------------------------------ */

function UsageLimits({ plan }: { plan: PaidPlan }) {
  const { setSurface } = useVariants();
  const bf = useBfUser();
  // Near a cap: "Raise limit" opens the Black Friday usage-limit modal, when a bigger plan is on offer.
  const target = limitTarget(plan);
  const offer = bf && target ? offerForPlan(bf, target) : undefined;
  const raiseLabel = offer && `Get more on ${PLAN_SHORT[offer.plan]} · ${offer.discount} off`;

  return (
    <section aria-labelledby="usage-limits" className="rounded-[18px] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,39,0.04)] md:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="usage-limits" className="text-base font-medium text-[#1f2937]">
          Usage Limits
        </h2>
        <div className="flex items-center gap-4">
          <button type="button" className="text-sm font-medium text-[#2f6fed] hover:underline">
            Manage Add-Ons
          </button>
          <span className="h-5 w-px bg-[#e5e7eb]" />
          <button type="button" aria-label="Usage settings" className="text-[#4b5563]">
            <Settings className="size-4" />
          </button>
        </div>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {groupsFor(plan).map((g) => (
          <div key={g.title} className="rounded-[14px] border border-[#eceef2] p-4">
            <h3 className="flex items-center gap-2.5 text-[15px] font-medium text-[#1f2937]">
              <span className="flex size-7 items-center justify-center rounded-md border border-[#e6e8ee] text-[#4b5563]">
                <g.icon className="size-4" strokeWidth={1.75} />
              </span>
              {g.title}
            </h3>
            <ul className="mt-2 divide-y divide-[#f0f1f4]">
              {g.limits.map((l) => (
                <LimitRow
                  key={l.label}
                  limit={l}
                  raise={
                    raiseLabel && l.raise
                      ? {
                          label: raiseLabel,
                          onClick: () =>
                            setSurface(l.raise === "workspaces" ? { kind: "gate", gate: "workspaces" } : { kind: "limit", limit: l.raise as LimitId }),
                        }
                      : undefined
                  }
                />
              ))}
            </ul>
            {g.note && <p className="mt-3 border-t border-[#f0f1f4] pt-3 text-[13px] text-[#4b5563]">{g.note}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

function LimitRow({ limit: l, raise }: { limit: Limit; raise?: { label: string; onClick: () => void } }) {
  const pct = l.cap ? Math.min(100, (l.used / l.cap) * 100) : 0;
  const near = pct >= 80;
  const pctLabel = pct > 0 && pct < 1 ? "<1%" : `${Math.round(pct)}%`;
  return (
    <li className="py-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-medium text-[#1f2937]">{l.label}</span>
        <span className="shrink-0 text-[13px] text-[#4b5563] tabular-nums">
          <span className="font-semibold text-[#1f2937]">{num(l.used, l.unit)}</span> / {l.cap === null ? "Unlimited" : num(l.cap, l.unit)}
        </span>
      </div>
      <span className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-[#eef0f4]">
        <span className={cn("block h-full rounded-full", near ? "bg-[#f08a24]" : "bg-[#2f6fed]")} style={{ width: `${Math.max(pct, l.used > 0 ? 1.5 : 0)}%` }} />
      </span>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px] text-[#4b5563]">
        <span>
          {l.cap === null ? "Unlimited" : `${pctLabel} used · ${num(Math.round((l.cap - l.used) * 100) / 100, l.unit)} left`}
        </span>
        {/* Close to the cap: a Black Friday way out. */}
        {near && raise && (
          <button type="button" onClick={raise.onClick} className="font-medium whitespace-nowrap text-[#b80068] hover:underline">
            {raise.label}
          </button>
        )}
      </div>
    </li>
  );
}

function XWallet() {
  return (
    <section aria-labelledby="x-wallet" className="rounded-[18px] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,39,0.04)] md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#eef0f4] pb-4">
        <div>
          <h2 id="x-wallet" className="text-base font-medium text-[#1f2937]">
            X (Twitter) Wallet
          </h2>
          <p className="mt-1 text-sm text-[#4b5563]">A prepaid balance, not a monthly or annual plan. It never expires and only drops as you post.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="h-10 rounded-lg bg-[#2f6fed] px-3.5 text-sm font-medium text-white hover:bg-[#245fd6]">
            Manage X Wallet
          </button>
          <button type="button" className="h-10 rounded-lg bg-[#f1f3f7] px-3.5 text-sm font-medium text-[#374151] hover:bg-[#e6e9ef]">
            View usage
          </button>
        </div>
      </div>
      <div className="grid gap-4 pt-4 sm:grid-cols-2 sm:divide-x sm:divide-[#eef0f4]">
        <div>
          <p className="text-sm text-[#4b5563]">Balance</p>
          <p className="mt-1 text-2xl font-semibold text-[#1f2937]">$1.50</p>
        </div>
        <div className="sm:pl-5">
          <p className="text-sm text-[#4b5563]">Auto-recharge</p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#f1f3f7] px-2 py-1 text-sm font-medium text-[#374151]">
            <WalletCards className="size-4" />
            Auto-recharge off
          </span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Plan & invoices                                                     */
/* ------------------------------------------------------------------ */

const PERIOD: Record<Billing, { label: string; months: number }> = {
  monthly: { label: "Billed monthly", months: 1 },
  quarterly: { label: "Billed quarterly", months: 3 },
  yearly: { label: "Billed yearly", months: 12 },
};

function PlanTab({ plan, billing, status }: { plan: PaidPlan; billing: Billing; status: string }) {
  const { setSurface } = useVariants();
  const bf = useBfUser();
  const perMonth = CURRENT_PER_MONTH[`${plan}-${billing}`];
  const charge = fmtPrice(Math.round(perMonth * PERIOD[billing].months * 100) / 100);
  return (
    <section aria-labelledby="current-plan" className="flex flex-col gap-5 rounded-[18px] bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#6b7280]">Current plan</p>
          <h2 id="current-plan" className="mt-1 text-2xl font-semibold text-[#1f2937]">
            {PLAN_NAMES[plan]}
          </h2>
          <p className="mt-1 text-sm text-[#6b7280]">{PERIOD[billing].label}</p>
        </div>
        <StatusPill status={status} />
      </div>
      <div className="flex items-end gap-1">
        <span className="text-[32px] leading-none font-semibold text-[#1f2937] tabular-nums">{fmtPrice(perMonth)}</span>
        <span className="text-sm text-[#6b7280]">/month</span>
      </div>
      <p className="text-sm text-[#4b5563]">
        {status === "cancel-scheduled"
          ? "Your plan ends on Dec 12, 2026. You won’t be charged again."
          : status === "paused"
            ? "Your plan is paused. Posts won’t publish until you resume."
            : `Next charge ${charge} on Dec 12, 2026.`}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => bf && setSurface({ kind: "upgrade" })}
          className="h-10 rounded-lg bg-[#2f6fed] px-4 text-sm font-medium text-white transition hover:bg-[#245fd6]"
        >
          Change plan
        </button>
        <button type="button" className="h-10 rounded-lg bg-[#f1f3f7] px-4 text-sm font-medium text-[#374151] transition hover:bg-[#e6e9ef]">
          {status === "paused" ? "Resume plan" : "Pause plan"}
        </button>
        <button type="button" className="h-10 px-2 text-sm font-medium text-[#6b7280] hover:text-[#1f2937] hover:underline">
          Cancel plan
        </button>
      </div>
      <div className="flex items-center gap-3 border-t border-[#eef0f4] pt-4 text-sm">
        <span className="flex size-9 items-center justify-center rounded-lg bg-[#f1f3f7] text-[#4b5563]">
          <CreditCard className="size-4" />
        </span>
        <span className="flex flex-col">
          <span className="font-medium text-[#1f2937]">Card ending in ••••</span>
          <span className="text-[#6b7280]">Managed by Paddle</span>
        </span>
        <button type="button" className="ml-auto font-medium text-[#2f6fed] hover:underline">
          Update
        </button>
      </div>
    </section>
  );
}

// Placeholder invoices for the prototype.
const INVOICES = [
  { date: "Nov 1, 2026", id: "INV-20431" },
  { date: "Oct 1, 2026", id: "INV-19876" },
  { date: "Sep 1, 2026", id: "INV-19302" },
];

function Invoices({ perMonth, billing }: { perMonth: number; billing: Billing }) {
  const charge = fmtPrice(Math.round(perMonth * PERIOD[billing].months * 100) / 100);
  return (
    <section aria-labelledby="invoices" className="rounded-[18px] bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] md:p-6">
      <h2 id="invoices" className="text-base font-medium text-[#1f2937]">
        Invoices
      </h2>
      <ul className="mt-2 divide-y divide-[#eef0f4]">
        {INVOICES.map((inv) => (
          <li key={inv.id} className="flex items-center gap-3 py-3 text-sm">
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
