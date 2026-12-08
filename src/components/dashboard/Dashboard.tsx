"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import {
  ArrowUp,
  Bell,
  BookOpen,
  Bot,
  CalendarDays,
  ChartLine,
  ChartPie,
  ChevronDown,
  ChevronRight,
  Code,
  Compass,
  Crown,
  Ellipsis,
  EllipsisVertical,
  ExternalLink,
  Lock,
  HelpCircle,
  House,
  Image as ImageIcon,
  Images,
  Inbox,
  LayoutList,
  MessageCircle,
  Mic,
  Newspaper,
  Paperclip,
  PenLine,
  PlayCircle,
  Rss,
  Send,
  Sparkles,
  SquarePen,
  Stamp,
  TriangleAlert,
  Users,
  Video,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import Paywall, { PaywallSheet } from "@/components/dashboard/Paywall";
import Paused, { MemberLocked } from "@/components/dashboard/Paused";
import ApiLocked from "@/components/dashboard/api/ApiStates";
import PastDue from "@/components/dashboard/PastDue";
import TrialNudge from "@/components/dashboard/TrialNudge";
import BillingPage from "@/components/dashboard/bf/BillingPage";
import {
  BfHomeBanner,
  BfSurfaces,
  BfTopBanner,
  useBfUser,
} from "@/components/dashboard/bf/BlackFriday";
import {
  GATES,
  trialPlan,
  canBuyAddOns,
  isTopPlan,
  paywallCopy,
  type FeatureAddOnId,
  type GateId,
} from "@/components/dashboard/bf/segments";
import ApiDashboard, {
  ApiPastDue,
} from "@/components/dashboard/api/ApiDashboard";
import { LifetimeSurfaces } from "@/components/dashboard/ltd/Lifetime";
import {
  isApi,
  ACTIVE_TRIALS,
  isClassic,
  isLifetime,
  isMember,
  isPaid,
  useVariants,
} from "@/lib/variants";

const A = "/assets/dashboard";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const NAV: {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  gate?: GateId;
  addon?: FeatureAddOnId;
}[] = [
  { label: "Home", icon: House, active: true },
  { label: "AI Studio", icon: Sparkles },
  { label: "Publisher", icon: CalendarDays },
  { label: "Inbox", icon: Inbox, gate: "inbox" },
  { label: "Analytics", icon: ChartPie },
  { label: "Listening", icon: Rss, addon: "listening" },
  { label: "Library", icon: Images },
  { label: "API", icon: Code },
  { label: "Discover", icon: Compass },
  { label: "More", icon: Ellipsis },
];

const TABS: { label: string; icon: LucideIcon }[] = [
  { label: "AI Chat", icon: MessageCircle },
  { label: "Featured", icon: LayoutList },
  { label: "Image", icon: ImageIcon },
  { label: "Video", icon: Video },
  { label: "Content", icon: Newspaper },
];

const QUICK_ACTIONS: {
  label: string;
  icon: LucideIcon;
  color: string;
  gate?: GateId;
}[] = [
  { label: "Post", icon: Send, color: "text-[#2f6fed]" },
  { label: "Write", icon: PenLine, color: "text-[#f08a24]" },
  { label: "Media", icon: ImageIcon, color: "text-[#e2457a]" },
  { label: "Reporting", icon: ChartLine, color: "text-[#22a06b]" },
  {
    label: "Workspace",
    icon: Users,
    color: "text-[#7b5cf0]",
    gate: "workspaces",
  },
];

const CREATIONS: { src: string; caption?: string }[] = [
  { src: `${A}/creation-1.jpg` },
  { src: `${A}/creation-2.jpg` },
  { src: `${A}/creation-3.jpg` },
  { src: `${A}/creation-4.jpg` },
  {
    src: `${A}/creation-5.jpg`,
    caption:
      "Big project, bigger responsibility. Before you sign off on the final draft",
  },
  {
    src: `${A}/creation-6.jpg`,
    caption: "Found Davinci curled up on this week’s audit reports again",
  },
];

type Tool = { name: string; logo: React.ReactNode; video?: boolean };

