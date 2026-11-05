"use client";

import { useEffect } from "react";

import { DealModalView, type ModalContent } from "@/components/modals/DealModal";
import { cn } from "@/lib/utils";
import { ACTIVE_TRIALS, TRIAL_MODAL_VARIANTS, useChoice, useVariants, type UserPlan } from "@/lib/variants";
import { BfPlansModal } from "./trial/BfPlansModal";
import { TRIAL_OFFERS } from "./trial/offers";
import {
  AllPlansModal,
  CompactModal,
  KeepVsLoseModal,
  PickerCompareModal,
  PlanPickerModal,
  SocialProofModal,
} from "./trial/UpgradeModals";

const A = "/assets/modals";

// Delay before the nudge appears; it shows once per browser session for each trial user.
const ARRIVAL_DELAY_MS = 1500;
const SHOWN_KEY = (plan: UserPlan) => `cs-trial-nudge-shown-${plan}`;

const WOMAN_ORANGE = {
  src: `${A}/woman-orange.jpg`,
  alt: "Smiling woman in an orange sweater with a coffee, surrounded by floating like and heart icons",
  className: "object-cover object-[50%_30%]",
};

const SHARED = {
  title: "Black Friday ends soon.",
  compactTitle: true,
  countdownLabel: "This price disappears in:",
  countdownPosition: "before-cta",
  ctaHref: "/landing#pricing",
  dismissLabel: "I’ll pay full price later",
  image: WOMAN_ORANGE,
} satisfies Partial<ModalContent>;

// Black Friday nudge for users on an active trial. Urgency (the deal ends), the concrete
// saving on the plan they're already trying, and no restart: buying keeps their trial work.
const TRIAL_CONTENT: Partial<Record<UserPlan, ModalContent>> = {
  "trial-standard": {
    ...SHARED,
    badges: ["Ends soon", "Your Standard trial"],
    subtitle: "Lock in Standard at 34% off",
    bullets: [
      { text: "$19/mo instead of $29, billed yearly: you save $120" },
      { text: "Everything from your trial carries over, so you pick up right where you are" },
      { text: "When the timer hits zero, Standard goes back to $29/mo" },
    ],
    ctaLabel: "Lock in 34% off",
  },
  "trial-agency": {
    ...SHARED,
    badges: ["Ends soon", "Your Agency trial"],
    subtitle: "Lock in Agency at 50% off",
    bullets: [
      { text: "$69/mo instead of $139, billed yearly: you save $834" },
      { text: "Unlimited workspaces and users, and every client you set up in your trial carries over" },
      { text: "When the timer hits zero, Agency Unlimited goes back to $139/mo" },
    ],
    ctaLabel: "Lock in 50% off",
  },
};

// First session: a Black Friday announcement for every trial. It sells the moment, not a plan;
// its button opens the upgrade modal (all plans), which is also what Upgrade and the banner open.
const TRIAL_NAMES: Partial<Record<UserPlan, string>> = {
  "trial-standard": "Standard",
  "trial-advanced": "Advanced",
  "trial-agency": "Agency",
};

function introContent(plan: UserPlan, onCta: () => void): ModalContent {
  return {
    badges: ["Black Friday", `Your ${TRIAL_NAMES[plan] ?? ""} trial`.replace("  ", " ")],
    title: "Black Friday is here.",
    subtitle: "Up to 50% off every plan",
    bullets: [
      { text: "Our lowest prices ever, on every plan and billing period" },
      { text: "Everything from your trial carries over to whichever plan you pick" },
      { text: "Your Black Friday price stays locked in for your whole first term" },
    ],
    countdownLabel: "Black Friday ends in:",
    countdownPosition: "before-cta",
    ctaLabel: "See my Black Friday deals",
    onCta,
    dismissLabel: "Maybe later",
    image: WOMAN_ORANGE,
  };
}

