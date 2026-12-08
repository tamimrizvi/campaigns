"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useCountdown } from "@/lib/deal";
import { useTheme } from "@/lib/theme";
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
  /** The pills above the title (one or two). */
  badges?: [string] | [string, string];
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
  /** Shown in place of the button, for people who can't act on it themselves (no billing access). */
  note?: ReactNode;
  image: { src: string; alt: string; className: string };
  /** Figma 59539:5722 layout: photo inset with rounded corners, single badge, smaller countdown. */
  inset?: boolean;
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
        <span className="text-white">Save up to</span>{" "}
        <span className="sm:text-[40px]">50%</span>{" "}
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

/** The Cyber Monday photo. Under the Cyber Monday theme every inset modal shows it. */
const CYBER_PHOTO = {
  src: `${A}/cyber-robot.webp`,
  alt: "A chrome robot taking a selfie at a desk, with floating stats: reach up 38%, 2,480 likes",
  className: "object-cover",
};

/**
 * The Cyber Monday first-session modal (Figma 60729:17265), shown in place of the ones above when
 * the Cyber Monday theme is on (see ModalHost). The inset layout, with its own words and photo;
 * the lime tag and button and the neon effect come from the theme (cyber.css).
 */
export const CYBER_MODAL: ModalContent = {
  badges: ["Cyber Monday"],
  title: "",
  // One line: white words either side of the lit discount.
  subtitle: (
    <>
      <span className="text-white">Up to</span> 50% off{" "}
      <span className="text-white">every plan.</span>
    </>
  ),
  bullets: [
    {
      text: "Plan a month of posts in one sitting, across 11 networks",
      icons: NETWORK_ICONS,
    },
    {
      text: "AI that writes in your brand’s voice, not a generic one",
      icons: [
        { src: `${A}/gemini-icon.svg`, name: "Gemini" },
        { src: `${A}/openai-icon.svg`, name: "OpenAI" },
      ],
    },
    { text: "Your best posts repost themselves on a schedule" },
  ],
  countdownLabel: "Offer ends in:",
  countdownPosition: "before-cta",
  image: CYBER_PHOTO,
  inset: true,
};

