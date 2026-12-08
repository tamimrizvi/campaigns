"use client";

import { useEffect, useSyncExternalStore } from "react";

import { DEFAULT_THEME } from "@/lib/themeDefault";

// The campaign's look. Black Friday is the build as it is; Cyber Monday re-colours what was
// magenta or pink to the neon lime theme (data-theme="flat-lime" in src/app/cyber.css). Picked in
// the settings panel and remembered in this browser.
export const THEMES = [
  { id: "black-friday", label: "Black Friday", swatch: ["#950054", "#fcb5dd"] },
  { id: "flat-lime", label: "Cyber Monday", swatch: ["#68ac01", "#e8f359"] },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

// A saved pick that is no longer on the list falls back to the default (see read()).
const KEY = "cs-campaign-theme-v3";
// What visitors get. It is also set on <html> in the layout, so the first paint is already lime.
const DEFAULT: ThemeId = DEFAULT_THEME;
// The build as it is, with no theme attribute at all.
const BASE: ThemeId = "black-friday";
const listeners = new Set<() => void>();

function read(): ThemeId {
  try {
    const saved = localStorage.getItem(KEY);
    if (THEMES.some((t) => t.id === saved)) return saved as ThemeId;
  } catch {}
  return DEFAULT;
}

export function setTheme(id: ThemeId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {}
  listeners.forEach((l) => l());
}

export function useTheme(): ThemeId {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => DEFAULT,
  );
}

/** Puts the chosen theme on <html>, where cyber.css looks for it. Renders nothing. */
export function ThemeHost() {
  const theme = useTheme();
  useEffect(() => {
    const root = document.documentElement;
    if (theme === BASE) delete root.dataset.theme;
    else root.dataset.theme = theme;
  }, [theme]);
  return null;
}
