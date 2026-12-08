"use client";

import Logo from "@/components/Logo";
import { useCountdown } from "@/lib/deal";

export default function Navbar({
  variant = "deal",
}: {
  variant?: "deal" | "waitlist";
}) {
  const { days, hours, minutes, seconds } = useCountdown();
  const units = [
    { value: days, label: "d" },
    { value: hours, label: "h" },
    { value: minutes, label: "m" },
    { value: seconds, label: "s" },
  ];

  return (
    <header className="drop-in fixed inset-x-0 top-4 z-50 px-3 md:px-8 xl:px-16">
      <nav className="relative mx-auto flex max-w-[1312px] items-center justify-between gap-3 rounded-full border border-ink-border bg-ink py-2 pr-2 pl-4 md:px-4 md:py-3">
        <a href="#" className="shrink-0">
          <Logo className="!w-[140px] md:!w-[194px]" />
        </a>

        <div className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-4 xl:flex">
          <p className="text-center text-base leading-5 font-medium whitespace-nowrap text-white">
            {variant === "waitlist" ? (
              <>
                Cyber Monday · Up to{" "}
                <strong className="font-bold">50% off on all plans</strong> ·
                Offer starts in
              </>
            ) : (
              <>
                Cyber Monday · Don&apos;t miss it · Up to{" "}
                <strong className="font-bold">50% off on all plans</strong>
              </>
            )}
          </p>
          <Timer units={units} />
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block xl:hidden">
            <Timer units={units} compact />
          </div>
          <a
            href="#pricing"
            data-claim="button"
            className="relative inline-flex h-10 shrink-0 items-center rounded-full bg-brand-pink bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%)] px-4 text-sm leading-[14px] font-medium tracking-[0.15px] text-white transition hover:brightness-110 md:h-[46px] md:px-5"
          >
            Claim my deal
            <span
              data-claim="badge"
              className="absolute top-[30px] left-1/2 hidden -translate-x-1/2 rounded-[10px] bg-gradient-to-r from-brand-blue to-brand-blue-dark px-2 py-1.5 text-xs leading-none font-semibold whitespace-nowrap text-white italic md:top-[34px] md:block"
            >
              50% OFF
            </span>
          </a>
        </div>
      </nav>
    </header>
  );
}

function Timer({
  units,
  compact = false,
}: {
  units: { value: string; label: string }[];
  compact?: boolean;
}) {
  return (
    <div
      className="flex items-center gap-1 px-0.5 font-medium"
      aria-label="Time left in the deal"
    >
      {units.map((u) => (
        <div
          key={u.label}
          className={`flex items-end justify-center gap-1 rounded-[10px] bg-black/60 ${compact ? "px-1.5 py-1.5" : "px-2 py-2.5"}`}
        >
          <span
            className={`tracking-[0.03em] text-white tabular-nums ${compact ? "text-base" : "text-xl"}`}
          >
            {u.value}
          </span>
          <span
            className={`tracking-[0.03em] text-[#b3b1b1] ${compact ? "text-sm" : "text-xl"}`}
          >
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
