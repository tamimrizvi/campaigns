"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

// Floating segmented control at the bottom of the marketing pages: flips between the
// waitlist (homepage) and the standard deal landing page.
const OPTIONS = [
  { href: "/", label: "Waitlist", match: ["/", "/waitlist"] },
  { href: "/landing", label: "Standard", match: ["/landing"] },
];

export default function PageSwitch() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Page version"
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-[#1b1b1b]/90 p-1 font-sans shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur"
    >
      {OPTIONS.map((o) => {
        const current = o.match.includes(pathname);
        return (
          <Link
            key={o.href}
            href={o.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition",
              current
                ? "bg-white text-[#1b1b1b]"
                : "text-white/70 hover:text-white",
            )}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}
