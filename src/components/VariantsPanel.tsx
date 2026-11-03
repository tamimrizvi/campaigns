"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { MODALS, VARIANTS, useVariants, type ArrivalModal } from "@/lib/variants";

// Pages you can jump between while testing.
const PAGES = [
  { href: "/", label: "Landing" },
  { href: "/waitlist", label: "Waitlist" },
  { href: "/dashboard", label: "Dashboard" },
];

// Subtle floating settings button for trying page variations while testing.
export default function VariantsPanel() {
  const { values, setVariant, reset, openModal, arrivalModal, setArrivalModal } = useVariants();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // The dashboard has its own help buttons bottom-right, so settings moves to the top-right there.
  const onDashboard = pathname === "/dashboard";
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on Escape or a click outside the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "fixed right-4 z-[60] flex items-end gap-2 font-sans",
        onDashboard ? "top-4 flex-col-reverse" : "bottom-4 flex-col",
      )}
    >
      {open && (
        <div
          id="variants-panel"
          role="dialog"
          aria-label="Page variations"
          className="w-[280px] rounded-2xl border border-white/10 bg-[#1b1b1b]/95 p-4 text-white shadow-2xl backdrop-blur"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">Page variations</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="cursor-pointer rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <nav aria-label="Pages" className="mb-4 grid grid-cols-3 gap-1 rounded-full bg-white/10 p-1">
            {PAGES.map((p) => {
              const current = pathname === p.href;
              return (
                <Link
                  key={p.href}
                  href={p.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-full py-1 text-center text-xs font-medium transition",
                    current ? "bg-white text-[#1b1b1b]" : "text-white/70 hover:text-white",
                  )}
                >
                  {p.label}
                </Link>
              );
            })}
          </nav>

          <ul className="flex flex-col gap-3">
            {VARIANTS.map((v) => {
              const on = values[v.id];
              return (
                <li key={v.id} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{v.label}</p>
                    <p className="text-xs leading-4 text-white/50">{v.description}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={v.label}
                    onClick={() => setVariant(v.id, !on)}
                    className={cn(
                      "relative mt-0.5 h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors",
                      on ? "bg-brand-pink" : "bg-white/20",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform",
                        on && "translate-x-4",
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="text-sm font-semibold">First-session modals</p>
            <ul className="mt-2 flex flex-col gap-2">
              {MODALS.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3">
                  <span className="text-sm">{m.label}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openModal(m.id);
                    }}
                    className="shrink-0 cursor-pointer rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/80 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
                  >
                    Preview
                  </button>
                </li>
              ))}
            </ul>

            <label className="mt-3 flex items-center justify-between gap-3">
              <span>
                <span className="block text-sm font-medium">Show on arrival</span>
                <span className="block text-xs leading-4 text-white/50">Once per browser session, after 1.5s.</span>
              </span>
              <select
                value={arrivalModal}
                onChange={(e) => setArrivalModal(e.target.value as ArrivalModal)}
                className="max-w-[120px] shrink-0 cursor-pointer rounded-lg border border-white/15 bg-[#2a2a2a] px-2 py-1 text-xs text-white outline-none focus:border-white/40"
              >
                <option value="off">Off</option>
                {MODALS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={reset}
            className="mt-4 cursor-pointer text-xs text-white/50 underline-offset-2 hover:text-white hover:underline"
          >
            Reset to defaults
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Page variations"
        aria-expanded={open}
        aria-controls="variants-panel"
        className={cn(
          "flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#1b1b1b]/70 text-white/70 shadow-lg backdrop-blur transition hover:text-white hover:opacity-100",
          open ? "opacity-100" : "opacity-60",
        )}
      >
        <Settings2 className="size-[18px]" />
      </button>
    </div>
  );
}