export default function TrialNudge() {
  const { user, trialIntroOpen, setTrialIntroOpen, setTrialModalOpen } = useVariants();
  const arrival = useChoice("trialModal") === "arrival";
  const isTrial = ACTIVE_TRIALS.includes(user.plan);

  // Show the announcement on arrival, once per browser session for each trial user.
  useEffect(() => {
    if (!isTrial || !arrival) return;
    try {
      if (sessionStorage.getItem(SHOWN_KEY(user.plan))) return;
    } catch {}
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem(SHOWN_KEY(user.plan), "1");
      } catch {}
      setTrialIntroOpen(true);
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(t);
  }, [isTrial, arrival, user.plan, setTrialIntroOpen]);

  return (
    <>
      {isTrial && trialIntroOpen && (
        <DealModalView
          content={introContent(user.plan, () => setTrialModalOpen(true))}
          labelId="trial-intro-title"
          onClose={() => setTrialIntroOpen(false)}
          sheet
        />
      )}
      <UpgradeModal />
    </>
  );
}

/** The upgrade modal for trial users: all plans by default, or one of the older designs. */
function UpgradeModal() {
  const { user, trialModalOpen, setTrialModalOpen, trialModalVariant } = useVariants();
  const close = () => setTrialModalOpen(false);

  // "All plans" (the default, light or dark) shows every trial user the three plans at Black Friday prices.
  if (trialModalVariant === "plans" || trialModalVariant === "plans-dark")
    return trialModalOpen ? (
      <>
        <BfPlansModal onClose={close} tone={trialModalVariant === "plans-dark" ? "dark" : "light"} />
        <ModalVariantBar />
      </>
    ) : null;

  // Older single-plan designs. Advanced trial users get the dark all-plans comparison instead.
  if (user.plan === "trial-advanced")
    return trialModalOpen ? (
      <>
        <AllPlansModal onClose={close} />
        <ModalVariantBar />
      </>
    ) : null;

  const content = TRIAL_CONTENT[user.plan];
  const offer = TRIAL_OFFERS[user.plan];
  if (!content || !offer) return null;
  return (
    <>
      {trialModalOpen && (
        <>
          {trialModalVariant === "photo" && <DealModalView content={content} labelId="trial-nudge-title" onClose={close} sheet />}
          {trialModalVariant === "picker" && <PlanPickerModal offer={offer} onClose={close} />}
          {trialModalVariant === "keep" && <KeepVsLoseModal offer={offer} onClose={close} />}
          {trialModalVariant === "compact" && <CompactModal offer={offer} onClose={close} />}
          {trialModalVariant === "proof" && <SocialProofModal offer={offer} onClose={close} />}
          {trialModalVariant === "combo" && <PickerCompareModal offer={offer} onClose={close} />}
          <ModalVariantBar />
        </>
      )}
    </>
  );
}

// Testing aid: switch between the upgrade modal designs. Shows only while one is open,
// sitting above the modal backdrop: at the top on phones (the modal is a bottom sheet there),
// at the bottom from md up.
function ModalVariantBar() {
  const { setTrialModalOpen, trialModalVariant, setTrialModalVariant } = useVariants();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[80] flex justify-center px-4 md:top-auto md:bottom-4">
      <div
        role="radiogroup"
        aria-label="Upgrade modal design"
        className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-[#1b1b1b]/90 p-1 font-sans text-white shadow-2xl backdrop-blur"
      >
        <span className="shrink-0 px-3 text-xs font-medium text-white/50">Upgrade modal</span>
        {TRIAL_MODAL_VARIANTS.map((v) => {
          const selected = trialModalVariant === v.id;
          return (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setTrialModalVariant(v.id);
                setTrialModalOpen(true);
              }}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition",
                selected ? "bg-brand-pink text-white" : "text-white/70 hover:bg-white/10 hover:text-white",
              )}
            >
              {v.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setTrialModalOpen(false)}
          className="shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs text-white/50 hover:text-white"
        >
          Close
        </button>
      </div>
    </div>
  );
}
