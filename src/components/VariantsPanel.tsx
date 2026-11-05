"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  BILLING,
  CHOICES,
  MODALS,
  SECTIONS,
  STATUSES,
  VARIANTS,
  isPaid,
  useVariants,
  type ArrivalModal,
  type ChoiceId,
  type PaidPlan,
  type SectionId,
} from "@/lib/variants";
import {
  GATES,
  LIMITS,
  PLAN_SHORT,
  gatesFor,
  limitTarget,
  offersFor,
  type GateId,
  type LimitId,
} from "@/components/dashboard/bf/segments";

// Pages you can jump between while testing.
const PAGES = [
  { href: "/", label: "Waitlist" },
  { href: "/landing", label: "Landing" },
  { href: "/dashboard", label: "Dashboard" },
];

// Subtle floating settings button for trying page variations while testing.
export default function VariantsPanel() {
  const { values, setVariant, reset } = useVariants();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // The dashboard has help buttons bottom-right and the Black Friday strip along the top, so
  // settings sits just above the help buttons there.
  const onDashboard = pathname === "/dashboard";
  // The current page's section comes first.
  const currentSection: SectionId = onDashboard ? "dashboard" : "landing";
  const sections = [...SECTIONS].sort((a, b) => Number(b.id === currentSection) - Number(a.id === currentSection));
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on Escape or a click outside the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "fixed right-4 z-[60] flex items-end gap-2 font-sans",
        onDashboard ? "right-[25px] bottom-[164px] flex-col" : "bottom-4 flex-col",
      )}
    >
      {open && (
        <div
          id="variants-panel"
          role="dialog"
          aria-label="Page variations"
          className={cn("w-[320px]", onDashboard ? "max-h-[calc(100svh-232px)]" : "max-h-[calc(100svh-80px)]", "max-w-[calc(100vw-32px)] overflow-y-auto rounded-2xl border border-white/10 bg-[#1b1b1b]/95 p-4 text-white shadow-2xl backdrop-blur")}
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">Page variations</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="cursor-pointer rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <nav aria-label="Pages" className="mb-4 grid grid-cols-3 gap-1 rounded-full bg-white/10 p-1">
            {PAGES.map((p) => {
              const current = pathname === p.href || (p.href === "/" && pathname === "/waitlist");
              return (
                <Link
                  key={p.href}
                  href={p.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-full py-1 text-center text-xs font-medium transition",
                    current ? "bg-white text-[#1b1b1b]" : "text-white/70 hover:text-white",
                  )}
                >
                  {p.label}
                </Link>
              );
            })}
          </nav>

          {sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={`settings-${section.id}`}
              className="mt-4 border-t border-white/10 pt-4 first-of-type:mt-0 first-of-type:border-t-0 first-of-type:pt-0"
            >
              <h3 id={`settings-${section.id}`} className="mb-3 text-[11px] font-semibold tracking-[0.08em] text-white/40 uppercase">
                {section.label}
              </h3>

              {section.id === "dashboard" && <DashboardUserSettings onPreview={() => setOpen(false)} />}

              <ul className="flex flex-col gap-3">
                {VARIANTS.filter((v) => v.section === section.id).map((v) => {
                  const on = values[v.id];
                  return (
                    <li key={v.id} className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{v.label}</p>
                        <p className="text-xs leading-4 text-white/50">{v.description}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        aria-label={v.label}
                        onClick={() => setVariant(v.id, !on)}
                        className={cn(
                          "relative mt-0.5 h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors",
                          on ? "bg-brand-pink" : "bg-white/20",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform",
                            on && "translate-x-4",
                          )}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {section.id === "landing" && <ModalSettings onPreview={() => setOpen(false)} />}
            </section>
          ))}

          <button
            type="button"
            onClick={reset}
            className="mt-4 cursor-pointer text-xs text-white/50 underline-offset-2 hover:text-white hover:underline"
          >
            Reset to defaults
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Page variations"
        aria-expanded={open}
        aria-controls="variants-panel"
        className={cn(
          "flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#1b1b1b]/70 text-white/70 shadow-lg backdrop-blur transition hover:text-white hover:opacity-100",
          open ? "opacity-100" : "opacity-60",
        )}
      >
        <Settings2 className="size-[18px]" />
      </button>
    </div>
  );
}

function ModalSettings({ onPreview }: { onPreview: () => void }) {
  const { openModal, arrivalModal, setArrivalModal } = useVariants();
  return (
    <div className="mt-4">
      <p className="text-sm font-medium">First-session modals</p>
      <ul className="mt-2 flex flex-col gap-2">
        {MODALS.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-3">
            <span className="text-sm">{m.label}</span>
            <button
              type="button"
              onClick={() => {
                onPreview();
                openModal(m.id);
              }}
              className="shrink-0 cursor-pointer rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/80 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              Preview
            </button>
          </li>
        ))}
      </ul>

      <label className="mt-3 flex items-center justify-between gap-3">
        <span>
          <span className="block text-sm font-medium">Show on arrival</span>
          <span className="block text-xs leading-4 text-white/50">Once per browser session, after 1.5s.</span>
        </span>
        <select
          value={arrivalModal}
          onChange={(e) => setArrivalModal(e.target.value as ArrivalModal)}
          className="max-w-[120px] shrink-0 cursor-pointer rounded-lg border border-white/15 bg-[#2a2a2a] px-2 py-1 text-xs text-white outline-none focus:border-white/40"
        >
          <option value="off">Off</option>
          {MODALS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

// Pick which user you're viewing the dashboard as (plan, then billing and status), see the
// Black Friday offers that segment gets, then try each surface. Options apply to that user only.
const FAMILIES = [
  { value: "trial", label: "Trial" },
  { value: "standard", label: "Standard" },
  { value: "advanced", label: "Advanced" },
  { value: "agency", label: "Agency" },
] as const;
type Family = (typeof FAMILIES)[number]["value"];

const TRIALS = [
  { value: "trial-standard", label: "Standard" },
  { value: "trial-advanced", label: "Advanced" },
  { value: "trial-agency", label: "Agency" },
  { value: "trial-expired", label: "Expired" },
] as const;

function DashboardUserSettings({ onPreview }: { onPreview: () => void }) {
  const { user, setUser, choices, setChoice, setTrialModalOpen, setTrialIntroOpen, setSurface, setPaywallOpen, dashView, setDashView, replaySession } =
    useVariants();
  const paid = isPaid(user.plan);
  const family: Family = paid ? (user.plan as Family) : "trial";
  const status = STATUSES.find((st) => st.id === user.status)!;
  const churned = paid && user.status === "churned";
  const offers = paid ? offersFor(user.plan as PaidPlan, user.billing) : [];
  const hasDeal = paid && !churned && offers.length > 0;
  const gates = paid ? gatesFor(user.plan as PaidPlan) : [];
  const [gate, setGate] = useState<GateId | "">("");
  const [limit, setLimit] = useState<LimitId>("accounts");
  const gateValue = gate && gates.includes(gate) ? gate : gates[0];

  const choice = (id: ChoiceId) => {
    const c = CHOICES.find((x) => x.id === id)!;
    return (
      <Segmented
        label={c.label}
        options={c.options}
        value={choices[c.id] as string}
        onChange={(value) => setChoice(c.id, value as never)}
        stretch
      />
    );
  };
  const open = (fn: () => void) => () => {
    onPreview();
    setPaywallOpen(false);
    fn();
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Who */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Viewing as</p>
        <Segmented
          label="Plan"
          options={FAMILIES}
          value={family}
          onChange={(f) => setUser({ ...user, plan: f === "trial" ? "trial-standard" : f })}
          stretch
        />
        {family === "trial" ? (
          <Segmented label="Trial" options={TRIALS} value={user.plan as (typeof TRIALS)[number]["value"]} onChange={(plan) => setUser({ ...user, plan })} stretch />
        ) : (
          <>
            <Segmented
              label="Billing period"
              options={BILLING.map((b) => ({ value: b.id, label: b.label }))}
              value={user.billing}
              onChange={(billing) => setUser({ ...user, billing })}
              stretch
            />
            <div role="radiogroup" aria-label="Subscription status" className="grid grid-cols-2 gap-1 rounded-2xl bg-white/10 p-0.5">
              {STATUSES.map((st) => {
                const selected = user.status === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setUser({ ...user, status: st.id })}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition",
                      selected ? "bg-brand-pink text-white" : "text-white/60 hover:text-white",
                    )}
                  >
                    {st.short}
                    {"later" in st && <span className="rounded bg-white/15 px-1 text-[9px] tracking-wide uppercase">Later</span>}
                  </button>
                );
              })}
            </div>
          </>
        )}
        <p className="text-[11px] text-white/35">API users: coming later.</p>
      </div>

      {/* What this segment gets */}
      {paid && (
        <div className="flex flex-col gap-2 rounded-xl bg-white/5 p-3">
          <p className="text-[11px] font-semibold tracking-[0.06em] text-white/40 uppercase">Black Friday offers</p>
          {churned ? (
            <p className="text-xs leading-4 text-white/70">Churned users only see the paywall, with win-back copy on the coupon.</p>
          ) : offers.length === 0 ? (
            <p className="text-xs leading-4 text-white/70">None: already on the top plan at the best price. Black Friday surfaces stay hidden.</p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {offers.map((o) => (
                <li key={o.id} className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-white/80">
                  {PLAN_SHORT[o.plan]} {o.period} <span className="font-semibold text-[#fcb5dd]">-{o.discount}</span>
                </li>
              ))}
            </ul>
          )}
          {"later" in status && (
            <p className="text-xs leading-4 text-amber-200/80">{status.label}: own flow comes later; showing the active-plan flow for now.</p>
          )}
        </div>
      )}

      {/* Surfaces */}
      <div className="flex flex-col gap-3 rounded-xl bg-white/5 p-3">
        <p className="text-[11px] font-semibold tracking-[0.06em] text-white/40 uppercase">Surfaces</p>

        {!paid &&
          CHOICES.filter((c) => "onlyFor" in c && c.onlyFor.includes(user.plan) || c.id === "upgradeButton").map((c) =>
            user.plan === "trial-expired" && c.id === "upgradeButton" ? null : (
              <div key={c.id} className="flex flex-col gap-2">
                <Row
                  label={c.label}
                  description={c.description}
                  action={c.id === "trialModal" ? { label: "Preview", onClick: open(() => setTrialIntroOpen(true)) } : undefined}
                />
                {choice(c.id)}
              </div>
            ),
          )}
        {!paid && user.plan !== "trial-expired" && (
          <Row
            label="Upgrade modal"
            description="Every plan at Black Friday prices. Opens from the announcement, Upgrade and the banner."
            action={{ label: "Preview", onClick: open(() => setTrialModalOpen(true)) }}
          />
        )}
        {user.plan === "trial-expired" && <p className="text-xs text-white/60">Expired trials only see the paywall.</p>}

        {churned && (
          <Row label="Paywall" description="What churned users see instead of the dashboard." />
        )}

        {paid && !churned && (
          <>
            {hasDeal && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Arrival"
                  description="First visit opens the upgrade modal. Later visits get a 30s snackbar, bottom left."
                  action={{ label: "Replay", onClick: open(replaySession) }}
                />
                {choice("session")}
              </div>
            )}
            {hasDeal && (
              <div className="flex flex-col gap-2">
                <Row label="Persistent banner" description="Strip across the top of every page." />
                {choice("topBanner")}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Row label="Upgrade button" description="Next to Compose Post. Opens the upgrade modal." />
              {choice("upgradeButton")}
            </div>
            {hasDeal && (
              <div className="flex flex-col gap-2">
                <Row label="Dashboard banner" description="Below Content Creation & Automation Tools." />
                {choice("homeBanner")}
              </div>
            )}
            {hasDeal && (
              <Row
                label="Upgrade modal"
                description="Nudges to this segment’s offers."
                action={{ label: "Preview", onClick: open(() => setSurface({ kind: "upgrade" })) }}
              />
            )}
            {hasDeal && (
              <Row
                label="Snackbar"
                description="Returning sessions, 30s."
                action={{ label: "Preview", onClick: open(() => setSurface({ kind: "snackbar" })) }}
              />
            )}
            {hasDeal && gates.length > 0 && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Feature gate"
                  description="Also on locked items: Inbox, Approvals, Workspace."
                  action={{ label: "Preview", onClick: open(() => setSurface({ kind: "gate", gate: gateValue })) }}
                />
                <Select value={gateValue} onChange={(v) => setGate(v as GateId)} options={gates.map((g) => ({ value: g, label: GATES[g].label }))} />
              </div>
            )}
            {hasDeal && limitTarget(user.plan as PaidPlan) && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Usage limit hit"
                  action={{ label: "Preview", onClick: open(() => setSurface({ kind: "limit", limit })) }}
                />
                <Select
                  value={limit}
                  onChange={(v) => setLimit(v as LimitId)}
                  options={(Object.keys(LIMITS) as LimitId[]).map((l) => ({ value: l, label: LIMITS[l].label }))}
                />
              </div>
            )}
            <Row
              label="Billing & plan page"
              description="Also from the avatar, bottom of the sidebar."
              action={
                dashView === "billing"
                  ? { label: "Home", onClick: open(() => setDashView("home")) }
                  : { label: "Open", onClick: open(() => setDashView("billing")) }
              }
            />
            <Row label="Paywall" description="From “View all plans and features”." action={{ label: "Open", onClick: open(() => setPaywallOpen(true)) }} />
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, description, action }: { label: string; description?: string; action?: { label: string; onClick: () => void } }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description && <p className="text-xs leading-4 text-white/50">{description}</p>}
      </div>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="shrink-0 cursor-pointer rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/80 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full cursor-pointer rounded-lg border border-white/15 bg-[#2a2a2a] px-2 py-1.5 text-xs text-white outline-none focus:border-white/40"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  stretch,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  stretch?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex rounded-full bg-white/10 p-0.5", stretch && "w-full")}>
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            className={cn(
              "cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition",
              stretch && "flex-1",
              selected ? "bg-brand-pink text-white" : "text-white/60 hover:text-white",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
