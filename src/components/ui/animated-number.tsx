"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * A number that counts to its new value instead of jumping. When the value drops
 * (a bigger discount) it also gives a short pink pop, so switching to a cheaper
 * billing period feels like a win.
 */
export function AnimatedNumber({
  value,
  prefix = "",
  duration = 0.6,
  className,
}: {
  value: number;
  prefix?: string;
  duration?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const [pop, setPop] = useState(0);
  const from = useRef(value);

  useEffect(() => {
    const start = from.current;
    from.current = value;
    if (start === value) return;
    if (reduce) {
      setShown(value);
      return;
    }
    if (value < start) setPop((n) => n + 1);
    const controls = animate(start, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, duration, reduce]);

  return (
    <span className={cn("relative inline-block tabular-nums", className)}>
      {/* Screen readers get the final value once, not every frame. */}
      <span className="sr-only">
        {prefix}
        {value}
      </span>
      <span aria-hidden key={pop} className={cn("inline-block", pop > 0 && "price-pop")}>
        {prefix}
        {shown}
      </span>
    </span>
  );
}
