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
  ROLES,
  STATUSES,
  canHaveMembers,
  isMember,
  VARIANTS,
  isPaid,
  useVariants,
  type ArrivalModal,
  type ChoiceId,
  type PaidPlan,
  type SectionId,
} from "@/lib/variants";
import {
  FEATURE_ADDONS,
  GATES,
  trialPlan,
  LIMITS,
  FEATURE_ADDON_IDS,
  LTD_DISCOUNT,
  LTD_QTY,
  LTD_QTY_IDS,
  PLAN_SHORT,
  keepOffer,
  pastDueOffer,
  gatesFor,
  limitTarget,
  apiOffersFor,
  CLASSIC_PLANS,
  classicOffers,
  classicSegment,
  type ClassicId,
  offersFor,
  type FeatureAddOnId,
  type GateId,
  type LimitId,
} from "@/components/dashboard/bf/segments";

import { COMPETITOR_LIST } from "@/components/competitor/data";
import { setTheme, THEMES, useTheme } from "@/lib/theme";
import {
  COMPETITOR_MODALS,
  setCompetitorModal,
  useCompetitorModal,
} from "@/components/competitor/modalVariant";

// Pages you can jump between while testing.
const PAGES = [
  { href: "/", label: "Waitlist" },
  { href: "/landing", label: "Landing" },
  { href: "/dashboard", label: "Dashboard" },
];

// The "ContentStudio vs …" PPC pages, as their own segmented control under the pages.
const COMPETITOR_PAGES = COMPETITOR_LIST.map((c) => ({
  href: `/${c.slug}`,
  label: c.name,
}));

// The settings button shows on every page except the email designs (/emails), which stand apart
// from the campaign pages.
export default function VariantsPanel() {
  const pathname = usePathname();
  if (pathname.startsWith("/emails")) return null;
  return <Panel />;
}

