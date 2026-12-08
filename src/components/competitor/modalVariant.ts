"use client";

import { useSyncExternalStore } from "react";

// Which design of the comparison modal the competitor pages open with. Picked in the settings
// panel and remembered in this browser.
export const COMPETITOR_MODALS = [
  { id: "split", label: "Side by side" },
  { id: "counter", label: "Side by side + team size" },
  { id: "scorecard", label: "Scorecard" },
  { id: "faceoff", label: "Price face-off" },
  { id: "checklist", label: "What they leave out" },
  { id: "ticket", label: "Black Friday pass" },
] as const;

export type CompetitorModalId = (typeof COMPETITOR_MODALS)[number]["id"];

// v2: the default changed to the team-size design, so earlier saved picks start over.
const KEY = "cs-competitor-modal-v2";
const DEFAULT: CompetitorModalId = "counter";
const listeners = new Set<() => void>();

function read(): CompetitorModalId {
  try {
    const saved = localStorage.getItem(KEY);
    if (COMPETITOR_MODALS.some((m) => m.id === saved))
      return saved as CompetitorModalId;
  } catch {}
  return DEFAULT;
}

export function setCompetitorModal(id: CompetitorModalId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {}
  listeners.forEach((l) => l());
}

export function useCompetitorModal(): CompetitorModalId {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => DEFAULT,
  );
}
