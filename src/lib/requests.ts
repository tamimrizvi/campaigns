"use client";

import { useSyncExternalStore } from "react";

import { userKey, useVariants } from "./variants";

// Requests a member without billing access has sent their Super Admin (prototype: nothing is
// emailed). Kept per user you're viewing as, across reloads, so once they've asked, the top banner
// stays away and every Black Friday button reads "Request sent". Keys like "upgrade",
// "gate:inbox", "addon:listening", "limit:accounts". The settings panel's Replay clears them.

const STORE = "cs-member-requests";
/** Fired by the settings panel's Replay to start over. */
export const REQUESTS_RESET_EVENT = "cs-requests-reset";

const EMPTY = new Set<string>();
let sent: Set<string> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function load(): Set<string> {
  if (sent) return sent;
  try {
    sent = new Set(JSON.parse(localStorage.getItem(STORE) ?? "[]") as string[]);
  } catch {
    sent = new Set();
  }
  return sent;
}

function subscribe(l: () => void) {
  listeners.add(l);
  const reset = () => {
    sent = new Set();
    emit();
  };
  window.addEventListener(REQUESTS_RESET_EVENT, reset);
  return () => {
    listeners.delete(l);
    window.removeEventListener(REQUESTS_RESET_EVENT, reset);
  };
}

/** What this user has asked for, and a way to ask. `sent()` with no key: anything at all. */
export function useRequests() {
  const { user } = useVariants();
  const scope = `${userKey(user)}|`;
  const all = useSyncExternalStore(subscribe, load, () => EMPTY);
  return {
    sent: (key?: string) =>
      key ? all.has(scope + key) : [...all].some((k) => k.startsWith(scope)),
    send: (key: string) => {
      const next = new Set(load()).add(scope + key);
      sent = next;
      try {
        localStorage.setItem(STORE, JSON.stringify([...next]));
      } catch {}
      emit();
    },
  };
}
