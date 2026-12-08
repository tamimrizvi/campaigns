"use client";
import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AtSign,
  ChartColumn,
  Check,
  CircleCheck,
  Gauge,
  Headphones,
  Inbox,
  Layers,
  Link2,
  Palette,
  Rss,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { Billing, PaidPlan } from "@/lib/variants";
import {
  FEATURE_ADDONS,
  GATES,
  LIMITS,
  PLAN_SPECS,
  SUPER_ADMIN,
  memberTarget,
  type FeatureAddOnId,
  type GateId,
  type LimitId,
  type PlanSpec,
} from "./segments";
import { Frame } from "./StandardUpgrade";

// Members without billing access (collaborators and the like) never see prices, plan names or
// which plan they're on. Anything that would upsell an admin opens this instead: what they'd be
// able to do, the Black Friday discount as the reason to ask now, and a request to their Super
// Admin . A hit limit sends the request on its own and says so in a snackbar.

export type Ask =
  | { kind: "upgrade" }
  | { kind: "gate"; gate: GateId }
  | { kind: "addon"; addon: FeatureAddOnId };

const GATE_ICONS: Record<GateId, LucideIcon> = {
  inbox: Inbox,
  approvals: CircleCheck,
  competitor: ChartColumn,
  workspaces: Layers,
  users: Users,
  easyConnect: Link2,
};
const ADDON_ICONS: Record<FeatureAddOnId, LucideIcon> = {
  listening: Rss,
  whiteLabel: Palette,
  sso: ShieldCheck,
};

type Gain = { icon: LucideIcon; text: string };

/** What the next plan lets them do, in plain words (never the plan's name). */
function gainsBetween(from: PlanSpec, to: PlanSpec): Gain[] {
  const out: Gain[] = [];
  const flag = (k: keyof PlanSpec, icon: LucideIcon, text: string) =>
    !from[k] && to[k] && out.push({ icon, text });
  flag("inbox", Inbox, "One inbox for every comment and DM");
  flag("approvals", CircleCheck, "Approvals before anything goes live");
  flag("easyConnect", Link2, "Clients connect their own accounts");
  if (from.accounts !== to.accounts)
    out.push({
      icon: AtSign,
      text: `${to.accounts} social accounts, up from ${from.accounts}`,
    });
  if (from.workspaces !== to.workspaces)
    out.push({
      icon: Layers,
      text:
        to.workspaces === "Unlimited"
          ? "Unlimited workspaces, one per client"
          : `${to.workspaces} workspaces`,
    });
  if (from.users !== to.users)
    out.push({
      icon: Users,
      text:
        to.users === "Unlimited"
          ? "Unlimited teammates"
          : `Room for ${to.users} teammates`,
    });
  flag("competitor", ChartColumn, "Competitor analytics");
  if (from.support !== to.support)
    out.push({ icon: Headphones, text: "Priority support and live training" });
  return out;
}

/** The modal's words for each kind of ask. */
function contentFor(user: { plan: PaidPlan; billing: Billing }, ask: Ask) {
  if (ask.kind === "gate") {
    const g = GATES[ask.gate];
    const to = g.needs(user.plan) ?? user.plan;
    const name = g.title.startsWith("More") ? g.title.toLowerCase() : g.title;
    return {
      icon: GATE_ICONS[ask.gate],
      title: `Unlock ${name}`,
      body: g.description,
      gains: gainsBetween(PLAN_SPECS[user.plan], PLAN_SPECS[to]).slice(0, 3),
      // Feature requests aren't part of the campaign (they stay after Black Friday): no discount.
      discount: undefined as string | undefined,
      cta: "Request access",
      what: name,
    };
  }
  if (ask.kind === "addon") {
    const a = FEATURE_ADDONS[ask.addon];
    return {
      icon: ADDON_ICONS[ask.addon],
      title: `Get ${a.name} for your team`,
      body: a.description,
      gains: a.bullets.map((text) => ({ icon: Check, text })),
      discount: undefined as string | undefined,
      cta: "Request access",
      what: a.name,
    };
  }
  const t = memberTarget(user);
  const same = !t || t.plan === user.plan;
  return {
    icon: Sparkles,
    title: same
      ? "Help your team save this year"
      : t.plan === "agency"
        ? "Go unlimited with your team"
        : "Do more with your team",
    body: same
      ? "Your admin can lock in the Cyber Monday price for your workspace. Nothing changes for you."
      : "Your admin can unlock all of this for the whole workspace, in one click.",
    gains: same
      ? [
          { icon: Check, text: "Same workspaces, clients and team" },
          { icon: Check, text: "The Cyber Monday price for the first year" },
        ]
      : gainsBetween(PLAN_SPECS[user.plan], PLAN_SPECS[t.plan]).slice(0, 4),
    discount: t?.discount,
    cta: "Ask your admin",
    what: "more for the team",
  };
}

function AdminAvatar({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/assets/modals/admin-avatar.jpg"
      alt={SUPER_ADMIN.name}
      className={cn("shrink-0 rounded-full object-cover", className)}
    />
  );
}

/**
 * Figma 59705:24350, without the button: members without billing access can't act, so there is
 * no CTA anywhere for them. The modal shows the pitch and who manages the plan, and tells them
 * in words to ask that admin.
 */