const TOOLS: Tool[] = [
  {
    name: "CLI & Skills",
    logo: <Code className="size-7 text-[#1a8cff]" strokeWidth={2.5} />,
  },
  {
    name: "API",
    logo: <Code className="size-7 text-[#8b3dff]" strokeWidth={2.5} />,
  },
  {
    name: "Zapier",
    logo: <Zap className="size-7 fill-[#ff4f00] text-[#ff4f00]" />,
  },
  { name: "Make", logo: <Workflow className="size-7 text-[#6d00cc]" /> },
  {
    name: "Pabbly",
    logo: (
      <img src={`${A}/pabbly.jpg`} alt="" className="size-12 rounded-full" />
    ),
  },
  {
    name: "n8n",
    logo: <img src={`${A}/n8n.jpg`} alt="" className="size-12 rounded-full" />,
    video: true,
  },
];

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

/** Opens the Black Friday gate modal when this user's plan doesn't include the feature. */
function useGate() {
  const bf = useBfUser();
  const { user, setSurface } = useVariants();
  // Trials are gated like the plan they're trying.
  const plan = bf?.plan ?? trialPlan(user.plan);
  return (gate?: GateId) => {
    // Members without billing access: locked items open nothing.
    if (isMember(user) || !gate || !plan || !GATES[gate].needs(plan))
      return null;
    return () => setSurface({ kind: "gate", gate });
  };
}

/** Opens the add-on offer (on its own, or with the plan it needs) for a paid member who doesn't have it. */
function useAddOnGate() {
  const { user, setSurface } = useVariants();
  return (addon?: FeatureAddOnId) => {
    // Lifetime Deal members buy them too (in their own add-ons modal).
    // Trials too: the plan it runs on plus the add-on, in one checkout.
    if (
      !addon ||
      isMember(user) ||
      !(canBuyAddOns(user) || isLifetime(user) || trialPlan(user.plan))
    )
      return null;
    return () => setSurface({ kind: "addon", addon });
  };
}

