"use client";

import { useEffect } from "react";

import { DealModalView, type ModalContent } from "@/components/modals/DealModal";
import { ACTIVE_TRIALS, useChoice, useVariants, type UserPlan } from "@/lib/variants";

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
  ctaHref: "/#pricing",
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

export default function TrialNudge() {
  const { user, trialModalOpen, setTrialModalOpen } = useVariants();
  const arrival = useChoice("trialModal") === "arrival";
  const isTrial = ACTIVE_TRIALS.includes(user.plan);

  // Show on arrival, once per browser session for each trial user.
  useEffect(() => {
    if (!isTrial || !arrival) return;
    try {
      if (sessionStorage.getItem(SHOWN_KEY(user.plan))) return;
    } catch {}
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem(SHOWN_KEY(user.plan), "1");
      } catch {}
      setTrialModalOpen(true);
    }, ARRIVAL_DELAY_MS);
    return () => clearTimeout(t);
  }, [isTrial, arrival, user.plan, setTrialModalOpen]);

  const content = TRIAL_CONTENT[user.plan];
  if (!trialModalOpen || !content) return null;
  return <DealModalView content={content} labelId="trial-nudge-title" onClose={() => setTrialModalOpen(false)} />;
}