export function AskAdminModal({
  user,
  ask,
  onClose,
}: {
  user: { plan: PaidPlan; billing: Billing };
  ask: Ask;
  onClose: () => void;
}) {
  const c = contentFor(user, ask);

  return (
    <Frame
      labelId="ask-title"
      onClose={onClose}
      width="max-w-[500px] md:rounded-[32px] md:border md:border-[#e6e8ee]"
    >
      <div className="flex flex-col gap-5 px-5 pt-6 pb-5 md:px-7 md:pt-7 md:pb-6">
        <header className="flex flex-col gap-1 pr-8">
          <h2
            id="ask-title"
            className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] text-black"
          >
            {c.title}
          </h2>
          <p className="text-[14px] leading-5 tracking-[-0.01em] text-[#5b6473]">
            {c.body}
          </p>
        </header>

        {/* What they'd be able to do */}
        {c.gains.length > 0 && (
          <ul className="flex flex-col gap-1.5 rounded-[18px] border border-[#ececf0] bg-[#fafafa] p-2">
            {c.gains.map((g) => (
              <li
                key={g.text}
                className="flex items-center gap-3 rounded-[12px] bg-white px-3 py-2 shadow-[0_1px_1px_rgba(16,24,40,0.04)]"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] border border-[#dcdcdc] bg-[#f2f2f2] text-[#347452]">
                  <g.icon className="size-3.5" strokeWidth={2.25} />
                </span>
                <span className="text-[14px] font-medium text-black">
                  {g.text}
                </span>
              </li>
            ))}
          </ul>
        )}

        {/* Who it goes to */}
        <div className="flex items-center gap-2.5 rounded-[18px] border border-[#dcdcdc] bg-[#f2f2f2] p-3.5">
          <AdminAvatar className="size-9" />
          <span className="flex flex-col">
            <span className="text-[14px] font-semibold text-black">
              {SUPER_ADMIN.name}
            </span>
            <span className="text-[12px] text-[#707070]">
              Super Admin · manages your workspace’s plan
            </span>
          </span>
        </div>

        {/* No button: they can't change the plan, so the words say who can. */}
        <p className="rounded-[14px] bg-[#f6f8fb] px-4 py-3 text-center text-[14px] leading-5 font-medium text-[#1f2937]">
          Ask {SUPER_ADMIN.first} to{" "}
          {ask.kind === "upgrade"
            ? "upgrade your workspace"
            : `unlock ${c.what}`}
          {c.discount ? " before Cyber Monday ends" : ""}.{" "}
          <span className="font-normal text-[#5b6473]">
            Only admins with billing access can change the plan.
          </span>
        </p>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Limit hit: a snackbar says who to ask                               */
/* ------------------------------------------------------------------ */

export function LimitRequestSnackbar({
  limit,
  onClose,
}: {
  limit?: LimitId;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const what = limit ? LIMITS[limit].label.toLowerCase() : "plan";
  // Nothing is sent: it says who to ask, then closes itself after a few seconds.
  useEffect(() => {
    const t = setTimeout(onClose, 9000);
    return () => clearTimeout(t);
    // Once, when the limit is hit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      role="status"
      initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className="font-scope-dm fixed right-4 bottom-4 left-4 z-[70] flex flex-col gap-3 rounded-[20px] border border-[#ececf0] bg-white p-4 shadow-[0_18px_48px_rgba(16,24,40,0.18)] sm:left-auto sm:w-[380px]"
    >
      <div className="flex items-start gap-3">
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#fef3f2] text-[#d92d20]">
          <Gauge className="size-5" strokeWidth={1.75} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5 pr-6">
          <span className="text-[15px] font-semibold text-black">
            You’ve hit your {what} limit
          </span>
          <span className="text-[13px] leading-[18px] text-[#5b6473]">
            Ask {SUPER_ADMIN.first}, your admin, to raise it. Only admins with
            billing access can add more.
          </span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="absolute top-3 right-3 flex size-7 cursor-pointer items-center justify-center rounded-full text-[#848484] transition hover:bg-[#f3f4f6] hover:text-black"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#f6faf7] px-3 py-2">
        <span className="flex items-center gap-2">
          <AdminAvatar className="size-6" />
          <span className="text-[13px] font-medium text-black">
            {SUPER_ADMIN.name}
          </span>
        </span>
        <span className="text-[12px] text-[#5b6473]">Manages your plan</span>
      </div>
      {/* Time left before it closes itself */}
      <span
        aria-hidden
        className="h-0.5 overflow-hidden rounded-full bg-[#f0f1f4]"
      >
        <motion.span
          className="block h-full rounded-full bg-[#347452]/50"
          initial={{ width: "100%" }}
          animate={{ width: reduce ? "100%" : "0%" }}
          transition={{ duration: 9, ease: "linear" }}
        />
      </span>
    </motion.div>
  );
}

/** Who manages billing, for places a member would otherwise see it (the billing page). No button. */
export function AdminManagedNotice() {
  return (
    <section className="flex flex-col items-start gap-4 rounded-[18px] bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] md:flex-row md:items-center md:justify-between md:p-6">
      <span className="flex items-center gap-3">
        <AdminAvatar className="size-11" />
        <span className="flex flex-col gap-0.5">
          <span className="text-[16px] font-medium text-[#1f2937]">
            Billing is managed by {SUPER_ADMIN.name}
          </span>
          <span className="text-[14px] text-[#6b7280]">
            Need more room or a locked feature? Ask {SUPER_ADMIN.first} to
            upgrade: it’s Cyber Monday, so it’s a good time.
          </span>
        </span>
      </span>
    </section>
  );
}