function Sidebar() {
  const gateFor = useGate();
  const addOnFor = useAddOnGate();
  const { user, dashView, setDashView } = useVariants();
  // Members without billing access have no Billing & Plan page.
  const member = isMember(user);
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[86px] flex-col items-center overflow-y-auto border-r border-[#e9ecf1] bg-white py-3 md:flex">
      <a href="#" className="flex flex-col items-center gap-0.5">
        <img src={`${A}/workspace-logo.png`} alt="" className="size-8" />
        <span className="max-w-[76px] truncate text-[11px] leading-4 text-[#3a3f47]">
          Quality Team
        </span>
      </a>

      <nav
        aria-label="Main"
        className="mt-[clamp(8px,2vh,20px)] flex flex-col items-center gap-[clamp(4px,1.4vh,18px)]"
      >
        {NAV.map(({ label, icon: Icon, active, gate, addon }) => {
          const current = active && dashView === "home";
          const locked = gateFor(gate) ?? addOnFor(addon);
          return (
            <a
              key={label}
              href="#"
              aria-current={current ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                if (locked) locked();
                else if (active) setDashView("home");
              }}
              className="group flex w-[76px] flex-col items-center gap-1.5 text-[12px] leading-4 text-[#3a3f47]"
            >
              <span
                className={cn(
                  "relative flex size-9 items-center justify-center rounded-xl transition",
                  current
                    ? "bg-[#2f6fed] text-white shadow-[0_4px_10px_rgba(47,111,237,0.35)]"
                    : "text-[#6b7280] group-hover:bg-[#f1f4f9]",
                )}
              >
                <Icon className="size-[18px]" strokeWidth={1.75} />
                {locked && <LockDot />}
              </span>
              {label}
            </a>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-[clamp(6px,1.4vh,16px)] pt-3">
        <span className="h-px w-12 bg-[#e5e7eb]" />
        <IconButton icon={Workflow} label="Automations" />
        <IconButton icon={BookOpen} label="Guides" />
        <span className="h-px w-12 bg-[#e5e7eb]" />
        <IconButton
          icon={Stamp}
          label="Approvals"
          onClick={gateFor("approvals")}
        />
        <div className="relative">
          <IconButton icon={Bell} label="Notifications" />
          <span className="absolute -top-2 -right-2 rounded-full bg-[#e5394b] px-1 text-[9px] leading-[14px] font-bold text-white">
            99+
          </span>
        </div>
        <button
          type="button"
          onClick={member ? undefined : () => setDashView("billing")}
          aria-label={member ? "Account" : "Account: Billing & plan"}
          title={member ? undefined : "Billing & plan"}
          className={cn(
            "flex size-9 items-center justify-center rounded-full bg-[#1a73e8] text-sm font-semibold text-white transition",
            dashView === "billing" && "ring-2 ring-[#1a73e8]/40 ring-offset-2",
          )}
        >
          T
        </button>
      </div>
    </aside>
  );
}

function IconButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick?: (() => void) | null;
}) {
  return (
    <button
      type="button"
      aria-label={onClick ? `${label} (upgrade to unlock)` : label}
      onClick={onClick ?? undefined}
      className="relative rounded-lg p-1.5 text-[#6b7280] transition hover:bg-[#f1f4f9] hover:text-[#1f2937]"
    >
      <Icon className="size-[18px]" strokeWidth={1.75} />
      {onClick && <LockDot />}
    </button>
  );
}

/** Small lock on features the user's plan doesn't include. */
function LockDot() {
  return (
    <span
      aria-hidden
      className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[#b80068] text-white ring-2 ring-white"
    >
      <Lock className="size-2.5" strokeWidth={2.5} />
    </span>
  );
}

// Upgrade touchpoint next to Compose Post.
function UpgradeButton() {
  const bf = useBfUser();
  const { user, setSurface, setTrialModalOpen, setPaywallOpen } = useVariants();
  // Agency Unlimited yearly has nothing to upgrade to; Classic plans without a deal
  // aren't nudged at all; members without billing access can't upgrade, so they get no button.
  if (isTopPlan(user) || (isClassic(user) && !bf) || isMember(user))
    return null;
  // Paid users get their Black Friday upgrade modal; trials their trial nudge; anyone else the plans.
  const onClick = () => {
    // Lifetime Deal: the same button, opening their add-ons.
    if (bf || isLifetime(user)) setSurface({ kind: "upgrade" });
    else if (ACTIVE_TRIALS.includes(user.plan)) setTrialModalOpen(true);
    else setPaywallOpen(true);
  };
  // Figma 59708:25166: tinted magenta, a crown and the "50% off" chip inline.
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 items-center gap-2 rounded-xl border border-[#f3c4de] bg-[#fdeef6] pr-2 pl-4 text-sm font-semibold text-[#b80068] transition hover:border-[#eba6cc] hover:bg-[#fbe2ef]"
    >
      <Crown className="size-[18px]" />
      {isLifetime(user) ? "Add-ons" : "Upgrade"}
      <span className="rounded-[8px] bg-gradient-to-r from-[#950054] to-[#ee0086] px-1.5 py-0.5 text-[11px] leading-[16.5px] font-semibold whitespace-nowrap text-white italic">
        50% off
      </span>
    </button>
  );
}

function ComposeButton() {
  return (
    <div className="flex h-12 items-stretch rounded-xl bg-[#2b2f36] text-white shadow-[0_6px_16px_rgba(17,24,39,0.18)]">
      <button
        type="button"
        className="flex items-center gap-2.5 rounded-l-xl px-4 text-sm font-semibold transition hover:bg-white/5"
      >
        <SquarePen className="size-[18px]" />
        <span className="sr-only sm:not-sr-only">Compose Post</span>
      </button>
      <span className="my-2.5 w-px bg-white/20" />
      <button
        type="button"
        aria-label="More compose options"
        className="rounded-r-xl px-3 transition hover:bg-white/5"
      >
        <ChevronDown className="size-4" />
      </button>
    </div>
  );
}

function PromptBox() {
  return (
    <div className="relative mx-auto w-full max-w-[1072px]">
      {/* Soft pink/blue halo behind the field */}
      <div
        aria-hidden
        className="absolute -inset-1 rounded-[22px] bg-[linear-gradient(90deg,rgba(255,170,200,0.45),rgba(170,200,255,0.45),rgba(255,190,170,0.45))] blur-md"
      />
      <form
        onSubmit={(e) => e.preventDefault()}
        className="relative flex h-[68px] items-center gap-3 rounded-[18px] bg-white px-3.5 shadow-[0_2px_10px_rgba(17,24,39,0.04)]"
      >
        <button
          type="button"
          aria-label="Attach file"
          className="flex size-8 items-center justify-center rounded-lg bg-[#f1f3f7] text-[#4b5563]"
        >
          <Paperclip className="size-4" />
        </button>
        <label htmlFor="ai-prompt" className="sr-only">
          Describe what you want to create
        </label>
        <input
          id="ai-prompt"
          placeholder="Describe what do you want to create.."
          className="min-w-0 flex-1 bg-transparent text-[15px] text-[#1f2937] outline-none placeholder:text-[#8b929c]"
        />
        <button
          type="button"
          aria-label="Voice input"
          className="p-1 text-[#4b5563]"
        >
          <Mic className="size-5" />
        </button>
        <button
          type="submit"
          aria-label="Send"
          className="flex size-11 items-center justify-center rounded-full bg-[#8fb4fb] text-white transition hover:bg-[#6d9cf8]"
        >
          <ArrowUp className="size-5" />
        </button>
      </form>
    </div>
  );
}

function RecentCreations() {
  return (
    <section
      aria-labelledby="recent-ai"
      className="rounded-[22px] border border-[#eceef2] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,39,0.03)] md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="recent-ai"
          className="flex items-center gap-2 font-sans text-lg font-semibold text-[#1f2937] md:text-xl"
        >
          <Sparkles className="size-5 text-[#f0506e]" />
          Recent AI Creations
        </h2>
        <div className="flex gap-3">
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-xl bg-[#2f6fed] px-3.5 text-sm font-semibold text-white transition hover:bg-[#245fd6]"
          >
            <Sparkles className="size-4" />
            Bulk generate Posts
          </button>
          <button
            type="button"
            className="h-10 rounded-xl bg-[#eef0f4] px-5 text-sm font-medium text-[#4b5563] transition hover:bg-[#e3e6ec]"
          >
            View All
          </button>
        </div>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 xl:gap-4">
        {CREATIONS.map((c) => (
          <li
            key={c.src}
            className="flex flex-col rounded-2xl border border-[#eceef2] bg-white p-2 shadow-[0_1px_3px_rgba(17,24,39,0.05)]"
          >
            {/* Uncaptioned images fill the whole card, so they line up with the captioned ones. */}
            <div
              className={cn(
                "relative overflow-hidden rounded-lg bg-[#f4f5f7]",
                c.caption
                  ? "aspect-[1.27]"
                  : "min-h-0 flex-1 aspect-square xl:aspect-auto",
              )}
            >
              {c.caption ? (
                <>
                  <img
                    src={c.src}
                    alt=""
                    className="mx-auto h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 flex size-6 items-center justify-center rounded-md bg-black/55 text-white">
                    <ImageIcon className="size-3.5" />
                  </span>
                </>
              ) : (
                <img
                  src={c.src}
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                />
              )}
            </div>
            {c.caption && (
              <div className="mt-2 flex items-start gap-1 px-1">
                <p className="line-clamp-2 flex-1 text-sm leading-[22px] text-[#1f2937]">
                  {c.caption}
                </p>
                <button
                  type="button"
                  aria-label="More options"
                  className="mt-0.5 text-[#1f2937]"
                >
                  <EllipsisVertical className="size-4" />
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function AutomationTools() {
  return (
    <section
      aria-labelledby="automation-tools"
      className="relative rounded-[22px] border border-[#eceef2] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,39,0.03)] md:p-6"
    >
      <h2
        id="automation-tools"
        className="flex items-center gap-2 font-sans text-lg font-semibold text-[#1f2937] md:text-xl"
      >
        Content Creation &amp; Automation Tools
        <HelpCircle className="size-4 text-[#6b7280]" />
      </h2>
      <div className="relative mt-5">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 xl:gap-5">
          {TOOLS.map((t) => (
            <li key={t.name}>
              <a
                href="#"
                className="relative flex h-[166px] flex-col items-center justify-center gap-5 rounded-2xl border border-[#eceef2] bg-white transition hover:border-[#d7dbe2] hover:shadow-[0_4px_14px_rgba(17,24,39,0.06)]"
              >
                {t.video && (
                  <PlayCircle className="absolute top-3 left-3 size-4 text-[#9aa1ab]" />
                )}
                <ExternalLink className="absolute top-3 right-3 size-4 text-[#9aa1ab]" />
                <span className="flex size-[60px] items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(17,24,39,0.08)]">
                  {t.logo}
                </span>
                <span className="text-[15px] font-medium text-[#1f2937]">
                  {t.name}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label="Next tools"
          className="absolute top-1/2 -right-3 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#eceef2] bg-white text-[#1f2937] shadow xl:flex"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </section>
  );
}

function TokenExpiredToast({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div
      role="alert"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-[630px] rounded-2xl border border-[#f6d7b8] bg-[#fff6ee] p-5 shadow-[0_12px_32px_rgba(17,24,39,0.12)] md:bottom-4 md:left-[86px]"
    >
      <p className="flex items-center gap-2 text-base font-semibold text-[#1f2937]">
        <TriangleAlert className="size-5 text-[#f08a24]" />
        <span>
          <span className="text-[#f08a24]">Access Token Expired</span> –
          Reconnect Required
        </span>
      </p>
      <p className="mt-3 text-sm leading-6 text-[#374151]">
        The access tokens for the following accounts have expired.
        <br />
        Please reconnect them to avoid <strong>post failures</strong>,{" "}
        <strong>inbox disruptions</strong>, and{" "}
        <strong>inaccurate analytics</strong>.
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-1.5">
          <img
            src={`${A}/avatars.jpg`}
            alt="Expired accounts"
            className="h-[38px] w-auto"
          />
          <span className="text-sm text-[#4b5563]">+43</span>
        </span>
        <span className="flex items-center gap-5">
          <button
            type="button"
            onClick={onDismiss}
            className="text-sm font-medium text-[#1f2937] hover:underline"
          >
            Remind Me Later
          </button>
          <button
            type="button"
            className="h-10 rounded-lg bg-[#f7941d] px-3.5 text-sm font-semibold text-white transition hover:bg-[#e8850e]"
          >
            Reconnect Now
          </button>
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Dashboard() {
  const [tab, setTab] = useState(TABS[0].label);
  const [toast, setToast] = useState(true);
  const { user, paywallOpen, setPaywallOpen, dashView, surface } =
    useVariants();
  const gateFor = useGate();

  // Trial-expired and churned users only see the paywall (churned with win-back copy). Others
  // open it as a sheet over the dashboard ("View all plans and features").
  if (user.plan === "trial-expired") return <Paywall />;
  // Closed their account during their trial: the same page as a cancelled plan, in its own words.
  if (user.plan === "trial-deleted")
    return <Paywall copy={paywallCopy(user)} />;
  // The Social Media API plan has its own dashboard (and its own Black Friday touchpoints).
  // ...whose locked states share the paused page, with the API's own plans behind "View plans".
  if (user.plan === "api" && user.status === "paused")
    return <ApiLocked kind="paused" />;
  if (user.plan === "api" && user.status === "churned")
    return <ApiLocked kind="churned" />;
  // Past due: the same screen as a past-due app plan, with the API's own offer.
  if (user.plan === "api" && user.status === "past-due") return <ApiPastDue />;
  if (isApi(user)) return <ApiDashboard />;
  // Members without billing access never get the paywall: the locked page, in words only.
  if (isMember(user) && (user.status === "churned" || user.status === "paused"))
    return <MemberLocked status={user.status} />;
  if (isPaid(user.plan) && user.status === "churned")
    return <Paywall copy={paywallCopy(user)} />;
  // Paused: locked until they come back (the screen or the paywall, per the settings panel).
  if (isPaid(user.plan) && user.status === "paused") return <Paused />;
  // Past due: Manage Workspaces with a workspace locked, and the Black Friday way back on top.
  if (isPaid(user.plan) && user.status === "past-due") return <PastDue />;

  return (
    <div className="min-h-svh bg-[#f7f8fb] font-sans text-[#1f2937]">
      <Sidebar />

      <main
        className="relative min-h-svh md:ml-[86px]"
        style={{
          // Dotted canvas with a soft blue wash at the top, as in the product.
          backgroundImage:
            "radial-gradient(rgba(148,163,184,0.35) 1px, transparent 1px), radial-gradient(ellipse 80% 45% at 50% 0%, rgba(222,232,252,0.9), rgba(247,248,251,0))",
          backgroundSize: "24px 24px, 100% 100%",
        }}
      >
        <BfTopBanner />
        {dashView === "billing" && !isMember(user) ? (
          <BillingPage />
        ) : (
          <div className="mx-auto flex max-w-[1680px] flex-col px-4 pt-5 pb-48 md:px-8 lg:px-[130px] lg:pt-6">
            {/* Top bar */}
            <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              <p className="flex items-center gap-2.5 font-sans text-lg font-semibold text-[#1f2937] md:text-xl">
                <span aria-hidden className="text-2xl">
                  👋
                </span>
                Welcome back, Tamim!
              </p>
              <div className="ml-auto flex items-center gap-3">
                <UpgradeButton />
                <ComposeButton />
              </div>
            </header>

            {/* AI Studio hero */}
            <div className="mt-10 flex flex-col items-center gap-8 md:mt-8">
              <h1 className="text-center font-sans text-[26px] leading-tight font-semibold tracking-[-0.01em] text-[#2b2f36] md:text-[34px]">
                Plan, create &amp; schedule smarter with{" "}
                <span className="bg-[linear-gradient(90deg,#f0506e,#f7941d)] bg-clip-text text-transparent">
                  AI Studio
                </span>
              </h1>

              <div
                role="tablist"
                aria-label="AI Studio mode"
                className="flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-white/70 p-1.5 shadow-[0_1px_3px_rgba(17,24,39,0.05)]"
              >
                {TABS.map(({ label, icon: Icon }) => {
                  const active = tab === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(label)}
                      className={cn(
                        "flex h-9 shrink-0 items-center gap-2 rounded-xl px-4 text-[15px] transition",
                        active
                          ? "bg-[#2b2f36] text-white"
                          : "text-[#374151] hover:bg-[#f1f3f7]",
                      )}
                    >
                      <Icon className="size-4" />
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 w-full">
                <PromptBox />
              </div>

              <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
                {QUICK_ACTIONS.map(({ label, icon: Icon, color, gate }) => {
                  const locked = gateFor(gate);
                  return (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={locked ?? undefined}
                        className="flex h-10 items-center gap-2 rounded-xl border border-[#e6e8ee] bg-white px-4 text-[15px] text-[#1f2937] transition hover:border-[#d2d6de]"
                      >
                        <Icon className={cn("size-4", color)} />
                        {label}
                        {locked ? (
                          <Lock
                            className="size-3.5 text-[#b80068]"
                            aria-label="Upgrade to unlock"
                          />
                        ) : (
                          <ChevronDown className="size-4 text-[#4b5563]" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-9 flex flex-col gap-6">
              <RecentCreations />
              <AutomationTools />
              <BfHomeBanner />
            </div>
          </div>
        )}
      </main>

      {/* Floating assistant + help */}
      <div className="fixed right-5 bottom-5 z-30 flex flex-col gap-3">
        <button
          type="button"
          aria-label="AI assistant"
          className="flex size-[60px] items-center justify-center rounded-full bg-[#2f6fed] text-white shadow-[0_8px_20px_rgba(47,111,237,0.4)] ring-4 ring-[#2f6fed]/20"
        >
          <Bot className="size-7" />
        </button>
        <button
          type="button"
          aria-label="Help"
          className="flex size-[60px] items-center justify-center rounded-full bg-[#2c3e66] text-2xl font-bold text-white shadow-[0_8px_20px_rgba(17,24,39,0.3)]"
        >
          ?
        </button>
      </div>

      {/* The token toast steps aside while the Black Friday snackbar is up. */}
      {toast && dashView === "home" && surface?.kind !== "snackbar" && (
        <TokenExpiredToast onDismiss={() => setToast(false)} />
      )}
      <TrialNudge />
      <BfSurfaces />
      {isLifetime(user) && <LifetimeSurfaces />}
      {/* Members without billing access never see plans or prices. */}
      {paywallOpen && !isTopPlan(user) && !isMember(user) && (
        <PaywallSheet
          copy={paywallCopy(user)}
          onClose={() => setPaywallOpen(false)}
        />
      )}
    </div>
  );
}
