"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Lock,
  MoreVertical,
  Search,
} from "lucide-react";

import { openCheckout } from "@/lib/checkout";
import { cn } from "@/lib/utils";
import {
  isMember,
  useChoice,
  userKey,
  useVariants,
  type PaidPlan,
} from "@/lib/variants";
import { DealModalView } from "@/components/modals/DealModal";
import { claimArrival, type ArrivalMode } from "./bf/arrival";
import { BannerCountdown, BannerGlows } from "./bf/BlackFriday";
import { AdminNote, introContent } from "./bf/intro";
import {
  PAST_DUE_MEMBER_INTRO,
  PLAN_SHORT,
  SUPER_ADMIN,
  pastDueIntro,
  pastDueOffer,
} from "./bf/segments";

// Past due: their last payment failed and they land on Manage Workspaces with a workspace locked.
// The product's "payment failed" card and toast are replaced by one banner across the top that
// says so and carries the Black Friday way back: their own plan restarted for less with a new
// card, or the upgrade when their plan has no discount. Members without billing access are asked
// to tell their admin, with no plan or price. Agency yearly gets the plain "update your card".
// Their first session here opens with the announcement modal saying the same thing; closing it
// leaves the banner. Agency yearly has no Black Friday offer, so no announcement.

const ARRIVAL_DELAY_MS = 1500;

const WORKSPACES = [
  { initial: "E", name: "Ellis&Co", role: "Admin", sample: true },
  {
    initial: "B",
    name: "Behind the Food TV",
    role: "Collaborator",
    locked: true,
  },
];

/**
 * `banner` and `intro`: the API plan's own (its plan and prices) on the same screen; the app
 * plans' banner and announcement otherwise.
 */
