"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import { useCountdown } from "@/lib/deal";

// Black Friday reminder for every session after a user's first (not on phones): bottom right, dark like the
// announcement, so it stands out on the light dashboard. Closes itself after 30s.

const SNACKBAR_MS = 30_000;

export function BfSnackbar({
  onClaim,
  onClose,
}: {
  onClaim: () => void;
  onClose: () => void;
}) {
  const [paused, setPaused] = useState(false);
  const left = useRef(SNACKBAR_MS);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // Hovering or focusing it pauses the clock.
  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const t = setTimeout(() => closeRef.current(), left.current);
    return () => {
      clearTimeout(t);
      left.current -= Date.now() - started;
    };
  }, [paused]);

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="snackbar-in font-scope-dm fixed inset-x-3 bottom-3 z-[65] max-md:hidden overflow-hidden rounded-[20px] bg-[#0f0f0f] text-white shadow-[0_16px_40px_rgba(0,0,0,0.35)] md:inset-x-auto md:right-[92px] md:bottom-5 md:w-[390px]"
    >
      {/* Figma 59608:17227 */}
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center gap-2 pr-6">
          <span className="flex shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-b from-[#950054] to-[#4c012b] p-2.5">
            <img
              src="/assets/modals/gift.svg"
              alt=""
              aria-hidden
              className="size-7"
            />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-[18px] leading-6 font-medium sm:text-[20px]">
              Our biggest discount is live
            </p>
            <p className="text-[14px] leading-5 text-[#bababa]">
              Get up to 50% off this Cyber Monday
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <EndsIn />
          <button
            type="button"
            onClick={() => {
              onClose();
              onClaim();
            }}
            className="cursor-pointer rounded-full bg-[#f2f2f2] px-3 py-2.5 text-[14px] leading-5 font-medium whitespace-nowrap text-[#1b1b1b] transition hover:bg-white"
          >
            Claim Now
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        className="absolute top-3 right-3 flex size-7 cursor-pointer items-center justify-center rounded-full text-white transition hover:bg-white/10"
      >
        <X className="size-4" />
      </button>
      {/* Time left before it closes itself */}
      <span
        aria-hidden
        className="snackbar-timer absolute bottom-0 left-0 h-1 w-full origin-left rounded-full bg-[#fcb5dd]"
        style={{
          animationDuration: `${SNACKBAR_MS}ms`,
          animationPlayState: paused ? "paused" : "running",
        }}
      />
    </div>
  );
}

/** "Ends in" on a deep red pill with the live countdown. */
function EndsIn() {
  const { days, hours, minutes, seconds } = useCountdown();
  return (
    <span
      role="timer"
      aria-label={`Ends in ${days} days ${hours} hours ${minutes} minutes`}
      className="flex items-center gap-1.5 rounded-full bg-[#390505] px-3 py-2.5 text-[14px] leading-5 font-medium whitespace-nowrap text-[#ef6e70] tabular-nums"
    >
      <img
        src="/assets/modals/hourglass-red.svg"
        alt=""
        aria-hidden
        className="size-4"
      />
      Ends in {days}d {hours}h {minutes}m {seconds}s
    </span>
  );
}
