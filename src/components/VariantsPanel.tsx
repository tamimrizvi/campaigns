"use client";

import { useEffect, useRef, useState } from "react";
import { Settings2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { VARIANTS, useVariants } from "@/lib/variants";

// Subtle floating settings button for trying page variations while testing.
export default function VariantsPanel() {
  const { values, setVariant, reset } = useVariants();
  const [open, setOpen] = useState(false);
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
    <div ref={rootRef} className="fixed right-4 bottom-4 z-[60] flex flex-col items-end gap-2 font-sans">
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