export default function PastDue({
  banner,
  intro,
}: {
  banner?: React.ReactNode;
  intro?: React.ReactNode;
} = {}) {
  const { user } = useVariants();
  const member = isMember(user);
  return (
    <div className="font-scope-roboto min-h-svh bg-[#f4f6f9] text-[#1f2937]">
      {banner ?? (member ? <MemberBanner /> : <OwnerBanner />)}

      <main className="mx-auto max-w-[1340px] px-4 py-5 md:px-8 md:py-6">
        <div className="flex items-center gap-6 rounded-[14px] bg-white px-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
          <button type="button" aria-label="Back" className="text-[#4b5563]">
            <ArrowLeft className="size-5" />
          </button>
          <span className="border-b-2 border-[#2f6fed] py-4 text-[16px] font-medium text-[#2f6fed]">
            Manage Workspaces
          </span>
          <span className="py-4 text-[16px] text-[#4b5563]">Reports</span>
        </div>

        <section className="mt-4 min-h-[60svh] rounded-[14px] bg-white p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl bg-[#f4f6f9] p-1 text-[14px]">
              <span className="rounded-lg bg-white px-3 py-1.5 font-medium shadow-[0_1px_2px_rgba(17,24,39,0.08)]">
                All
              </span>
              <span className="px-3 py-1.5 text-[#6b7280]">Owned by me</span>
              <span className="px-3 py-1.5 text-[#374151]">I’m a member</span>
            </div>
            <span className="flex h-10 w-[160px] items-center gap-2 rounded-xl bg-[#f4f6f9] px-3 text-[14px] text-[#9aa1ab]">
              <Search className="size-4" />
              Search
            </span>
          </div>

          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORKSPACES.map((w) => (
              <li
                key={w.name}
                className="flex flex-col gap-3 rounded-[12px] border border-[#e6e8ee] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#eef0f4] text-[15px] font-medium text-[#4b5563]">
                    {w.initial}
                  </span>
                  {w.locked ? (
                    <span className="flex items-center gap-1 rounded-full bg-[#fdecef] px-2.5 py-1 text-[12px] font-medium text-[#d6304f]">
                      <Lock className="size-3.5" />
                      Locked
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[#f4f6f9] px-2.5 py-1 text-[12px] text-[#4b5563]">
                        Sample Workspace
                      </span>
                      <MoreVertical className="size-4 text-[#4b5563]" />
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-[15px] font-medium">{w.name}</p>
                  <p className="text-[14px] text-[#2f6fed]">{w.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
      {intro ?? <PastDueIntro />}
    </div>
  );
}

/** First session: the failed payment and their Black Friday way back, as the announcement. */
function PastDueIntro() {
  const { user, sessionReplay } = useVariants();
  const mode = useChoice("session") as ArrivalMode;
  const key = userKey(user);
  const [open, setOpen] = useState(false);
  const plan = user.plan as PaidPlan;
  const deal = pastDueOffer(plan, user.billing);
  const intro = pastDueIntro(plan, user.billing);

  useEffect(() => {
    setOpen(false);
    if (!intro) return;
    const t = setTimeout(
      () => setOpen(claimArrival(key, mode) === "intro"),
      ARRIVAL_DELAY_MS,
    );
    return () => clearTimeout(t);
    // `intro` is derived from the user; the key covers it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, mode, sessionReplay]);

  if (!open || !intro || !deal) return null;
  const member = isMember(user);
  const content = member
    ? introContent(
        PAST_DUE_MEMBER_INTRO,
        undefined,
        <AdminNote ask="to restart it before Cyber Monday ends." />,
      )
    : introContent(intro, () =>
        openCheckout({ plan: deal.offer.plan, period: deal.offer.period }),
      );
  return (
    <DealModalView
      content={{
        ...content,
        badges: ["Payment failed"],
        title: member
          ? "Your workspace’s payment didn’t go through."
          : "Your last payment didn’t go through.",
        dismissLabel: member ? undefined : "Not now",
      }}
      labelId="past-due-intro-title"
      onClose={() => setOpen(false)}
      sheet
    />
  );
}

/** Billing access: the failed payment, and their Black Friday way back in one click. */
function OwnerBanner() {
  const { user, setUser } = useVariants();
  const plan = user.plan as PaidPlan;
  const deal = pastDueOffer(plan, user.billing);
  const updateCard = () => setUser({ ...user, status: "active" });

  if (!deal)
    return (
      <Banner tone="alert">
        <p className="min-w-0 text-[13px] leading-4 sm:text-base sm:leading-normal">
          <span className="font-bold">
            Your last payment didn’t go through.
          </span>{" "}
          Update your card to keep your workspaces active.
        </p>
        <BannerButton onClick={updateCard}>Update card</BannerButton>
      </Banner>
    );

  const { offer, restart } = deal;
  return (
    <Banner tone="deal">
      <p className="min-w-0 text-[13px] leading-4 sm:text-base sm:leading-normal lg:whitespace-nowrap">
        <span className="font-bold">Payment failed.</span>{" "}
        {restart ? (
          <>
            Restart {PLAN_SHORT[plan]} for{" "}
            <span className="font-bold">
              {offer.discount} off your first year
            </span>
          </>
        ) : (
          <>
            Move up to {PLAN_SHORT[offer.plan]} for{" "}
            <span className="font-bold">{offer.discount} off</span>
          </>
        )}{" "}
        <span className="text-white/75">
          or{" "}
          <button
            type="button"
            onClick={updateCard}
            className="cursor-pointer underline underline-offset-2 hover:text-white"
          >
            update your card
          </button>
        </span>
      </p>
      <BannerButton
        onClick={() => openCheckout({ plan: offer.plan, period: offer.period })}
      >
        {restart ? "Restart" : "Upgrade"} at {offer.discount} off
      </BannerButton>
    </Banner>
  );
}

/** No billing access: no plan, price or button, just who to ask. */
function MemberBanner() {
  return (
    <Banner tone="deal">
      <p className="min-w-0 text-[13px] leading-4 sm:text-base sm:leading-normal lg:whitespace-nowrap">
        <span className="font-bold">Your workspace’s payment failed.</span> Ask{" "}
        {SUPER_ADMIN.name}, your Super Admin, to restart it:{" "}
        <span className="font-bold">it costs less this Cyber Monday</span>
      </p>
    </Banner>
  );
}

export function Banner({
  tone,
  children,
}: {
  tone: "deal" | "alert";
  children: React.ReactNode;
}) {
  const deal = tone === "deal";
  return (
    <div
      role="alert"
      className={cn(
        "font-scope-dm relative flex items-center justify-center overflow-hidden px-3 py-2 text-white sm:px-12",
        deal ? "bg-[#b80068]" : "bg-[#c2283f]",
      )}
    >
      {deal && <BannerGlows />}
      <div className="relative flex min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-2 md:flex-nowrap md:gap-5">
        <span className="flex min-w-0 items-center gap-2.5">
          <AlertTriangle className="hidden size-5 shrink-0 sm:block" />
          {deal && <BannerCountdown className="hidden md:flex" />}
        </span>
        {children}
      </div>
    </div>
  );
}

export function BannerButton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="banner-cta relative shrink-0 cursor-pointer overflow-hidden rounded-full bg-white px-3 py-1 text-[13px] font-medium whitespace-nowrap text-black transition hover:bg-[#fdf1f7] disabled:cursor-default disabled:bg-white/85 sm:px-4 sm:py-1.5 sm:text-base"
    >
      {children}
    </button>
  );
}
