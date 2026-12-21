import type { MomentT, StageT } from "@/content/schema";

/*
 * Time helpers. Every function takes `now` explicitly so server render can
 * pass a fixed value and the client recomputes after mount (B-000e: never
 * call Date.now() inside SSR render output).
 */

export const IST = "Asia/Kolkata";
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export type StageStatus = "done" | "running" | "queued";

/** Wall-clock "now". Epoch time is zone-free; IST only matters when formatting. */
export const nowIST = (): Date => new Date();

export const toDate = (m: MomentT | string): Date => new Date(typeof m === "string" ? m : m.at);

function istParts(d: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: IST,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(d);
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    year: get("year"),
    month: Number(get("month")),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    period: get("dayPeriod").toUpperCase(),
  };
}

/** "30 Jan 2027" — month names fixed so ICU locale changes ("Sept") can't leak in. */
export function formatDateIN(m: MomentT | string | Date): string {
  const p = istParts(m instanceof Date ? m : toDate(m));
  return `${p.day} ${MONTHS[p.month - 1]} ${p.year}`;
}

/** "12:00 PM IST" */
export function formatTimeIN(m: MomentT | string | Date): string {
  const p = istParts(m instanceof Date ? m : toDate(m));
  return `${p.hour}:${p.minute} ${p.period} IST`;
}

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: IST,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** Run-log stamp "12:00:00" (24h IST); "--:--:--" for date-only moments — no invented time. */
export function formatLogClock(m: MomentT): string {
  return m.precision === "date" ? "--:--:--" : clock.format(toDate(m));
}

/** Date-only moments never print a time (D-016). */
export function formatMoment(m: MomentT): string {
  return m.precision === "date" ? formatDateIN(m) : `${formatDateIN(m)}, ${formatTimeIN(m)}`;
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** 11000 → "₹11,000"; 100000 → "₹1,00,000" (Indian grouping). */
export const formatINR = (amount: number): string => inr.format(amount);

/** Plain en-IN grouping without the symbol, for count-up digits. */
export const formatNumberIN = (n: number): string => new Intl.NumberFormat("en-IN").format(n);

/**
 * Pipeline status (PRD FR-2, FLOW §3).
 * - Range stage (start/end): queued → running → done.
 * - Open-ended stage (no start): running until `end`.
 * - Point stage, date precision: running for that whole IST day.
 * - Point stage, datetime precision: queued until the moment, then done.
 */
export function stageStatus(stage: Pick<StageT, "start" | "end">, now: Date): StageStatus {
  const t = now.getTime();
  const start = stage.start ? toDate(stage.start).getTime() : null;
  const end = stage.end ? toDate(stage.end).getTime() : null;

  if (start !== null && end !== null) {
    if (t < start) return "queued";
    return t <= end ? "running" : "done";
  }
  if (start === null && end !== null) return t <= end ? "running" : "done";
  if (start !== null && stage.start) {
    if (stage.start.precision === "date") {
      if (t < start) return "queued";
      return t < start + DAY_MS ? "running" : "done";
    }
    return t < start ? "queued" : "done";
  }
  return "queued";
}

export type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

export function countdownParts(target: MomentT | Date, now: Date): CountdownParts {
  const end = target instanceof Date ? target.getTime() : toDate(target).getTime();
  const diff = Math.max(0, end - now.getTime());
  const s = Math.floor(diff / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: diff === 0,
  };
}

export const pad2 = (n: number): string => String(n).padStart(2, "0");

/** True once problem statements are both released and present (FLOW §3). */
export const problemsUnlocked = (release: MomentT, count: number, now: Date): boolean =>
  count > 0 && now.getTime() >= toDate(release).getTime();