// Subtle floating settings button for trying page variations while testing.
function Panel() {
  const { values, setVariant, reset } = useVariants();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // The dashboard has help buttons bottom-right and the Black Friday strip along the top, so
  // settings sits just above the help buttons there.
  const onDashboard = pathname === "/dashboard";
  // The current page's section comes first.
  const currentSection: SectionId = onDashboard ? "dashboard" : "landing";
  const sections = [...SECTIONS].sort(
    (a, b) => Number(b.id === currentSection) - Number(a.id === currentSection),
  );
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
        onDashboard
          ? "right-[25px] bottom-[164px] flex-col"
          : "bottom-4 flex-col",
      )}
    >
      {open && (
        <div
          id="variants-panel"
          role="dialog"
          aria-label="Page variations"
          className={cn(
            "w-[320px]",
            onDashboard
              ? "max-h-[calc(100svh-232px)]"
              : "max-h-[calc(100svh-80px)]",
            "max-w-[calc(100vw-32px)] overflow-y-auto rounded-2xl border border-white/10 bg-[#1b1b1b]/95 p-4 text-white shadow-2xl backdrop-blur",
          )}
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

          <nav
            aria-label="Pages"
            className="mb-4 grid grid-cols-3 gap-1 rounded-full bg-white/10 p-1"
          >
            {PAGES.map((p) => {
              const current =
                pathname === p.href ||
                (p.href === "/" && pathname === "/waitlist");
              return (
                <Link
                  key={p.href}
                  href={p.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-full py-1 text-center text-xs font-medium transition",
                    current
                      ? "bg-white text-[#1b1b1b]"
                      : "text-white/70 hover:text-white",
                  )}
                >
                  {p.label}
                </Link>
              );
            })}
          </nav>

          <ThemeSettings />

          <p
            id="competitor-pages-label"
            className="mb-2 text-[11px] font-semibold tracking-[0.08em] text-white/40 uppercase"
          >
            Competitor pages
          </p>
          <nav
            aria-labelledby="competitor-pages-label"
            className="mb-4 grid grid-cols-3 gap-1 rounded-full bg-white/10 p-1"
          >
            {COMPETITOR_PAGES.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                aria-current={pathname === p.href ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-full py-1 text-center text-xs font-medium transition",
                  pathname === p.href
                    ? "bg-white text-[#1b1b1b]"
                    : "text-white/70 hover:text-white",
                )}
              >
                {p.label}
              </Link>
            ))}
          </nav>

          {COMPETITOR_PAGES.some((p) => p.href === pathname) && (
            <CompetitorModalSettings onPreview={() => setOpen(false)} />
          )}

          {sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={`settings-${section.id}`}
              className="mt-4 border-t border-white/10 pt-4 first-of-type:mt-0 first-of-type:border-t-0 first-of-type:pt-0"
            >
              <h3
                id={`settings-${section.id}`}
                className="mb-3 text-[11px] font-semibold tracking-[0.08em] text-white/40 uppercase"
              >
                {section.label}
              </h3>

              {section.id === "dashboard" && (
                <DashboardUserSettings onPreview={() => setOpen(false)} />
              )}

              <ul className="flex flex-col gap-3">
                {VARIANTS.filter((v) => v.section === section.id).map((v) => {
                  const on = values[v.id];
                  return (
                    <li
                      key={v.id}
                      className="flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{v.label}</p>
                        <p className="text-xs leading-4 text-white/50">
                          {v.description}
                        </p>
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

              {section.id === "landing" && (
                <ModalSettings onPreview={() => setOpen(false)} />
              )}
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

/** The campaign's look: Black Friday as built, or one of the Cyber Monday re-colourings. */
function ThemeSettings() {
  const theme = useTheme();
  return (
    <div className="mb-4 flex flex-col gap-2 rounded-xl bg-white/5 p-3">
      <p className="text-sm font-medium text-white">Campaign theme</p>
      <ul
        role="radiogroup"
        aria-label="Campaign theme"
        className="grid grid-cols-2 gap-1"
      >
        {THEMES.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              onClick={() => setTheme(t.id)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition",
                theme === t.id
                  ? "bg-white/15 text-white ring-1 ring-white/30"
                  : "text-white/70 hover:bg-white/10 hover:text-white",
              )}
            >
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-full ring-1 ring-white/25"
                style={{
                  background: `linear-gradient(135deg, ${t.swatch[0]} 50%, ${t.swatch[1]} 50%)`,
                }}
              />
              {t.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The competitor pages' comparison modal: which design opens, and a way to see it now. */
function CompetitorModalSettings({ onPreview }: { onPreview: () => void }) {
  const { openModal } = useVariants();
  const variant = useCompetitorModal();
  return (
    <div className="mb-4 flex flex-col gap-2 rounded-xl bg-white/5 p-3">
      <p className="text-sm font-medium">Comparison modal</p>
      <p className="text-xs leading-4 text-white/50">
        Opens on arrival in place of the deal modal. Pick a design to see it.
      </p>
      <ul
        role="radiogroup"
        aria-label="Comparison modal design"
        className="flex flex-col gap-1"
      >
        {COMPETITOR_MODALS.map((m, i) => (
          <li key={m.id}>
            <button
              type="button"
              role="radio"
              aria-checked={variant === m.id}
              onClick={() => {
                setCompetitorModal(m.id);
                onPreview();
                openModal("lowestPrice");
              }}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition",
                variant === m.id
                  ? "bg-brand-pink text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white",
              )}
            >
              <span className="tabular-nums opacity-60">{i + 1}</span>
              {m.label}
            </button>
          </li>
        ))}
      </ul>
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
          <span className="block text-xs leading-4 text-white/50">
            Once per browser session, after 1.5s.
          </span>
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
  { value: "api", label: "API" },
  { value: "classic", label: "Classic" },
  { value: "lifetime", label: "Lifetime" },
] as const;
type Family = (typeof FAMILIES)[number]["value"];

const TRIALS = [
  { value: "trial-standard", label: "Standard" },
  { value: "trial-advanced", label: "Advanced" },
  { value: "trial-agency", label: "Agency" },
  { value: "trial-expired", label: "Expired" },
  { value: "trial-deleted", label: "Deleted" },
  { value: "trial-api", label: "API" },
] as const;

function DashboardUserSettings({ onPreview }: { onPreview: () => void }) {
  const {
    user,
    setUser,
    choices,
    setChoice,
    setTrialModalOpen,
    setTrialIntroOpen,
    setSurface,
    setPaywallOpen,
    dashView,
    setDashView,
    replaySession,
  } = useVariants();
  const paid = isPaid(user.plan);
  // The API plan's locked states have no dashboard, so none of its previews apply.
  const apiLocked =
    user.plan === "api" &&
    (user.status === "paused" || user.status === "churned");
  const apiPastDue = user.plan === "api" && user.status === "past-due";
  const api = (user.plan === "api" || user.plan === "trial-api") && !apiLocked;
  const classic = user.plan.startsWith("classic-");
  const lifetime = user.plan === "lifetime";
  const family: Family = classic
    ? "classic"
    : lifetime
      ? "lifetime"
      : paid || user.plan === "api"
        ? (user.plan as Family)
        : "trial";
  const classicOffersList = classic
    ? classicOffers(user.plan as ClassicId, user.billing)
    : [];
  // API trials see every period; paid API members only the longer ones.
  const apiOffers =
    user.plan === "trial-api"
      ? apiOffersFor("monthly")
      : api
        ? apiOffersFor(user.billing)
        : [];
  // Trials with no dashboard: the paywall (expired) or the account-closed page (deleted).
  const lockedTrial =
    user.plan === "trial-expired" || user.plan === "trial-deleted";
  const member = isMember(user);
  const churned = paid && user.status === "churned";
  const paused = paid && user.status === "paused";
  const pastDue = paid && user.status === "past-due";
  const pastDueDeal = pastDue
    ? pastDueOffer(user.plan as PaidPlan, user.billing)
    : undefined;
  const offers = paid ? offersFor(user.plan as PaidPlan, user.billing) : [];
  // Cancel scheduled: their own plan at the Black Friday price (Agency yearly has no other offer).
  const keepDeal =
    paid && user.status === "cancel-scheduled"
      ? keepOffer(user.plan as PaidPlan, user.billing)
      : undefined;
  const hasDeal =
    paid &&
    !churned &&
    !paused &&
    !pastDue &&
    (offers.length > 0 || Boolean(keepDeal));
  // Trials are gated like the plan they're trying.
  const trialBase = trialPlan(user.plan);
  const gates = paid
    ? gatesFor(user.plan as PaidPlan)
    : trialBase
      ? gatesFor(trialBase)
      : [];
  const [gate, setGate] = useState<GateId | "">("");
  const [limit, setLimit] = useState<LimitId>("accounts");
  const gateValue = gate && gates.includes(gate) ? gate : gates[0];
  const addOns =
    (paid && !churned && !paused && !pastDue) || trialBase
      ? FEATURE_ADDON_IDS
      : [];
  const [addOn, setAddOn] = useState<FeatureAddOnId | "">("");
  const addOnValue = addOn && addOns.includes(addOn) ? addOn : addOns[0];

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
          columns={4}
          value={family}
          onChange={(f) =>
            setUser({
              ...user,
              plan:
                f === "trial"
                  ? "trial-standard"
                  : f === "classic"
                    ? "classic-starter"
                    : f,
              ...(f === "classic"
                ? { billing: "monthly" as const, status: "active" as const }
                : {}),
              // Lifetime Deal: the owner, active (the only state they have for now).
              ...(f === "lifetime"
                ? { status: "active" as const, role: "billing" as const }
                : {}),
            })
          }
          stretch
        />
        {family === "classic" ? (
          // Paddle Classic: legacy plans (the sheet's "Paddle Classic Migration" tab)
          <div className="flex flex-col gap-2 rounded-2xl border border-white/10 p-2">
            <p className="px-1 text-[11px] font-semibold tracking-[0.06em] text-white/45 uppercase">
              Paddle Classic
            </p>
            <div
              role="radiogroup"
              aria-label="Classic plan"
              className="grid grid-cols-3 gap-1 rounded-2xl bg-white/10 p-0.5"
            >
              {(Object.keys(CLASSIC_PLANS) as ClassicId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={user.plan === id}
                  onClick={() =>
                    // Growth was annual only; B&A Small is monthly only.
                    setUser({
                      ...user,
                      plan: id,
                      billing: !CLASSIC_PLANS[id].price.monthly
                        ? "yearly"
                        : !CLASSIC_PLANS[id].price.yearly
                          ? "monthly"
                          : user.billing,
                    })
                  }
                  className={cn(
                    "cursor-pointer rounded-full px-2 py-1 text-xs font-medium transition",
                    user.plan === id
                      ? "bg-brand-pink text-white"
                      : "text-white/60 hover:text-white",
                  )}
                >
                  {CLASSIC_PLANS[id].name}
                </button>
              ))}
            </div>
            <Segmented
              label="Billing period"
              options={(["monthly", "yearly"] as const)
                .filter((b) => CLASSIC_PLANS[user.plan as ClassicId].price[b])
                .map((b) => ({
                  value: b,
                  label: b === "monthly" ? "Monthly" : "Annual",
                }))}
              value={user.billing === "quarterly" ? "monthly" : user.billing}
              onChange={(billing) => setUser({ ...user, billing })}
              stretch
            />
            <p className="px-1 text-[11px] leading-4 text-white/50">
              Upgraded like{" "}
              {
                PLAN_SHORT[
                  classicSegment(user.plan as ClassicId, user.billing).plan
                ]
              }{" "}
              {classicSegment(user.plan as ClassicId, user.billing).billing};
              the modal compares against{" "}
              {CLASSIC_PLANS[user.plan as ClassicId].name}.
            </p>
          </div>
        ) : family === "lifetime" ? (
          // Lifetime Deal: no billing period or billing-access split, and only the active state.
          <>
            <div
              role="radiogroup"
              aria-label="Subscription status"
              className="grid grid-cols-3 gap-1 rounded-2xl bg-white/10 p-0.5"
            >
              {STATUSES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  role="radio"
                  aria-checked={st.id === "active"}
                  disabled={st.id !== "active"}
                  className={cn(
                    "flex items-center justify-center rounded-full px-2 py-1 text-xs font-medium",
                    st.id === "active"
                      ? "bg-brand-pink text-white"
                      : "cursor-not-allowed text-white/25",
                  )}
                >
                  {st.short}
                </button>
              ))}
            </div>
            <p className="px-1 text-[11px] leading-4 text-white/50">
              Lifetime Deal members are active only for now, and always have
              billing access.
            </p>
          </>
        ) : family === "trial" ? (
          <Segmented
            label="Trial"
            options={TRIALS}
            value={user.plan as (typeof TRIALS)[number]["value"]}
            onChange={(plan) => setUser({ ...user, plan })}
            columns={4}
            stretch
          />
        ) : (
          <>
            <Segmented
              label="Billing period"
              options={BILLING.map((b) => ({ value: b.id, label: b.label }))}
              value={user.billing}
              onChange={(billing) => setUser({ ...user, billing })}
              stretch
            />
            {canHaveMembers(user.plan) ? (
              <Segmented
                label="Billing access"
                options={ROLES.map((r) => ({ value: r.id, label: r.label }))}
                value={user.role ?? "billing"}
                onChange={(role) => setUser({ ...user, role })}
                stretch
              />
            ) : (
              <p className="px-1 text-[11px] leading-4 text-white/50">
                {api ? "The API plan has one seat" : "Standard has one seat"}:
                the owner, with billing access. Members start on Advanced.
              </p>
            )}
            <div
              role="radiogroup"
              aria-label="Subscription status"
              className="grid grid-cols-3 gap-1 rounded-2xl bg-white/10 p-0.5"
            >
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
                      selected
                        ? "bg-brand-pink text-white"
                        : "text-white/60 hover:text-white",
                    )}
                  >
                    {st.short}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Paddle Classic: the matched segment's offers */}
      {classic && (
        <div className="flex flex-col gap-2 rounded-xl bg-white/5 p-3">
          <p className="text-[11px] font-semibold tracking-[0.06em] text-white/40 uppercase">
            Black Friday offers
          </p>
          {classicOffersList.length === 0 ? (
            <p className="text-xs leading-4 text-white/70">
              None: Business &amp; Agency gets Black Friday on monthly only. No
              announcement, banners or Upgrade button.
            </p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {classicOffersList.map((o) => (
                <li
                  key={o.id}
                  className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-white/80"
                >
                  {PLAN_SHORT[o.plan]} {o.period}{" "}
                  <span className="font-semibold text-[#fcb5dd]">
                    -{o.discount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* API: longer billing only */}
      {api && (
        <div className="flex flex-col gap-2 rounded-xl bg-white/5 p-3">
          <p className="text-[11px] font-semibold tracking-[0.06em] text-white/40 uppercase">
            Black Friday offers
          </p>
          {apiOffers.length === 0 ? (
            <p className="text-xs leading-4 text-white/70">
              None: yearly already has the best API price. Black Friday stays
              hidden.
            </p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {apiOffers.map((o) => (
                <li
                  key={o.period}
                  className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-white/80"
                >
                  API {o.period}{" "}
                  <span className="font-semibold text-[#fcb5dd]">
                    -{o.discount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* What this segment gets */}
      {paid && (
        <div className="flex flex-col gap-2 rounded-xl bg-white/5 p-3">
          <p className="text-[11px] font-semibold tracking-[0.06em] text-white/40 uppercase">
            Black Friday offers
          </p>
          {churned ? (
            <p className="text-xs leading-4 text-white/70">
              Churned users only see the paywall, with win-back copy on the
              coupon.
            </p>
          ) : pastDue ? (
            <p className="text-xs leading-4 text-white/70">
              {pastDueDeal
                ? `${pastDueDeal.restart ? "Restart their plan" : `Upgrade to ${PLAN_SHORT[pastDueDeal.offer.plan]} ${pastDueDeal.offer.period}`} at ${pastDueDeal.offer.discount} off, through checkout with a new card.`
                : "None: already on the best price. The banner just asks them to update their card."}
            </p>
          ) : paused ? (
            <p className="text-xs leading-4 text-white/70">
              Paused users come back through the paywall, with every plan at its
              Black Friday price and a resume coupon on top.
            </p>
          ) : offers.length === 0 && keepDeal ? (
            <p className="text-xs leading-4 text-white/70">
              Reactivate their plan at {keepDeal.discount} off their first year,
              before it ends.
            </p>
          ) : offers.length === 0 ? (
            <p className="text-xs leading-4 text-white/70">
              None: already on the top plan at the best price. Black Friday
              surfaces stay hidden.
            </p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {offers.map((o) => (
                <li
                  key={o.id}
                  className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-white/80"
                >
                  {PLAN_SHORT[o.plan]} {o.period}{" "}
                  <span className="font-semibold text-[#fcb5dd]">
                    -{o.discount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Lifetime Deal: add-ons, not plans */}
      {lifetime && (
        <div className="flex flex-col gap-2 rounded-xl bg-white/5 p-3">
          <p className="text-[11px] font-semibold tracking-[0.06em] text-white/40 uppercase">
            Black Friday offers
          </p>
          <p className="text-xs leading-4 text-white/70">
            Recurring add-ons, {LTD_DISCOUNT}% off the first year on yearly
            billing, 30% on monthly. API requests: 30/40/50% yearly and
            10/20/30% monthly, for 1K–3K, 4K–6K and 7K+ requests. No X credits.
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {[
              ...LTD_QTY_IDS.map((id) => LTD_QTY[id].label),
              "API requests (10–50% by volume)",
              "White-label",
              "SSO",
              "Social listening",
            ].map((l) => (
              <li
                key={l}
                className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-white/80"
              >
                {l}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Surfaces */}
      <div className="flex flex-col gap-3 rounded-xl bg-white/5 p-3">
        <p className="text-[11px] font-semibold tracking-[0.06em] text-white/40 uppercase">
          Surfaces
        </p>

        {lifetime && (
          <>
            <div className="flex flex-col gap-2">
              <Row
                label="Arrival"
                description="First session shows the announcement; every session after gets the snackbar."
                action={{ label: "Replay", onClick: open(replaySession) }}
              />
              {choice("session")}
            </div>
            <Row
              label="Announcement"
              description="Add-ons at a discount for their first year. Its button opens the add-ons modal."
              action={{
                label: "Preview",
                onClick: open(() => setSurface({ kind: "intro" })),
              }}
            />
            <Row
              label="Snackbar"
              description="Every session after the first, bottom right, 30s."
              action={{
                label: "Preview",
                onClick: open(() => setSurface({ kind: "snackbar" })),
              }}
            />
            <div className="flex flex-col gap-2">
              <Row
                label="Persistent banner"
                description="Thin strip across the top of every page."
              />
              {choice("topBanner")}
            </div>
            <div className="flex flex-col gap-2">
              <Row
                label="Dashboard banner"
                description="Below Content Creation & Automation Tools."
              />
              {choice("homeBanner")}
            </div>
            <div className="flex flex-col gap-2">
              <Row
                label="Add-ons modal"
                description="Counters for accounts, workspaces and team members; White-label, SSO and Social listening; monthly or yearly. Also from the Add-ons button, the banners, Listening (sidebar) and White Label / SSO (Billing)."
                action={{
                  label: "Preview",
                  onClick: open(() => setSurface({ kind: "upgrade" })),
                }}
              />
              {choice("lifetimeModal")}
            </div>
            <Row
              label="Billing & Plan"
              description="Lifetime Deal plan tab, the deal card and Manage Add-Ons."
              action={
                dashView === "billing"
                  ? { label: "Home", onClick: open(() => setDashView("home")) }
                  : {
                      label: "Open",
                      onClick: open(() => setDashView("billing")),
                    }
              }
            />
          </>
        )}

        {!paid &&
          !api &&
          !classic &&
          !lifetime &&
          CHOICES.filter(
            (c) => "onlyFor" in c && c.onlyFor.includes(user.plan),
          ).map((c) => (
            <div key={c.id} className="flex flex-col gap-2">
              <Row
                label={c.label}
                description={c.description}
                action={
                  c.id === "session"
                    ? { label: "Replay", onClick: open(replaySession) }
                    : undefined
                }
              />
              {choice(c.id)}
            </div>
          ))}
        {!paid && !api && !classic && !lifetime && !lockedTrial && (
          <Row
            label="Announcement"
            description="First session. Its button opens the paywall; the banner comes in once it’s closed."
            action={{
              label: "Preview",
              onClick: open(() => setTrialIntroOpen(true)),
            }}
          />
        )}
        {!paid && !api && !classic && !lifetime && !lockedTrial && (
          <Row
            label="Snackbar"
            description="Every session after the first, bottom right, 30s."
            action={{
              label: "Preview",
              onClick: open(() => setSurface({ kind: "snackbar" })),
            }}
          />
        )}
        {!paid && !api && !classic && !lifetime && !lockedTrial && (
          <Row
            label="Upgrade modal"
            description="Every plan at Black Friday prices. Opens from the announcement, Upgrade and the banner."
            action={{
              label: "Preview",
              onClick: open(() => setTrialModalOpen(true)),
            }}
          />
        )}
        {trialBase && trialBase !== "agency" && gates.length > 0 && (
          <div className="flex flex-col gap-2">
            <Row
              label="Feature gate"
              description="Locked items (Inbox, Approvals, Workspace…): their trial plan next to the one that unlocks it."
              action={{
                label: "Preview",
                onClick: open(() =>
                  setSurface({ kind: "gate", gate: gateValue }),
                ),
              }}
            />
            <Select
              value={gateValue}
              onChange={(v) => setGate(v as GateId)}
              options={gates.map((g) => ({ value: g, label: GATES[g].label }))}
            />
          </div>
        )}
        {trialBase && (
          <div className="flex flex-col gap-2">
            <Row
              label="Feature add-on"
              description="The plan it runs on plus the add-on, in one checkout. Also on Listening (sidebar) and White Label / SSO (Billing)."
              action={{
                label: "Preview",
                onClick: open(() =>
                  setSurface({ kind: "addon", addon: addOnValue }),
                ),
              }}
            />
            <Select
              value={addOnValue}
              onChange={(v) => setAddOn(v as FeatureAddOnId)}
              options={addOns.map((a) => ({
                value: a,
                label: FEATURE_ADDONS[a].name,
              }))}
            />
          </div>
        )}
        {trialBase && trialBase !== "agency" && (
          <div className="flex flex-col gap-2">
            <Row
              label="Usage limit hit"
              description="Trials can’t buy add-on packs, so a hit limit offers the next plan up. Also from limits near their cap on the Billing page."
              action={{
                label: "Preview",
                onClick: open(() => setSurface({ kind: "limit", limit })),
              }}
            />
            <Select
              value={limit}
              onChange={(v) => setLimit(v as LimitId)}
              options={(Object.keys(LIMITS) as LimitId[])
                .filter((l) => l !== "requests")
                .map((l) => ({ value: l, label: LIMITS[l].label }))}
            />
          </div>
        )}
        {classic && classicOffersList.length > 0 && (
          <>
            <div className="flex flex-col gap-2">
              <Row
                label="Arrival"
                description="First session shows the announcement; every session after gets the snackbar."
                action={{ label: "Replay", onClick: open(replaySession) }}
              />
              {choice("session")}
            </div>
            <Row
              label="Announcement"
              description="Their matched segment's offer, spoken to their Classic plan."
              action={{
                label: "Preview",
                onClick: open(() => setSurface({ kind: "intro" })),
              }}
            />
            <Row
              label="Snackbar"
              description="Every session after the first, bottom right, 30s."
              action={{
                label: "Preview",
                onClick: open(() => setSurface({ kind: "snackbar" })),
              }}
            />
            <Row
              label="Upgrade modal"
              description="Compare, against their Classic plan. Also from the banner and Upgrade."
              action={{
                label: "Preview",
                onClick: open(() => setSurface({ kind: "upgrade" })),
              }}
            />
          </>
        )}
        {api && (
          <Row
            label="Usage limit hit"
            description="API requests first, in red; also Increase Limit in the header."
            action={{
              label: "Preview",
              onClick: open(() =>
                setSurface({ kind: "limit", limit: "requests" }),
              ),
            }}
          />
        )}
        {api &&
          (apiOffers.length === 0 ? (
            <p className="text-xs text-white/60">
              Yearly API members see the plan’s own banner, no Black Friday.
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <Row
                  label="Arrival"
                  description="First session shows the API announcement; every session after gets the snackbar."
                  action={{ label: "Replay", onClick: open(replaySession) }}
                />
                {choice("session")}
              </div>
              <Row
                label="Announcement"
                description="Its button opens the API upgrade modal."
                action={{
                  label: "Preview",
                  onClick: open(() => setSurface({ kind: "intro" })),
                }}
              />
              <Row
                label="Snackbar"
                description="Every session after the first, bottom right, 30s."
                action={{
                  label: "Preview",
                  onClick: open(() => setSurface({ kind: "snackbar" })),
                }}
              />
              <Row
                label="Billing & plan page"
                description="Also from the avatar, bottom of the sidebar."
                action={
                  dashView === "billing"
                    ? {
                        label: "Home",
                        onClick: open(() => setDashView("home")),
                      }
                    : {
                        label: "Open",
                        onClick: open(() => setDashView("billing")),
                      }
                }
              />
              <Row
                label="Upgrade modal"
                description="Longer billing only. Also from the banner and Upgrade in the header."
                action={{
                  label: "Preview",
                  onClick: open(() => setSurface({ kind: "upgrade" })),
                }}
              />
            </>
          ))}
        {apiLocked && (
          <Row
            label="API locked screen"
            description="Paused: the paused page, with the API’s plans behind View plans and a resume at the usual price. Churned: the paywall, like a cancelled app plan, with the API’s plans."
          />
        )}
        {apiPastDue && (
          <Row
            label="API past due"
            description="The API dashboard with one banner: restart yearly at 50% off through checkout, or update the card. Yearly gets the plain “update card”. First session opens with the same as an announcement."
          />
        )}
        {user.plan === "trial-deleted" && (
          <Row
            label="Account deleted screen"
            description="They closed their account during their trial. The same paywall a cancelled plan gets, led by a “come back” coupon."
          />
        )}
        {user.plan === "trial-expired" && (
          <p className="text-xs text-white/60">
            Expired trials only see the paywall.
          </p>
        )}

        {churned && (
          <Row
            label="Paywall"
            description="What churned users see instead of the dashboard."
          />
        )}

        {paused && (
          <div className="flex flex-col gap-2">
            <Row
              label="Paused screen"
              description="Instead of the dashboard. Resume page: View plans opens the paywall, Resume picks their plan back up as it was. Paywall: straight to plans, like churned."
            />
            {choice("pausedScreen")}
          </div>
        )}

        {pastDue && pastDueDeal && (
          <div className="flex flex-col gap-2">
            <Row
              label="Arrival"
              description="First session opens with the announcement: payment failed, and their Black Friday way back. Closing it leaves the banner. Later sessions get the banner only."
              action={{ label: "Replay", onClick: open(replaySession) }}
            />
            {choice("session")}
          </div>
        )}

        {pastDue && (
          <Row
            label="Past due screen"
            description="Manage Workspaces with a workspace locked. One banner on top replaces the payment-failed card and toast: restart for less (or upgrade) through checkout, or update the card. Members get “Ask your admin”, no prices."
          />
        )}

        {member && (
          <Row
            label="No billing access"
            description="Only the banners and the first-session announcement, in words: ask your admin. No upgrade, request modal, snackbar, paywall or Billing page; locked items open nothing. Paused or cancelled: the locked page, with no plans."
            action={
              churned || paused || pastDue
                ? undefined
                : { label: "Replay", onClick: open(replaySession) }
            }
          />
        )}
        {paid && !member && !churned && !paused && !pastDue && (
          <>
            {hasDeal && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Arrival"
                  description="First session shows the Black Friday announcement. Every session after gets a 30s snackbar, bottom right."
                  action={{ label: "Replay", onClick: open(replaySession) }}
                />
                {choice("session")}
              </div>
            )}
            {hasDeal && (
              <Row
                label="Announcement"
                description="Black Friday, written for this segment. Its button opens the paywall."
                action={{
                  label: "Preview",
                  onClick: open(() => setSurface({ kind: "intro" })),
                }}
              />
            )}
            {hasDeal && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Persistent banner"
                  description="Strip across the top of every page."
                />
                {choice("topBanner")}
              </div>
            )}
            {hasDeal && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Dashboard banner"
                  description="Below Content Creation & Automation Tools."
                />
                {choice("homeBanner")}
              </div>
            )}
            {hasDeal && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Upgrade modal"
                  description={
                    user.plan === "standard"
                      ? user.billing === "monthly"
                        ? "Advanced and Agency, billed quarterly or yearly. Three designs."
                        : "Advanced and Agency, yearly only. Three designs."
                      : user.plan === "advanced"
                        ? user.billing === "monthly"
                          ? "Agency Unlimited, billed quarterly or yearly (yearly ≈ today’s Advanced price)."
                          : "Agency Unlimited, yearly."
                        : "Nudges to this segment’s offers."
                  }
                  action={{
                    label: "Preview",
                    onClick: open(() => setSurface({ kind: "upgrade" })),
                  }}
                />
                {user.plan === "standard" && choice("standardUpgrade")}
              </div>
            )}
            {hasDeal && (
              <Row
                label="Snackbar"
                description="Every session after the first, bottom right, 30s."
                action={{
                  label: "Preview",
                  onClick: open(() => setSurface({ kind: "snackbar" })),
                }}
              />
            )}
            {hasDeal && gates.length > 0 && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Feature gate"
                  description="Also on locked items: Inbox, Approvals, Workspace."
                  action={{
                    label: "Preview",
                    onClick: open(() =>
                      setSurface({ kind: "gate", gate: gateValue }),
                    ),
                  }}
                />
                <Select
                  value={gateValue}
                  onChange={(v) => setGate(v as GateId)}
                  options={gates.map((g) => ({
                    value: g,
                    label: GATES[g].label,
                  }))}
                />
              </div>
            )}
            {addOns.length > 0 && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Feature add-on"
                  description="Just the add-on if their plan takes it, else plan + add-on. Also on Listening (sidebar) and White Label / SSO (Billing)."
                  action={{
                    label: "Preview",
                    onClick: open(() =>
                      setSurface({ kind: "addon", addon: addOnValue }),
                    ),
                  }}
                />
                <Select
                  value={addOnValue}
                  onChange={(v) => setAddOn(v as FeatureAddOnId)}
                  options={addOns.map((a) => ({
                    value: a,
                    label: FEATURE_ADDONS[a].name,
                  }))}
                />
              </div>
            )}
            {hasDeal && limitTarget(user.plan as PaidPlan) && (
              <div className="flex flex-col gap-2">
                <Row
                  label="Usage limit hit"
                  action={{
                    label: "Preview",
                    onClick: open(() => setSurface({ kind: "limit", limit })),
                  }}
                />
                <Select
                  value={limit}
                  onChange={(v) => setLimit(v as LimitId)}
                  options={(Object.keys(LIMITS) as LimitId[])
                    .filter((l) => l !== "requests")
                    .map((l) => ({
                      value: l,
                      label: LIMITS[l].label,
                    }))}
                />
              </div>
            )}
            <Row
              label="Billing & plan page"
              description="Also from the avatar, bottom of the sidebar."
              action={
                dashView === "billing"
                  ? { label: "Home", onClick: open(() => setDashView("home")) }
                  : {
                      label: "Open",
                      onClick: open(() => setDashView("billing")),
                    }
              }
            />
            <Row
              label="Paywall"
              description="From “View all plans and features”."
              action={{
                label: "Open",
                onClick: open(() => setPaywallOpen(true)),
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  description,
  action,
}: {
  label: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description && (
          <p className="text-xs leading-4 text-white/50">{description}</p>
        )}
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

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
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
  columns,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  stretch?: boolean;
  /** Wrap onto rows of this many, for lists too long for one line. */
  columns?: 4;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        columns
          ? "grid grid-cols-4 gap-1 rounded-2xl bg-white/10 p-0.5"
          : "flex rounded-full bg-white/10 p-0.5",
        stretch && "w-full",
      )}
    >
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
              selected
                ? "bg-brand-pink text-white"
                : "text-white/60 hover:text-white",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
