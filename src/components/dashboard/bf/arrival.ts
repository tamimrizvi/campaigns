// What a dashboard visit opens with. A user's first session gets the Black Friday announcement;
// every session after that gets the snackbar. "First" and "Returning" in settings force one.

export type ArrivalMode = "auto" | "first" | "returning" | "off";
export type Arrival = "intro" | "snackbar";

/** Set once per browser session to what that session opened with. */
const SESSION_KEY = (key: string) => `cs-bf-session-${key}`;
/** Remembered across sessions: this user has had their first session. */
const SEEN_KEY = (key: string) => `cs-bf-seen-${key}`;

/** What this session would open with, without claiming it. */
export function predictArrival(key: string, mode: ArrivalMode): Arrival | null {
  if (mode === "off") return null;
  if (mode === "first") return "intro";
  if (mode === "returning") return "snackbar";
  try {
    return localStorage.getItem(SEEN_KEY(key)) ? "snackbar" : "intro";
  } catch {
    return "intro";
  }
}

/** Claims this session's arrival surface; null when the session already had one. */
export function claimArrival(key: string, mode: ArrivalMode): Arrival | null {
  const kind = predictArrival(key, mode);
  if (!kind) return null;
  try {
    if (sessionStorage.getItem(SESSION_KEY(key))) return null;
    sessionStorage.setItem(SESSION_KEY(key), kind);
    localStorage.setItem(SEEN_KEY(key), "1");
  } catch {}
  return kind;
}

/** What this session opened with, if it has arrived yet. */
export function sessionArrival(key: string): Arrival | null {
  try {
    return sessionStorage.getItem(SESSION_KEY(key)) as Arrival | null;
  } catch {
    return null;
  }
}

/** Settings → Replay: start over from the user's first session. */
export function resetArrivals() {
  try {
    for (const k of Object.keys(sessionStorage))
      if (k.startsWith("cs-bf-session-")) sessionStorage.removeItem(k);
    for (const k of Object.keys(localStorage))
      if (k.startsWith("cs-bf-seen-")) localStorage.removeItem(k);
  } catch {}
}