export default function DealModal({
  id,
  onClose,
}: {
  id: ModalId;
  onClose: () => void;
}) {
  return (
    <DealModalView
      content={MODAL_CONTENT[id]}
      labelId={`modal-${id}-title`}
      onClose={onClose}
    />
  );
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
  // Figma green: the dashboard's announcements keep their own words but take the campaign photo.
  const theme = useTheme();
  const image = theme === "flat-lime" && c.inset ? CYBER_PHOTO : c.image;

  // Focus the close button, lock page scroll, close on Escape, keep Tab inside the modal.
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items =
        dialogRef.current.querySelectorAll<HTMLElement>("a[href], button");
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
    <div
      className={cn(
        "flex w-full flex-col items-center text-center",
        c.inset ? "gap-2" : "gap-3",
      )}
    >
      <p
        className={cn(
          "leading-[18.5px] font-medium text-[#e3e3e3]",
          c.inset ? "text-sm" : "text-base",
        )}
      >
        {c.countdownLabel}
      </p>
      <Countdown small={c.inset} />
    </div>
  );

  const cta = c.note ? (
    <p className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-center text-[15px] leading-[22px] font-medium text-white">
      {c.note}
    </p>
  ) : (
    <div className="flex w-full flex-col items-center gap-1.5">
      <a
        href={c.ctaHref ?? CTA_HREF}
        data-deal-modal="button"
        onClick={(e) => {
          // Close first, so whatever onCta opens isn't reset by the close.
          if (c.onCta) e.preventDefault();
          onClose();
          c.onCta?.();
        }}
        className="flex h-[55.625px] w-full items-center justify-center gap-3 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-lg font-medium tracking-[0.15px] text-white transition hover:brightness-110 sm:text-xl"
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
          "modal-panel relative flex w-full max-w-[900px] flex-col-reverse overflow-x-hidden overflow-y-auto border border-[#303030] bg-[#0f0f0f] font-scope-dm text-white md:max-h-[calc(100svh-32px)] md:flex-row md:overflow-hidden md:rounded-[32px] md:border-b",
          !c.inset && "md:min-h-[540px]",
          sheet
            ? "sheet-panel max-h-[88svh] rounded-t-[24px] border-b-0 pb-[env(safe-area-inset-bottom)] md:pb-0"
            : "max-h-[calc(100svh-32px)] rounded-[24px]",
          // After the sheet classes, so its md:pb-0 doesn't drop the inset's bottom padding.
          c.inset && "md:p-4",
        )}
      >
        {/* Copy */}
        <div
          className={cn(
            "flex shrink-0 flex-col justify-center p-5 sm:p-7",
            c.inset
              ? "gap-5 md:min-w-0 md:flex-1 md:gap-6 md:p-4"
              : "md:w-[497px]",
            !c.inset &&
              (c.countdownPosition === "after-cta"
                ? "gap-6 md:gap-7"
                : "gap-5 md:gap-6"),
          )}
        >
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold italic">
              <span
                data-deal-modal="tag"
                className="rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5"
              >
                {c.badges?.[0] ?? "Cyber Monday Offer"}
              </span>
              {!(c.badges?.length === 1) && (
                <span className="rounded-[10px] bg-gradient-to-r from-[#0099ff] to-[#034f82] px-2 py-1.5">
                  {c.badges?.[1] ?? "On Every Plan"}
                </span>
              )}
            </div>
            <h2
              id={labelId}
              className={cn(
                "leading-[1.2] font-semibold",
                c.inset
                  ? "text-[24px] tracking-[-0.03em] sm:text-[32px] sm:leading-[40px]"
                  : "tracking-[-0.48px] sm:leading-[48px]",
                !c.inset &&
                  (c.compactTitle
                    ? "text-[26px] sm:text-[32px]"
                    : "text-[30px] sm:text-[40px]"),
              )}
            >
              {c.title}
              <span className="block text-[#fcb5dd]">{c.subtitle}</span>
            </h2>
          </div>

          <ul className="flex flex-col gap-1.5 text-sm leading-[21.7px]">
            {c.bullets.map((b) => (
              <li key={b.text} className="flex items-center gap-3">
                <img
                  src={`${A}/tick.svg`}
                  alt=""
                  aria-hidden
                  className="w-3.5 shrink-0"
                />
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
            "relative h-[180px] shrink-0 overflow-hidden sm:h-[240px] md:h-auto",
            c.inset ? "md:w-[368px] md:rounded-2xl" : "md:flex-1",
            sheet && "hidden md:block",
          )}
        >
          <img
            src={image.src}
            alt={image.alt}
            className={cn("absolute inset-0 size-full", image.className)}
          />
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={cn(
            "absolute top-4 right-4 flex cursor-pointer items-center justify-center rounded-full bg-[rgba(15,15,15,0.6)] p-1.5 transition hover:bg-[rgba(15,15,15,0.85)] md:top-[23px] md:right-[26px]",
            c.inset && "md:top-6 md:right-6",
          )}
        >
          <img src={`${A}/close.svg`} alt="" aria-hidden className="size-6" />
        </button>
      </div>
    </div>
  );
}

/** `compact`: the dashboard banner's shorter boxes. */
/** `light`: pale boxes for white modals (the paid upgrade modals). */
export function Countdown({
  small = false,
  compact = false,
  light = false,
  dense = false,
}: {
  small?: boolean;
  compact?: boolean;
  light?: boolean;
  /** Shorter boxes on short laptop screens (the paid upgrade modals). */
  dense?: boolean;
}) {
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
          className={cn(
            "flex min-w-0 flex-1 flex-col items-center justify-end rounded-2xl px-2",
            light
              ? "border border-[#ececf0] bg-[#f5f5f7] text-black"
              : "bg-[#3e3e3e] bg-[linear-gradient(rgba(0,0,0,0.6),rgba(0,0,0,0.6))]",
            compact ? "gap-0.5 py-2" : "gap-1 py-3",
            dense &&
              "[@media(max-height:920px)]:gap-0 [@media(max-height:920px)]:py-1",
          )}
        >
          <span
            className={cn(
              "leading-none font-medium tabular-nums",
              compact
                ? "text-[24px] sm:text-[28px]"
                : small
                  ? "text-[32px] sm:text-[36px]"
                  : "text-[32px] sm:text-[42px]",
              dense && "[@media(max-height:920px)]:text-[20px]",
            )}
          >
            {u.value}
          </span>
          <span
            className={cn(
              "tracking-[0.42px]",
              light ? "text-[#848484]" : "text-[#b3b1b1]",
              compact ? "text-xs" : "text-sm",
            )}
          >
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
