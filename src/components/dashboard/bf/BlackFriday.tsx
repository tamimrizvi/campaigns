"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { ArrowUpRight, Check, X } from "lucide-react";

import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";
import {
  ACTIVE_TRIALS,
  isLifetime,
  isMember,
  isPaid,
  useChoice,
  useVariants,
  userKey,
  type Billing,
  type PaidPlan,
} from "@/lib/variants";
import { Dismiss, InlineCountdown, ModalFrame } from "../trial/UpgradeModals";
import {
  Countdown,
  DealModalView,
  NETWORK_ICONS,
} from "@/components/modals/DealModal";
import { openCheckout } from "@/lib/checkout";
import { AdminNote, introContent } from "./intro";
import {
  claimArrival,
  predictArrival,
  sessionArrival,
  type ArrivalMode,
} from "./arrival";
import { BfSnackbar } from "./Snackbar";
import {
  AgencyUpgradeModal,
  StandardUpgradeModal,
  type ClassicCompare,
} from "./StandardUpgrade";
import { GateUpgradeModal } from "./GateUpgrade";
import { AddOnsModal } from "./AddOns";
import { BfPlansModal } from "../trial/BfPlansModal";
import { AddOnOnlyModal, FeatureAddOnModal } from "./FeatureAddOn";
import {
  CURRENT_PER_MONTH,
  OFFERS,
  LTD_DISCOUNT,
  PLAN_SHORT,
  PLAN_SPECS,
  fmtPrice,
  offersFor,
  segmentCopy,
  type GateId,
  type LimitId,
  type Offer,
  type OfferId,
  type SegmentCopy,
  addOnTarget,
  type FeatureAddOnId,
  type ClassicId,
  CLASSIC_PLANS,
  classicCopy,
  classicOffers,
  classicSegment,
  classicSpec,
  NEW_SUBSCRIPTION_LINE,
  keepOffer,
  MEMBER_BAR,
  MEMBER_INTRO,
  SUPER_ADMIN,
} from "./segments";

// Black Friday surfaces for paid users. Every segment sees the same UI; the words and the
// offers come from segments.ts.

// Where the upgrade button goes for now (the landing page's plan cards).
const ARRIVAL_DELAY_MS = 1500;

/** `keep`: cancel scheduled, offered their own plan back for less (copy.featured is that offer). */
type BfUser = {
  /** Paddle Classic: their legacy plan, compared against in the upgrade modal. */
  classic?: ClassicCompare;
  plan: PaidPlan;
  billing: Billing;
  copy: SegmentCopy;
  offers: Offer[];
  keep: boolean;
};

/**
 * The paid user you're viewing as, when they get Black Friday surfaces: not churned (they get
 * the paywall) and not already on the best deal (Agency yearly). Cancel-scheduled and paused
 * users get the active-plan flow until they have their own.
 */
export function useBfUser(): BfUser | null {
  const { user } = useVariants();
  // Paddle Classic: the segment their plan lines up with, offers adjusted for extra accounts.
  if (user.plan.startsWith("classic-") && user.status !== "churned") {
    const id = user.plan as ClassicId;
    const seg = classicSegment(id, user.billing);
    const copy = classicCopy(id, user.billing);
    if (!copy) return null;
    const c = CLASSIC_PLANS[id];
    return {
      ...seg,
      copy,
      offers: classicOffers(id, user.billing),
      keep: false,
      classic: { name: c.name, spec: classicSpec(c), extra: c.extra },
    };
  }
  if (!isPaid(user.plan) || user.status === "churned") return null;
  const copy = segmentCopy(user.plan, user.billing, user.status);
  if (!copy) return null;
  const keep =
    user.status === "cancel-scheduled" &&
    OFFERS[copy.featured].plan === user.plan &&
    Boolean(keepOffer(user.plan, user.billing));
  return {
    plan: user.plan,
    billing: user.billing,
    copy,
    offers: offersFor(user.plan, user.billing),
    keep,
  };
}

const PERIOD_LABEL: Record<Billing, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
};
const offerName = (o: Offer) =>
  `${PLAN_SHORT[o.plan]} ${PERIOD_LABEL[o.period]}`;

/** "Switch & save $331" on the same plan, "Upgrade & save $834" when moving up. */
function ctaFor(bf: BfUser, o: Offer) {
  return `${o.plan === bf.plan ? "Switch" : "Upgrade"} & save ${o.save}`;
}

