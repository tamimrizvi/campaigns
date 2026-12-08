"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink, Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils";
import { EMAILS, emailSrc } from "./list";

const WIDTHS = [
  { id: "desktop", label: "Desktop", width: 680 },
  { id: "mobile", label: "Mobile", width: 375 },
] as const;

const MODES = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
] as const;

// Each email carries its dark colours in a `prefers-color-scheme: dark` block, which normally
// follows the reader's system. To preview either mode here, that condition is switched on or off
// in the copy shown in the frame. The file itself is not changed.
const DARK_QUERY = /@media \(prefers-color-scheme: dark\)/g;

/** Lists the email designs and previews the picked one as its raw HTML, at desktop or phone width. */
export default function EmailGallery() {
  const [id, setId] = useState(EMAILS[0].id);
  const [size, setSize] = useState<(typeof WIDTHS)[number]["id"]>("desktop");
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("light");
  const [copied, setCopied] = useState(false);
  const [html, setHtml] = useState<{ id: string; text: string } | null>(null);
  const email = EMAILS.find((e) => e.id === id) ?? EMAILS[0];
  const width = WIDTHS.find((w) => w.id === size)!.width;
  const src = emailSrc(email.id);

  useEffect(() => {
    let live = true;
    fetch(src)
      .then((r) => r.text())
      .then((text) => live && setHtml({ id: email.id, text }));
    return () => {
      live = false;
    };
  }, [src, email.id]);
  const doc =
    html?.id === email.id
      ? html.text.replace(
          DARK_QUERY,
          mode === "dark" ? "@media all" : "@media not all",
        )
      : undefined;

  const copy = async () => {
    const html = await fetch(src).then((r) => r.text());
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="min-h-svh bg-[#f3f4f6] font-sans text-[#111827]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-8 md:flex-row md:px-8">
        <aside className="md:w-[280px] md:shrink-0">
          <h1 className="text-xl font-semibold">Email designs</h1>
          <p className="mt-1 text-sm text-[#6b7280]">
            Standalone HTML, ready for an email tool.
          </p>
          <ul className="mt-5 flex flex-col gap-2" aria-label="Emails">
            {EMAILS.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setId(e.id)}
                  aria-current={e.id === email.id ? "true" : undefined}
                  className={cn(
                    "w-full cursor-pointer rounded-xl border px-3.5 py-3 text-left transition",
                    e.id === email.id
                      ? "border-[#111827] bg-white shadow-sm"
                      : "border-transparent bg-white/60 hover:bg-white",
                  )}
                >
                  <span className="block text-[11px] font-medium tracking-wide text-[#6b7280] uppercase">
                    {e.kind}
                  </span>
                  <span className="block text-sm font-medium">{e.name}</span>
                  <span className="mt-0.5 block text-xs text-[#6b7280]">
                    {e.subject}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="min-w-0 flex-1" aria-label="Preview">
          <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4">
            <dl className="grid gap-1 text-sm">
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-[#6b7280]">Subject</dt>
                <dd className="font-medium">{email.subject}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-[#6b7280]">Preheader</dt>
                <dd>{email.preheader}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <div
                role="radiogroup"
                aria-label="Preview width"
                className="flex rounded-full bg-[#f3f4f6] p-1"
              >
                {WIDTHS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    role="radio"
                    aria-checked={size === w.id}
                    onClick={() => setSize(w.id)}
                    className={cn(
                      "cursor-pointer rounded-full px-3.5 py-1.5 text-sm transition",
                      size === w.id
                        ? "bg-white font-medium shadow-sm"
                        : "text-[#6b7280] hover:text-[#111827]",
                    )}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
              <div
                role="radiogroup"
                aria-label="Preview colour mode"
                className="flex rounded-full bg-[#f3f4f6] p-1"
              >
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={mode === m.id}
                    onClick={() => setMode(m.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition",
                      mode === m.id
                        ? "bg-white font-medium shadow-sm"
                        : "text-[#6b7280] hover:text-[#111827]",
                    )}
                  >
                    <m.Icon className="size-4" />
                    {m.label}
                  </button>
                ))}
              </div>
              <span className="flex-1" />
              <button
                type="button"
                onClick={copy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111827] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-black"
              >
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
                {copied ? "Copied" : "Copy HTML"}
              </button>
              <a
                href={src}
                download={`${email.id}.html`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d1d5db] px-3.5 py-2 text-sm font-medium transition hover:bg-[#f9fafb]"
              >
                <Download className="size-4" />
                Download
              </a>
              <a
                href={src}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d1d5db] px-3.5 py-2 text-sm font-medium transition hover:bg-[#f9fafb]"
              >
                <ExternalLink className="size-4" />
                Open
              </a>
            </div>
          </div>

          <div className="mt-4 flex justify-center overflow-x-auto rounded-2xl border border-[#e5e7eb] bg-[#e5e7eb] p-3 md:p-6">
            <iframe
              key={`${email.id}-${size}-${mode}`}
              title={`${email.name} preview`}
              srcDoc={doc}
              style={{ width, maxWidth: "100%" }}
              className={cn(
                "h-[80svh] rounded-xl border-0 shadow-sm",
                mode === "dark" ? "bg-[#070807]" : "bg-white",
              )}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
