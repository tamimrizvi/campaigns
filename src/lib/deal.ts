"use client";

import { useEffect, useState } from "react";

// When the Black Friday deal ends. Change this to move every countdown on the page.
export const DEAL_END = new Date("2026-12-01T23:59:59Z");

export type Countdown = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

// Static values from the design, used for the server render so hydration matches.
const DESIGN_COUNTDOWN: Countdown = {
  days: "09",
  hours: "02",
  minutes: "21",
  seconds: "10",
};

const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");

function diff(target: Date): Countdown {
  const ms = Math.max(0, target.getTime() - Date.now());
  const s = Math.floor(ms / 1000);
  return {
    days: pad(Math.floor(s / 86400)),
    hours: pad(Math.floor((s % 86400) / 3600)),
    minutes: pad(Math.floor((s % 3600) / 60)),
    seconds: pad(s % 60),
  };
}

export function useCountdown(target: Date = DEAL_END): Countdown {
  const [value, setValue] = useState<Countdown>(DESIGN_COUNTDOWN);

  useEffect(() => {
    setValue(diff(target));
    const id = setInterval(() => setValue(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  return value;
}
