"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { CHOICES, MODALS, SECTIONS, VARIANTS, useVariants, type ArrivalModal, type SectionId } from "@/lib/variants";

// Pages you can jump between while testing.
const PAGES = [
  { href: "/", label: "Landing" },
  { href: "/waitlist", label: "Waitlist" },
  { href: "/dashboard", label: "Dashboard" },
];

// Subtle floating settings button for trying page variations while testing.
export default function VariantsPanel() {
  const { values, setVariant, choices, setChoice, reset } = useVariants();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // The dashboard has its own help buttons bottom-right, so settings moves to the top-right there.
  const onDashboard = pathname === "/dashboard";
  // The current page's section comes first.
  const currentSection: SectionId = onDashboard ? "dashboard" : "landing";
  const sections = [...SECTIONS].sort((a, b) => Number(b.id === currentSection) - Number(a.id === currentSection));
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
          className="max-h-[calc(100svh-80px)] w-[280px] overflow-y-auto rounded-2xl border border-white/10 bg-[#1b1b1b]/95 p-4 text-white shadow-2xl backdrop-blur"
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

          {sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={`settings-${section.id}`}
              className="mt-4 border-t border-white/10 pt-4 first-of-type:mt-0 first-of-type:border-t-0 first-of-type:pt-0"
            >
              <h3 id={`settings-${section.id}`} className="mb-3 text-[11px] font-semibold tracking-[0.08em] text-white/40 uppercase">
                {section.label}
              </h3>

              {CHOICES.filter((c) => c.section === section.id).map((c) => (
                <div key={c.id} className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{c.label}</p>
                    <p className="text-xs leading-4 text-white/50">{c.description}</p>
                  </div>
                  <div role="radiogroup" aria-label={c.label} className="flex shrink-0 rounded-full bg-white/10 p-0.5">
                    {c.options.map((o) => {
                      const selected = choices[c.id] === o.value;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setChoice(c.id, o.value)}
                          className={cn(
                            "cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition",
                            selected ? "bg-brand-pink text-white" : "text-white/60 hover:text-white",
                          )}
                        >
                          {o.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <ul className="flex flex-col gap-3">
                {VARIANTS.filter((v) => v.section === section.id).map((v) => {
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

              {section.id === "landing" && <ModalSettings onPreview={() => setOpen(false)} />}
            </section>
          ))}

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

function ModalSettings({ onPreview }: { onPreview: () => void }) {
  const { openModal, arrivalModal, setArrivalModal } = useVariants();
  return (
    <div className="mt-4">
      <p className="text-sm font-medium">First-session modals</p>
      <ul className="mt-2 flex flex-col gap-2">
        {MODALS.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-3">
            <span className="text-sm">{m.label}</span>
            <button
              type="button"
              onClick={() => {
                onPreview();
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
  );
}
