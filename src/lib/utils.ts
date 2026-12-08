import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// shadcn/ui's class-name helper: joins conditional classes and lets later
// Tailwind classes override earlier ones (e.g. a `className` prop over defaults).
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * A dollar amount without the sign: whole when it is, with its cents when it isn't
 * (70 → "70", 72.5 → "72.50", 1195 → "1,195").
 */
export function cents(n: number) {
  const r = Math.round(n * 100) / 100;
  return r.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(r) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}
