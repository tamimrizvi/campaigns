"use client";

import { useEffect } from "react";

import { DealModalView, NETWORK_ICONS, type BulletIcon, type ModalContent } from "@/components/modals/DealModal";
import { ACTIVE_TRIALS, useChoice, useVariants, type UserPlan } from "@/lib/variants";

const A = "/assets/modals";

// Delay before the nudge appears; it shows once per browser session for each trial user.
const ARRIVAL_DELAY_MS = 1500;
const SHOWN_KEY = (plan: UserPlan) => `cs-trial-nudge-shown-${plan}`;

const AI_ICONS: BulletIcon[] = [
  { src: `${A}/openai-icon.svg`, name: "OpenAI" },
  { src: `${A}/claude-icon.svg`, name: "Claude" },
];

const WOMAN_ORANGE = {
  src: `${A}/woman-orange.jpg`,
  alt: "Smiling woman in an orange sweater with a coffee, surrounded by floating like and heart icons",
  className: "object-cover object-[50%_30%]",
};

const SHARED = {
  title: "Our lowest price yet.",
  compactTitle: true,
  iconsAtEnd: true,
  countdownLabel: "Offer ends in:",
  countdownPosition: "before-cta",
  ctaLabel: "Claim my deal",
  ctaHref: "/#pricing",
  dismissLabel: "I don’t want the deal",
  image: WOMAN_ORANGE,
} satisfies Partial<ModalContent>;

const PUBLISH_BULLET = {
  text: "Plan everything in one calendar & publish customized posts across 12 social networks",
  icons: NETWORK_ICONS,
};

// Black Friday nudge for users on an active trial: keep the plan they're trying, at the deal price.
const TRIAL_CONTENT: Partial<Record<UserPlan, ModalContent>> = {
  "trial-standard": {
    ...SHARED,
    badges: ["Black Friday offer", "On your Standard trial"],
    subtitle: "Keep Standard at 34% off",
    bullets: [
      PUBLISH_BULLET,
      { text: "Turn one idea into a month of posts with AI in minutes", icons: AI_ICONS },
      { text: "Get analytics you don’t need to decode and reports that practically write themselves" },
    ],
  },
  "trial-agency": {
    ...SHARED,
    badges: ["Black Friday offer", "On your Agency trial"],
    subtitle: "Agency Unlimited at 50% off",
    bullets: [
      PUBLISH_BULLET,
      { text: "Unlimited workspaces and users for every client you manage" },
      { text: "Approval workflows and one shared inbox across all your clients" },
    ],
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
