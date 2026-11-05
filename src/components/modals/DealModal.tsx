"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useCountdown } from "@/lib/deal";
import type { ModalId } from "@/lib/variants";

const A = "/assets/modals";

// Where "Claim my deal" takes people (the plan cards).
const CTA_HREF = "#pricing";

export type BulletIcon = { src: string; name: string };
export type Bullet = { text: string; icons?: BulletIcon[] };

export const NETWORK_ICONS: BulletIcon[] = [
  { src: "/assets/hero/facebook.svg", name: "Facebook" },
  { src: "/assets/hero/instagram.svg", name: "Instagram" },
  { src: "/assets/hero/youtube.svg", name: "YouTube" },
];

const LANDING_BULLETS: Bullet[] = [
  { text: "Schedule to 12 platforms from one calendar", icons: NETWORK_ICONS },
  { text: "Use AI that knows your brand" },
  { text: "Your best posts repost themselves" },
];

export type ModalContent = {
  /** The two pills above the title. */
  badges?: [string, string];
  title: string;
  /** Pink line under the title; may contain white spans for mixed-colour copy. */
  subtitle: ReactNode;
  /** Smaller heading for longer copy (Figma uses 32px on the Last Chance modal). */
  compactTitle?: boolean;
  bullets: Bullet[];
  /** Push bullet icons to the right edge instead of right after the text. */
  iconsAtEnd?: boolean;
  countdownLabel: string;
  /** "after-cta": button then countdown. "before-cta": countdown then button. */
  countdownPosition: "after-cta" | "before-cta";
  /** Text link under the button that just closes the modal. */
  dismissLabel?: string;
  /** Button label; defaults to "Claim my deal". */
  ctaLabel?: string;
  /** Where the button goes; defaults to the plan cards. */
  ctaHref?: string;
  /** Run instead of following ctaHref (e.g. open the dashboard's upgrade modal). */
  onCta?: () => void;
  image: { src: string; alt: string; className: string };
};

const WOMAN_COFFEE = {
  src: `${A}/woman-coffee.png`,
  alt: "Smiling woman with a coffee mug surrounded by floating like and heart icons",
  // Same crop as Figma (zoomed in ~24%).
  className: "object-cover scale-[1.24] origin-[62%_30%]",
};

// The first-session modals from Figma ("Website Modal" frames).
export const MODAL_CONTENT: Record<ModalId, ModalContent> = {
  lowestPrice: {
    title: "Lowest price we’ve had.",
    subtitle: "Up to 50% off",
    bullets: LANDING_BULLETS,
    countdownLabel: "Offer ends in:",
    countdownPosition: "before-cta",
    dismissLabel: "I’ll look around first",
    image: WOMAN_COFFEE,
  },
  lastChance: {
    title: "Last Chance:",
    subtitle: (
      <>
        <span className="text-white">Save up to</span> <span className="sm:text-[40px]">50%</span>{" "}
        <span className="text-white">on</span> all plans
      </>
    ),
    compactTitle: true,
    bullets: LANDING_BULLETS,
    countdownLabel: "Offer ends in:",
    countdownPosition: "before-cta",
    dismissLabel: "I’ll look around first",
    image: WOMAN_COFFEE,
  },
};

export default function DealModal({ id, onClose }: { id: ModalId; onClose: () => void }) {
  return <DealModalView content={MODAL_CONTENT[id]} labelId={`modal-${id}-title`} onClose={onClose} />;
}

