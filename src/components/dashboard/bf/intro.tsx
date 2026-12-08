import type { ReactNode } from "react";

import {
  NETWORK_ICONS,
  type BulletIcon,
  type ModalContent,
} from "@/components/modals/DealModal";
import { DEAL_END } from "@/lib/deal";
import { SUPER_ADMIN, type IntroCopy } from "./segments";

// Builds the first-session Black Friday announcement (Figma 59539:5722) from a segment's
// IntroCopy. Shared by trial users (TrialNudge) and paid users (BfSurfaces).

const AI_ICONS: BulletIcon[] = [
  { src: "/assets/modals/gemini-icon.svg", name: "Gemini" },
  { src: "/assets/modals/openai-icon.svg", name: "OpenAI" },
  { src: "/assets/modals/claude-icon.svg", name: "Claude" },
];

const PHOTO = {
  src: "/assets/modals/man-float.jpg",
  alt: "Man relaxing on a pool float in a sea of like, heart and comment icons",
  className: "object-cover object-[50%_40%]",
};

// In the final two days the first line says the offer is ending.
const LAST_CHANCE_MS = 2 * 24 * 60 * 60 * 1000;

/** "Up to [50% off] every plan.": white at 28px, bracketed words pink at 36px. */
function line2(text: string): ReactNode {
  return text.split(/\[(.*?)\]/).map((part, i) =>
    i % 2 === 0 ? (
      <span key={i} className="text-white sm:text-[28px]">
        {part}
      </span>
    ) : (
      <span key={i} className="sm:text-[36px]">
        {part}
      </span>
    ),
  );
}

/**
 * The foot of a member's announcement (no billing access, so no button): who to ask, by name.
 * Spans only: it sits inside the modal's note paragraph.
 */
export function AdminNote({ ask }: { ask: string }) {
  return (
    <span className="flex items-center gap-3 text-left">
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#950054] to-[#ee0086] text-[14px] font-semibold text-white"
      >
        {SUPER_ADMIN.initials}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-[15px] leading-[22px] font-medium text-white">
          Ask {SUPER_ADMIN.name} {ask}
        </span>
        <span className="text-[13px] leading-5 font-normal text-white/60">
          Super Admin · manages your workspace’s plan
        </span>
      </span>
    </span>
  );
}

/** `note`: shown in place of the button (members without billing access, who ask their admin). */
export function introContent(
  intro: IntroCopy,
  onCta?: () => void,
  note?: ReactNode,
): ModalContent {
  const lastChance = DEAL_END.getTime() - Date.now() < LAST_CHANCE_MS;
  return {
    badges: ["Cyber Monday offer"],
    title: lastChance
      ? "Our best offer of the year ends soon."
      : "Our best offer of the year is live.",
    subtitle: line2(intro.line2),
    bullets: intro.bullets.map((b) => ({
      text: b.text,
      icons:
        b.icons === "networks"
          ? NETWORK_ICONS
          : b.icons === "ai"
            ? AI_ICONS
            : undefined,
    })),
    countdownLabel: "Offer ends in:",
    countdownPosition: "before-cta",
    ctaLabel: intro.cta,
    onCta,
    note,
    image: PHOTO,
    inset: true,
  };
}