/** Close the surface, then open the checkout on the offer's plan and period. */
function checkout(offer: Offer, onClose: () => void) {
  onClose();
  openCheckout({ plan: offer.plan, period: offer.period });
}

/* ------------------------------------------------------------------ */
/* Persistent banner                                                   */
/* ------------------------------------------------------------------ */

/**
 * The banner waits for the first-session announcement: hidden while it's due or open, and it
 * drops in once it's closed. Sessions that open with the snackbar show it at once.
 */
function useAnnouncementDone(trial: boolean) {
  const { user, surface, trialIntroOpen, sessionReplay } = useVariants();
  const mode = useChoice("session") as ArrivalMode;
  const [done, setDone] = useState(false);
  const key = userKey(user);
  const open = trial ? trialIntroOpen : surface?.kind === "intro";

  useEffect(() => {
    const arrived = sessionArrival(key);
    const kind = arrived ?? predictArrival(key, mode);
    setDone(kind !== "intro" || (!!arrived && !open));
  }, [key, mode, open, sessionReplay]);
  return done;
}

/** Closed for the rest of this browser session; it comes back next session. */
const BANNER_CLOSED_KEY = (key: string) => `cs-bf-banner-closed-${key}`;

export function BfTopBanner() {
  const bf = useBfUser();
  const { user, setSurface, setTrialModalOpen } = useVariants();
  const on = useChoice("topBanner") === "on";
  const trial = ACTIVE_TRIALS.includes(user.plan);
  const ready = useAnnouncementDone(trial);
  const key = userKey(user);
  const [closed, setClosed] = useState<string | null>(null);
  useEffect(() => {
    try {
      setClosed(sessionStorage.getItem(BANNER_CLOSED_KEY(key)) ? key : null);
    } catch {}
  }, [key]);
  const close = () => {
    setClosed(key);
    try {
      sessionStorage.setItem(BANNER_CLOSED_KEY(key), "1");
    } catch {}
  };
  const member = isMember(user);
  const ltd = isLifetime(user);
  if (!on || (!bf && !trial && !ltd) || !ready || closed === key) return null;

  // "Black Friday: upgrade and save 40% on Advanced" (bold from the discount on, as in the design).
  // Trials aren't pushed to the plan they're trying: the banner opens every plan.
  let message;
  if (bf && member) {
    // Members: what the team would get, never the plan or the price.
    const m = MEMBER_BAR[bf.plan as "advanced" | "agency"];
    message = (
      <>
        {m.lead}
        <span className="font-bold">{m.bold}</span>. Ask {SUPER_ADMIN.name},
        your Super Admin, to upgrade
      </>
    );
  } else if (bf?.keep) {
    // Cancel scheduled: their own plan back, for less.
    const o = OFFERS[bf.copy.featured];
    message = (
      <>
        reactivate {PLAN_SHORT[bf.plan]} at{" "}
        <span className="font-bold">{o.discount} off your first year</span>
      </>
    );
  } else if (bf) {
    const o = OFFERS[bf.copy.featured];
    message = (
      <>
        {o.plan === bf.plan ? `go ${o.period} and save ` : "upgrade and save "}
        <span className="font-bold">
          {o.discount} on {PLAN_SHORT[o.plan]}
        </span>
      </>
    );
  } else if (ltd) {
    // Lifetime Deal: they own the product, so it's add-ons.
    message = (
      <>
        grow your lifetime deal with add-ons at{" "}
        <span className="font-bold">{LTD_DISCOUNT}% off your first year</span>
      </>
    );
  } else {
    message = (
      <>
        keep everything from your trial for{" "}
        <span className="font-bold">up to 50% off</span>
      </>
    );
  }

  return (
    <div className="drop-in relative z-20 flex items-center justify-center overflow-hidden bg-[#b80068] py-1.5 pr-10 pl-3 text-white sm:px-12">
      <BannerGlows />
      <div className="relative flex min-w-0 items-center gap-3 md:gap-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/assets/banner/hourglass.svg"
            alt=""
            aria-hidden
            className="banner-hourglass hidden size-6 shrink-0 sm:block"
          />
          <BannerCountdown className="hidden sm:flex" />
          <p className="min-w-0 text-[13px] leading-4 tracking-[0.3px] sm:text-base sm:leading-normal sm:tracking-[0.48px] lg:whitespace-nowrap">
            <span className="font-bold">Cyber Monday:</span> {message}
          </p>
        </div>
        {/* Members without billing access can't act on it: no button, the text says who can. */}
        {!member && (
          <button
            type="button"
            onClick={() =>
              bf || ltd
                ? setSurface({ kind: "upgrade" })
                : setTrialModalOpen(true)
            }
            className="banner-cta relative shrink-0 cursor-pointer overflow-hidden rounded-full bg-white px-3 py-1 text-[13px] font-medium tracking-[0.48px] whitespace-nowrap text-black drop-shadow-[0px_8px_5px_rgba(45,60,81,0.02)] transition hover:bg-[#fdf1f7] sm:px-4 sm:py-1.5 sm:text-base"
          >
            Claim now
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Close banner"
        className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white sm:right-3"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/** Two soft dark glows drifting across the magenta (banner and the trial plans modal). */
export function BannerGlows() {
  return (
    <>
      <span
        aria-hidden
        className="banner-glow-left pointer-events-none absolute top-[20px] left-[-8%] h-[200px] w-[50%] rounded-full bg-black/55 blur-[70px]"
      />
      <span
        aria-hidden
        className="banner-glow-right pointer-events-none absolute top-[-170px] right-[-18%] h-[200px] w-[66%] rounded-full bg-black/55 blur-[70px]"
      />
    </>
  );
}

/** d/h/m/s boxes on a dark chip; each digit rolls in when it changes. */
export function BannerCountdown({ className }: { className?: string }) {
  const { days, hours, minutes, seconds } = useCountdown();
  const units = [
    { value: days, unit: "d" },
    { value: hours, unit: "h" },
    { value: minutes, unit: "m" },
    { value: seconds, unit: "s" },
  ];
  return (
    <div
      role="timer"
      aria-label={`${days} days ${hours} hours ${minutes} minutes left`}
      className={cn(
        "shrink-0 items-center gap-0.5 rounded-[10px] bg-black/60 px-0.5",
        className,
      )}
    >
      {units.map((u, i) => (
        <span key={u.unit} className="flex items-center gap-0.5">
          {i > 0 && (
            <span
              aria-hidden
              className="h-[21px] w-px rounded-full bg-[#3e3e3e]"
            />
          )}
          <span className="flex items-center gap-1 overflow-hidden px-1.5 py-2 text-base leading-none font-medium tracking-[0.48px] tabular-nums">
            {/* Re-keyed on change, so each new value rolls in */}
            <span key={u.value} className="banner-digit text-white">
              {u.value}
            </span>
            <span className="text-[#b3b1b1]">{u.unit}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard banner (below Content Creation & Automation Tools)        */
/* ------------------------------------------------------------------ */

export function BfHomeBanner() {
  const bf = useBfUser();
  const on = useChoice("homeBanner") === "on";
  const { user, setSurface, setTrialModalOpen } = useVariants();
  const trial = ACTIVE_TRIALS.includes(user.plan);
  const member = isMember(user);
  const ltd = isLifetime(user);
  if ((!bf && !trial && !ltd) || !on) return null;

  // Figma 59342:369609. The same words for everyone: every segment's offers include Agency
  // Unlimited yearly, so "up to $834" and "up to 50%" hold for all of them.
  return (
    // data-deal-cta: hooks for the Cyber Monday theme, which restyles this card (cyber.css)
    <section
      aria-labelledby="bf-home-banner"
      data-deal-cta="card"
      className="font-scope-dm flex flex-col-reverse overflow-hidden rounded-[32px] border border-[#303030] bg-[#0f0f0f] text-white md:flex-row"
    >
      <div className="flex shrink-0 flex-col justify-center gap-4 p-5 sm:px-6 md:max-w-[540px]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <span
              data-deal-cta="tag"
              className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1 text-[12px] font-semibold italic"
            >
              Cyber Monday
            </span>
            <h2
              id="bf-home-banner"
              className="text-[24px] leading-[1.2] font-semibold tracking-[-0.03em] sm:text-[30px]"
            >
              {member ? (
                // Members never see prices: the same moment, framed for the team.
                <>
                  The clock&apos;s on:{" "}
                  <span className="text-[#fcb5dd]">your team</span> can do more
                </>
              ) : ltd ? (
                <>
                  The clock&apos;s on:{" "}
                  <span className="text-[#fcb5dd]">grow</span> your lifetime
                  deal
                </>
              ) : (
                <>
                  The clock&apos;s on: save up to{" "}
                  <span className="text-[#fcb5dd]">$834</span>
                </>
              )}
            </h2>
          </div>
          <div className="flex justify-center">
            <span className="flex h-8 items-center gap-2 rounded-full bg-[#212121] pr-3">
              <span className="flex">
                {NETWORK_ICONS.map((n) => (
                  <span
                    key={n.name}
                    className="-mr-3 flex size-8 items-center justify-center rounded-full bg-[#424242] p-1.5 last:mr-0"
                  >
                    <img src={n.src} alt={n.name} className="size-5" />
                  </span>
                ))}
              </span>
              <span className="text-[12px] font-medium tracking-[0.02em] sm:text-[13px]">
                Plan, create and publish to 12 social channels
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-center">
          <p
            data-deal-cta="offer-line"
            className="text-[22px] leading-[1.3] font-semibold tracking-[-0.03em] sm:text-[26px]"
          >
            {member ? (
              <>
                Up to <span className="text-[#fcb5dd]">50% off</span> if your
                admin upgrades now
              </>
            ) : ltd ? (
              <>
                <span className="text-[#fcb5dd]">{LTD_DISCOUNT}% off</span>{" "}
                add-ons for your first year
              </>
            ) : (
              <>
                Up to <span className="text-[#fcb5dd]">50% off</span> on every
                plan
              </>
            )}
          </p>
          <div className="flex flex-col items-center gap-2">
            <p className="text-[14px] leading-[18.5px] font-medium text-[#e3e3e3]">
              Offer ends in:
            </p>
            <Countdown compact />
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          {member ? (
            // No billing access: nothing to press, just who to ask.
            <p className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-center text-[15px] leading-[22px] font-medium">
              Ask {SUPER_ADMIN.name}, your Super Admin, to upgrade before Cyber
              Monday ends
            </p>
          ) : (
            <button
              type="button"
              data-deal-cta="button"
              onClick={() =>
                bf || ltd
                  ? setSurface({ kind: "upgrade" })
                  : setTrialModalOpen(true)
              }
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-[17px] font-medium tracking-[0.15px] transition hover:brightness-110 disabled:cursor-default disabled:opacity-60 disabled:hover:brightness-100"
            >
              <img
                src="/assets/modals/gift.svg"
                alt=""
                aria-hidden
                className="size-5"
              />
              Claim my deal
            </button>
          )}
          <p className="text-[12px] leading-4 font-medium tracking-[0.02em] text-white/80">
            Managing social media doesn&apos;t get cheaper than this
          </p>
        </div>
      </div>

      <div
        data-deal-cta="photo"
        className="relative h-[220px] overflow-hidden sm:h-[280px] md:h-auto md:flex-1"
      >
        <img
          src="/assets/banner/woman-yellow.jpg"
          alt="Laughing woman in a yellow T-shirt surrounded by floating like, heart and comment icons"
          className="absolute inset-0 size-full object-cover object-[50%_45%]"
        />
        {/* Fades the photo into the copy side, as in the design. */}
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 hidden w-[303px] bg-gradient-to-r from-[#0f0f0f] from-[8%] to-transparent md:block"
        />
      </div>
    </section>
  );
}

/** Dark campaign card shared by the dashboard and the Billing & plan page. */
export function DealCard({
  badge,
  title,
  accent,
  body,
  offer,
  cta,
  onCta,
  labelId,
}: {
  badge: string;
  title: string;
  accent?: string;
  body: string;
  /** The featured price, on the right. Left out when there's no single price (Lifetime add-ons). */
  offer?: Offer;
  cta: string;
  onCta: () => void;
  labelId: string;
}) {
  return (
    <section
      aria-labelledby={labelId}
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
        <div className="flex max-w-[640px] flex-col gap-3">
          <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1 text-xs font-semibold italic">
            {badge}
          </span>
          <h2
            id={labelId}
            className="font-display text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] md:text-[32px]"
          >
            {title}
            {accent && (
              <>
                <br />
                <span className="text-[#fcb5dd]">{accent}</span>
              </>
            )}
          </h2>
          <p className="text-sm leading-6 text-white/75 md:text-[15px]">
            {body}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 lg:w-[300px]">
          {offer && (
            <div className="flex items-end justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <span className="flex flex-col">
                <span className="text-xs text-white/60">
                  {offerName(offer)}
                </span>
                <span className="font-display text-2xl font-semibold tabular-nums">
                  {fmtPrice(offer.perMonth)}
                  <span className="text-sm font-normal text-white/60">/mo</span>
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className="rounded-full bg-[#0099ff]/20 px-2 py-0.5 text-[11px] font-bold text-[#7cc4ff]">
                  -{offer.discount}
                </span>
                <s className="text-xs text-white/45 tabular-nums">
                  {fmtPrice(offer.regular)}/mo
                </s>
              </span>
            </div>
          )}
          <CtaButton label={cta} onClick={onCta} />
          <InlineCountdown icon={false} className="justify-center text-xs" />
        </div>
      </div>
    </section>
  );
}

function CtaButton({
  label,
  onClick,
  href,
  className,
}: {
  label: string;
  onClick?: () => void;
  href?: string;
  className?: string;
}) {
  const cls = cn(
    "flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-base font-medium text-white transition hover:brightness-110",
    className,
  );
  const inner = (
    <>
      <img
        src="/assets/modals/gift.svg"
        alt=""
        aria-hidden
        className="size-5"
      />
      {label}
    </>
  );
  return href ? (
    <a href={href} onClick={onClick} className={cls}>
      {inner}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Arrival: modal on the first session, snackbar on later ones         */
/* ------------------------------------------------------------------ */

export function BfSurfaces() {
  const bf = useBfUser();
  const { user, surface, setSurface, sessionReplay } = useVariants();
  const mode = useChoice("session") as ArrivalMode;
  const key = userKey(user);

  useEffect(() => {
    if (!bf) return;
    const t = setTimeout(() => {
      const kind = claimArrival(key, mode);
      if (kind) setSurface({ kind });
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(t);
    // `bf` is derived from the user; the key covers it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, mode, sessionReplay, setSurface]);

  const close = () => setSurface(null);

  // Members without billing access get the banners and this first-session announcement, all in
  // words ("ask your admin"): no prices or plan names, and nothing to press. No request modal, no
  // snackbar on later sessions, and locked items, limits and add-ons open nothing.
  if (isMember(user) && user.status !== "churned") {
    if (surface?.kind !== "intro") return null;
    return (
      <DealModalView
        content={introContent(
          MEMBER_INTRO[user.plan as "advanced" | "agency"],
          undefined,
          <AdminNote ask="to upgrade before Cyber Monday ends." />,
        )}
        labelId="bf-intro-title"
        onClose={close}
        sheet
      />
    );
  }

  // Limits and add-ons work for every paid plan, Agency yearly included (it's a purchase, not a nudge).
  if (surface?.kind === "limit" && isPaid(user.plan))
    // "topup:<limit>" comes from the billing page's "Add more"; a bare limit means they hit it.
    return (
      <AddOnsModal
        plan={user.plan}
        billing={user.billing}
        limit={
          (surface.limit.replace("topup:", "") || undefined) as
            LimitId | undefined
        }
        reached={!surface.limit.startsWith("topup:")}
        onClose={close}
      />
    );
  // Feature add-ons: their plan can take it → just the add-on; it needs a bigger plan → the plan
  // and the add-on together. Every paid plan, Agency yearly included (a purchase, not a nudge).
  if (
    surface?.kind === "addon" &&
    isPaid(user.plan) &&
    user.status !== "churned"
  ) {
    const id = surface.addon as FeatureAddOnId;
    const target = addOnTarget(user.plan, id);
    return target && user.plan !== "agency" ? (
      <FeatureAddOnModal
        current={user.plan}
        billing={user.billing}
        addon={id}
        target={target}
        onClose={close}
      />
    ) : (
      <AddOnOnlyModal
        plan={user.plan}
        billing={user.billing}
        addon={id}
        onClose={close}
      />
    );
  }
  if (!bf || !surface) return null;
  if (surface.kind === "intro")
    return (
      <DealModalView
        // "Claim" opens their Black Friday upgrade modal, like every other Black Friday button.
        // Cancel scheduled: it reactivates their plan (yearly, Black Friday price) at once.
        content={introContent(bf.copy.intro, () =>
          bf.keep
            ? openCheckout({ plan: bf.plan, period: "yearly" })
            : setSurface({ kind: "upgrade" }),
        )}
        labelId="bf-intro-title"
        onClose={close}
        sheet
      />
    );
  // Cancel scheduled: the upgrade modal of the plan below theirs, so their own plan is an option
  // (preselected) next to the bigger ones. Standard has no plan below: every plan instead.
  if (surface.kind === "upgrade" && bf.keep)
    return bf.plan === "standard" ? (
      <BfPlansModal
        onClose={close}
        note={NEW_SUBSCRIPTION_LINE}
        reactivate="standard"
      />
    ) : (
      <StandardUpgradeModal
        current={bf.plan === "advanced" ? "standard" : "advanced"}
        billing="monthly"
        offers={offersFor(
          bf.plan === "advanced" ? "standard" : "advanced",
          "monthly",
        )}
        featured={bf.plan}
        keep={bf.plan}
        onClose={close}
      />
    );
  if (surface.kind === "upgrade")
    return bf.plan === "standard" || bf.plan === "advanced" ? (
      <StandardUpgradeModal
        current={bf.plan}
        billing={bf.billing}
        offers={bf.offers}
        featured={OFFERS[bf.copy.featured].plan as "advanced" | "agency"}
        classic={bf.classic}
        onClose={close}
      />
    ) : bf.billing !== "yearly" ? (
      <AgencyUpgradeModal
        billing={bf.billing}
        offer={OFFERS[bf.copy.featured]}
        onClose={close}
      />
    ) : (
      <BfUpgradeModal bf={bf} onClose={close} />
    );
  if (surface.kind === "snackbar")
    return (
      <BfSnackbar
        onClaim={() => setSurface({ kind: "upgrade" })}
        onClose={close}
      />
    );
  if (surface.kind === "gate")
    return bf.plan === "agency" ? null : (
      <GateUpgradeModal
        current={bf.plan}
        billing={bf.billing}
        gate={surface.gate as GateId}
        onClose={close}
      />
    );
  return null;
}

/* ------------------------------------------------------------------ */
/* Upgrade modal                                                       */
/* ------------------------------------------------------------------ */

function BfUpgradeModal({ bf, onClose }: { bf: BfUser; onClose: () => void }) {
  const { setPaywallOpen } = useVariants();
  const [selected, setSelected] = useState<OfferId>(bf.copy.featured);
  const offer = OFFERS[selected];
  const cta = ctaFor(bf, offer);

  return (
    <ModalFrame
      labelId="bf-upgrade-title"
      onClose={onClose}
      className="md:max-w-[940px]"
      footer={
        <div className="flex flex-col gap-2">
          <CtaButton label={cta} onClick={() => checkout(offer, onClose)} />
          <p className="text-center text-xs text-white/55">{offer.billed}</p>
        </div>
      }
    >
      <div className="grid md:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4 px-5 pt-5 pb-6 md:p-8">
          <span className="w-fit rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-xs font-semibold italic">
            {bf.copy.badge}
          </span>
          <h2
            id="bf-upgrade-title"
            className="font-display text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] md:text-[28px]"
          >
            {bf.copy.title}
            <br />
            <span className="text-[#fcb5dd]">{bf.copy.accent}</span>
          </h2>
          <p className="text-sm leading-6 text-white/70">{bf.copy.body}</p>
          <InlineCountdown />
          <CompareNow bf={bf} offer={offer} />
          <button
            type="button"
            onClick={() => {
              onClose();
              setPaywallOpen(true);
              window.scrollTo({ top: 0 });
            }}
            className="flex w-fit cursor-pointer items-center gap-1.5 text-sm font-medium text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            View all plans and features
            <ArrowUpRight className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 border-white/10 px-5 pb-6 md:border-l md:bg-white/[0.02] md:p-8">
          <p className="text-sm font-semibold text-white/80">
            Your Cyber Monday deals
          </p>
          <OfferOptions bf={bf} value={selected} onChange={setSelected} />
          <div className="hidden flex-col gap-4 md:flex">
            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm text-white/60">Due today</span>
              <span className="font-display text-xl font-semibold tabular-nums">
                {offer.upfront}
              </span>
            </div>
            <CtaButton label={cta} onClick={() => checkout(offer, onClose)} />
          </div>
          <Dismiss onClose={onClose} label="Maybe later" />
        </div>
      </div>
    </ModalFrame>
  );
}

function OfferOptions({
  bf,
  value,
  onChange,
}: {
  bf: BfUser;
  value: OfferId;
  onChange: (id: OfferId) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Cyber Monday deals"
      className="flex flex-col gap-2.5"
    >
      {bf.offers.map((o) => {
        const selected = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.id)}
            className={cn(
              "relative flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition",
              selected
                ? "border-[#fcb5dd]/70 bg-white/[0.06]"
                : "border-[#303030] hover:border-white/25",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                selected ? "border-[#fcb5dd]" : "border-white/30",
              )}
            >
              {selected && (
                <span className="size-2.5 rounded-full bg-[#fcb5dd]" />
              )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                {offerName(o)}
                <span className="rounded-full bg-[#0099ff]/20 px-2 py-0.5 text-[11px] font-bold text-[#7cc4ff]">
                  -{o.discount}
                </span>
              </span>
              <span className="text-xs text-white/55">{o.billed}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end">
              <span className="text-[15px] font-semibold tabular-nums">
                {fmtPrice(o.perMonth)}
                <span className="text-xs font-normal text-white/55">/mo</span>
              </span>
              <s className="text-xs text-white/40 tabular-nums">
                {fmtPrice(o.regular)}/mo
              </s>
            </span>
            {o.id === bf.copy.featured && (
              <span className="absolute -top-2.5 right-4 rounded-full bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                {o.plan === bf.plan ? "Best for you" : "Recommended"}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

type Row = { label: string; now: string | boolean; next: string | boolean };

/** "Now" vs the selected deal; rows that change are highlighted. Same-plan deals only differ in price. */
function CompareNow({ bf, offer }: { bf: BfUser; offer: Offer }) {
  const a = PLAN_SPECS[bf.plan];
  const b = PLAN_SPECS[offer.plan];
  const all: Row[] = [
    {
      label: "Price",
      now: `${fmtPrice(CURRENT_PER_MONTH[`${bf.plan}-${bf.billing}`])}/mo`,
      next: `${fmtPrice(offer.perMonth)}/mo`,
    },
    {
      label: "Social accounts",
      now: String(a.accounts),
      next: String(b.accounts),
    },
    { label: "Workspaces", now: a.workspaces, next: b.workspaces },
    { label: "Users", now: a.users, next: b.users },
    { label: "AI credits / month", now: a.credits, next: b.credits },
    { label: "Social inbox", now: a.inbox, next: b.inbox },
    { label: "Approval workflows", now: a.approvals, next: b.approvals },
    {
      label: "EasyConnect for clients",
      now: a.easyConnect,
      next: b.easyConnect,
    },
    { label: "Support", now: a.support, next: b.support },
  ];
  const changed = all.filter((r) => r.now !== r.next);
  const samePlan = offer.plan === bf.plan;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#303030] text-sm">
      <div className="grid grid-cols-[1fr_88px_104px] items-end gap-2 border-b border-white/10 px-4 py-2.5 text-xs text-white/50">
        <span>{samePlan ? "Same plan, lower price" : "What you get"}</span>
        <span className="text-center">Now</span>
        <span className="text-center font-semibold text-[#fcb5dd]">
          {offerName(offer)}
        </span>
      </div>
      <ul>
        {changed.map((r) => (
          <li
            key={r.label}
            className="grid grid-cols-[1fr_88px_104px] items-center gap-2 px-4 py-2 odd:bg-white/[0.02]"
          >
            <span className="text-white/85">{r.label}</span>
            <Cell value={r.now} muted />
            <Cell value={r.next} />
          </li>
        ))}
        <li className="grid grid-cols-[1fr_88px_104px] items-center gap-2 px-4 py-2 text-white/60">
          <span>
            {samePlan
              ? "Everything else on your plan"
              : `Everything on ${PLAN_SHORT[bf.plan]}`}
          </span>
          <Cell value />
          <Cell value />
        </li>
      </ul>
    </div>
  );
}

function Cell({ value, muted }: { value: string | boolean; muted?: boolean }) {
  if (value === true)
    return (
      <Check
        className={cn(
          "mx-auto size-4",
          muted ? "text-white/45" : "text-[#22c55e]",
        )}
        strokeWidth={3}
        aria-label="Included"
      />
    );
  if (value === false)
    return (
      <X
        className="mx-auto size-4 text-[#f87171]"
        strokeWidth={2.5}
        aria-label="Not included"
      />
    );
  return (
    <span
      className={cn(
        "text-center tabular-nums",
        muted ? "text-white/50" : "font-semibold text-white",
      )}
    >
      {value}
    </span>
  );
}