/** The modal shell; the dashboard's trial nudges reuse it with their own content. */
export function DealModalView({
  content: c,
  labelId,
  onClose,
  sheet = false,
}: {
  content: ModalContent;
  labelId: string;
  onClose: () => void;
  /** Show as a bottom sheet on phones (the dashboard's trial modals). */
  sheet?: boolean;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Focus the close button, lock page scroll, close on Escape, keep Tab inside the modal.
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [onClose]);

  const countdown = (
    <div className="flex w-full flex-col items-center gap-3 text-center">
      <p className="font-sans text-base leading-[18.5px] font-medium text-[#e3e3e3]">{c.countdownLabel}</p>
      <Countdown />
    </div>
  );

  const cta = (
    <div className="flex w-full flex-col items-center gap-1.5">
      <a
        href={c.ctaHref ?? CTA_HREF}
        onClick={(e) => {
          if (c.onCta) {
            e.preventDefault();
            c.onCta();
          }
          onClose();
        }}
        className="flex h-[55.625px] w-full items-center justify-center gap-3 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] font-sans text-lg font-medium tracking-[0.15px] text-white transition hover:brightness-110 sm:text-xl"
      >
        <img src={`${A}/gift.svg`} alt="" aria-hidden className="size-6" />
        {c.ctaLabel ?? "Claim my deal"}
      </a>
      {c.dismissLabel && (
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer text-sm leading-[21.7px] text-white/90 hover:text-white hover:underline"
        >
          {c.dismissLabel}
        </button>
      )}
    </div>
  );

  return (
    <div
      className={cn(
        "modal-backdrop fixed inset-0 z-[70] flex justify-center bg-black/60 backdrop-blur-[6px]",
        sheet ? "items-end md:items-center md:p-4" : "items-center p-4",
      )}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        className={cn(
          "modal-panel relative flex w-full max-w-[900px] flex-col-reverse overflow-x-hidden overflow-y-auto border border-[#303030] bg-[#0f0f0f] font-display text-white md:max-h-[calc(100svh-32px)] md:min-h-[540px] md:flex-row md:overflow-hidden md:rounded-[32px] md:border-b",
          sheet
            ? "sheet-panel max-h-[88svh] rounded-t-[24px] border-b-0 pb-[env(safe-area-inset-bottom)] md:pb-0"
            : "max-h-[calc(100svh-32px)] rounded-[24px]",
        )}
      >
        {/* Copy */}
        <div
          className={cn(
            "flex shrink-0 flex-col justify-center p-5 sm:p-7 md:w-[497px]",
            c.countdownPosition === "after-cta" ? "gap-6 md:gap-7" : "gap-5 md:gap-6",
          )}
        >
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5 font-sans text-xs font-semibold italic">
              <span className="rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5">
                {c.badges?.[0] ?? "Black Friday Offer"}
              </span>
              <span className="rounded-[10px] bg-gradient-to-r from-[#0099ff] to-[#034f82] px-2 py-1.5">
                {c.badges?.[1] ?? "On Every Plan"}
              </span>
            </div>
            <h2
              id={labelId}
              className={cn(
                "leading-[1.2] font-semibold tracking-[-0.48px] sm:leading-[48px]",
                c.compactTitle ? "text-[26px] sm:text-[32px]" : "text-[30px] sm:text-[40px]",
              )}
            >
              {c.title}
              <span className="block text-[#fcb5dd]">{c.subtitle}</span>
            </h2>
          </div>

          <ul className="flex flex-col gap-1.5 text-sm leading-[21.7px]">
            {c.bullets.map((b) => (
              <li key={b.text} className="flex items-center gap-3">
                <img src={`${A}/tick.svg`} alt="" aria-hidden className="w-3.5 shrink-0" />
                <span className={cn(c.iconsAtEnd && "flex-1")}>{b.text}</span>
                {b.icons && (
                  <span className="hidden shrink-0 items-center sm:flex">
                    {b.icons.map((n) => (
                      <span
                        key={n.name}
                        className="-mr-1.5 flex size-6 items-center justify-center rounded-full bg-[#424242] p-1 last:mr-0"
                      >
                        <img src={n.src} alt={n.name} className="size-4" />
                      </span>
                    ))}
                  </span>
                )}
              </li>
            ))}
          </ul>

          {c.countdownPosition === "before-cta" ? (
            <>
              {countdown}
              {cta}
            </>
          ) : (
            <>
              {cta}
              {countdown}
            </>
          )}
        </div>

        {/* Image */}
        {/* As a phone bottom sheet the photo is dropped so the copy and button fit on screen. */}
        <div
          className={cn(
            "relative h-[180px] shrink-0 overflow-hidden sm:h-[240px] md:h-auto md:flex-1",
            sheet && "hidden md:block",
          )}
        >
          <img src={c.image.src} alt={c.image.alt} className={cn("absolute inset-0 size-full", c.image.className)} />
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 flex cursor-pointer items-center justify-center rounded-full bg-[rgba(15,15,15,0.6)] p-1.5 transition hover:bg-[rgba(15,15,15,0.85)] md:top-[23px] md:right-[26px]"
        >
          <img src={`${A}/close.svg`} alt="" aria-hidden className="size-6" />
        </button>
      </div>
    </div>
  );
}

function Countdown() {
  const { days, hours, minutes, seconds } = useCountdown();
  const units = [
    { value: days, label: "days" },
    { value: hours, label: "hours" },
    { value: minutes, label: "mins" },
    { value: seconds, label: "secs" },
  ];
  return (
    <div className="flex w-full gap-2 px-0.5">
      {units.map((u) => (
        <div
          key={u.label}
          className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1 rounded-2xl bg-[#3e3e3e] bg-[linear-gradient(rgba(0,0,0,0.6),rgba(0,0,0,0.6))] px-2 py-3"
        >
          <span className="text-[32px] leading-none font-medium tabular-nums sm:text-[42px]">{u.value}</span>
          <span className="text-sm tracking-[0.42px] text-[#b3b1b1]">{u.label}</span>
        </div>
      ))}
    </div>
  );
}
