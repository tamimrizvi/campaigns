/* eslint-disable @next/next/no-img-element */

// ContentStudio logo, assembled from the three Figma vectors (mark, glyph, wordmark).
// Each piece is positioned in % of the 194x38 frame, so the logo scales with its width.
const pieces = [
  {
    src: "/assets/navbar/logo-mark.svg",
    inset: "inset-[1.21%_81.39%_1.74%_0]",
  },
  {
    src: "/assets/navbar/logo-mark-glyph.svg",
    inset: "inset-[29.9%_84.55%_30.66%_3.51%]",
  },
  {
    src: "/assets/navbar/logo-wordmark.svg",
    inset: "inset-[28.95%_3.95%_28.95%_23.2%]",
  },
];

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`relative inline-block aspect-[194/38] w-[194px] ${className}`}
      aria-label="ContentStudio"
      role="img"
    >
      {pieces.map((p) => (
        <span key={p.src} className={`absolute ${p.inset}`}>
          <img alt="" src={p.src} className="block size-full" />
        </span>
      ))}
    </span>
  );
}
