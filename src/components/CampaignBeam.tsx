"use client";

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

/** Wraps a pill-shaped element in the campaign-pink border beam, when the "waitlistBeam" setting is on. */
export default function CampaignBeam({
  children,
  radius,
  className,
}: {
  children: React.ReactNode;
  /** Pill radius in px (auto-detect reads Tailwind's rounded-full as ~16M px). */
  radius: number;
  className?: string;
}) {
  const beam = useVariant("waitlistBeam");
  if (!beam) return <div className={className}>{children}</div>;
  return (
    <BorderBeam
      size="md"
      colorVariant="candy"
      theme="dark"
      staticColors
      strength={1}
      duration={3}
      css={CAMPAIGN_BEAM_CSS}
      borderRadius={radius}
      className={className}
    >
      {children}
    </BorderBeam>
  );
}
