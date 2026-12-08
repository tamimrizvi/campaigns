"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useId, useRef, useState } from "react";

/**
 * Plan-card CTA on the waitlist page: clicking it slides open a tray under the
 * button with an email field. The button gains a close (×) that folds it back.
 */
export default function WaitlistCta({
  label,
  highlighted,
  gift,
  open,
  onOpenChange,
}: {
  label: string;
  highlighted?: boolean;
  /** Show the gift icon (deal periods only, as on the regular cards). */
  gift?: boolean;
  /** Controlled by the pricing section so only one card's tray is open at a time. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [joined, setJoined] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const trayId = useId();

  // Focus the field once the tray has started opening.
  useEffect(() => {
    if (!open || joined) return;
    const t = setTimeout(
      () => inputRef.current?.focus({ preventScroll: true }),
      200,
    );
    return () => clearTimeout(t);
  }, [open, joined]);

  return (
    <div
      className={`w-full rounded-[32px] transition-[background-color] duration-500 ease-out motion-reduce:transition-none ${
        open
          ? highlighted
            ? "bg-[#ce98b7]"
            : "bg-[#dcdcdc]"
          : "bg-transparent"
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={trayId}
        onClick={() => onOpenChange(!open)}
        className={`relative flex h-[55.625px] w-full items-center justify-center gap-3 rounded-full text-[20px] font-medium tracking-[0.15px] transition-all duration-300 ${open ? "pr-10" : "pr-0"} ${
          highlighted
            ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%),linear-gradient(#950054,#950054)] text-white hover:brightness-110"
            : "border border-[#c3c3c3] bg-[#e7e7e7] text-black hover:bg-[#dedede]"
        }`}
      >
        {gift && (
          <img
            src={
              highlighted
                ? "/assets/pricing/gift-white.svg"
                : "/assets/pricing/gift-dark.svg"
            }
            alt=""
            aria-hidden
            className="size-6"
          />
        )}
        {label}
        <img
          src="/assets/pricing/close-white.svg"
          alt=""
          aria-hidden
          className={`absolute right-5 size-6 transition-all duration-300 ease-out ${
            highlighted ? "" : "invert"
          } ${open ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"}`}
        />
        <span className="sr-only">{open ? " (close email field)" : ""}</span>
      </button>

      {/* Tray: grid-rows 0fr → 1fr animates to the content's natural height. */}
      <div
        id={trayId}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
        inert={!open}
      >
        <div className="overflow-hidden">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // No backend yet: just confirm in place.
              setJoined(true);
            }}
            className={`mx-1.5 mt-3 mb-1.5 flex items-center justify-between gap-2 rounded-full border border-[#725264] bg-white/60 py-2 pr-2.5 pl-4 transition-all duration-500 ease-out motion-reduce:transition-none ${
              open
                ? "translate-y-0 opacity-100 delay-100"
                : "-translate-y-3 opacity-0"
            }`}
          >
            <label htmlFor={`${trayId}-email`} className="sr-only">
              Email address
            </label>
            <input
              ref={inputRef}
              id={`${trayId}-email`}
              type="email"
              required
              autoComplete="email"
              placeholder={joined ? "You’re on the list" : "you@company.com"}
              disabled={joined}
              className="min-w-0 flex-1 bg-transparent text-[18px] text-black outline-none placeholder:text-[#8a6179] md:text-[20px]"
            />
            <button
              type="submit"
              disabled={joined}
              aria-label={joined ? "Joined" : "Join the waitlist"}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-pink bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%)] text-white transition hover:brightness-110"
            >
              {joined ? (
                <svg
                  viewBox="0 0 20 20"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path
                    d="M4.5 10.5l3.5 3.5 7.5-8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <img
                  src="/assets/pricing/arrow-forward.svg"
                  alt=""
                  aria-hidden
                  className="size-5 -rotate-90"
                />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
