"use client";

import { StarsBackground } from "@/components/ui/stars";
import { useVariant } from "@/lib/variants";

// Wraps the hero content. With the "Hero stars" variation on, the content sits on a
// drifting star field (the hero's own gradient still shows through behind it).
export default function HeroBackdrop({
  children,
}: {
  children: React.ReactNode;
}) {
  const stars = useVariant("heroStars");
  const layout = "flex w-full flex-1 flex-col";

  if (!stars) return <div className={layout}>{children}</div>;

  return (
    <StarsBackground
      className={`${layout} size-auto bg-none`}
      speed={50}
      factor={0.05}
      // Fewer, dimmer stars than the component's defaults so the hero stays the focus.
      density={0.3}
      starColor="rgba(255, 255, 255, 0.45)"
      transition={{ stiffness: 50, damping: 20 }}
    >
      {children}
    </StarsBackground>
  );
}
