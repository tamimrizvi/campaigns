"use client";

import { useState } from "react";
import { BorderBeam } from "border-beam";
import { useVariant } from "@/lib/variants";

// Recolour the beam with the campaign pinks: brand-pink #b80068 (CTA) and #fcb5dd (the "50% OFF").
// The library's presets mix in purples, so its stroke (::after) and inner glow (::before) are replaced
// with gradients that ride the same spinning angle. {id} is filled in per instance by border-beam.
const CAMPAIGN_BEAM_CSS = `
[data-beam="{id}"][data-active]::after {
  padding: 1.5px;
  background: conic-gradient(from var(--beam-angle-{id}),
    transparent 0%, transparent 50%,
    rgba(184, 0, 104, 0.6) 58%, #fcb5dd 66%, #ffffff 68%, #fcb5dd 70%, rgba(184, 0, 104, 0.6) 76%,
    transparent 84%, transparent 100%);
  opacity: calc(var(--beam-opacity-{id}) * var(--beam-strength, 1));
}
[data-beam="{id}"][data-active]::before {
  background: conic-gradient(from var(--beam-angle-{id}),
    transparent 0%, transparent 52%,
    rgba(184, 0, 104, 0.55) 64%, rgba(252, 181, 221, 0.45) 68%, rgba(184, 0, 104, 0.55) 72%,
    transparent 84%, transparent 100%);
  box-shadow: none;
  opacity: calc(var(--beam-opacity-{id}) * 0.7 * var(--beam-strength, 1));
}
[data-beam="{id}"][data-active] [data-beam-bloom] {
  opacity: calc(var(--beam-opacity-{id}) * 0.5 * var(--beam-strength, 1));
}
`;

export default function WaitlistForm() {
  const beam = useVariant("waitlistBeam");
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const field = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // No backend yet: just confirm on the page.
        setJoined(true);
      }}
      className="flex w-full items-center justify-between gap-2 rounded-full border border-[#725264] bg-[rgba(252,181,221,0.1)] py-1.5 pr-1.5 pl-5 md:py-2.5 md:pr-2.5 md:pl-6"
    >
      <label htmlFor="waitlist-email" className="sr-only">
        Email address
      </label>
      <input
        id="waitlist-email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={joined}
        className="min-w-0 flex-1 bg-transparent font-sans text-base text-white outline-none placeholder:text-[#97a0a4] md:text-xl"
      />
      <button
        type="submit"
        disabled={joined}
        className="h-[46px] shrink-0 rounded-full bg-brand-pink bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%)] px-4 font-sans text-sm leading-[14px] font-medium tracking-[0.15px] whitespace-nowrap text-white transition hover:brightness-110 disabled:cursor-default disabled:hover:brightness-100 md:px-5"
      >
        {joined ? "You’re on the list" : "Join the Waitlist"}
      </button>
    </form>
  );

  return (
    <div className="flex w-full max-w-[653px] flex-col items-center gap-4">
      {beam ? (
        <BorderBeam
          size="md"
          colorVariant="candy"
          theme="dark"
          staticColors
          strength={1}
          duration={3}
          css={CAMPAIGN_BEAM_CSS}
          // Pill radius set explicitly: auto-detect reads Tailwind's rounded-full as ~16M px.
          borderRadius={34}
          className="w-full"
        >
          {field}
        </BorderBeam>
      ) : (
        field
      )}
      <p
        className="text-center font-sans text-base font-medium text-[#e3e3e3]"
        aria-live="polite"
      >
        {joined
          ? "Thanks! We’ll email you before the deal opens."
          : "Get early access to the discount before it runs out"}
      </p>
    </div>
  );
}
