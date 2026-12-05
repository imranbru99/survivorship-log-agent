import { WINDOW_DAYS } from "./constants";

export function startOfDay(date: Date) {
  const copy = new Date(date.getTime());
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function addDays(date: Date, days: number) {
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  copy.setHours(12, 0, 0, 0);
  return copy;
}

export function daySpan(from: Date, to: Date) {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime();
  return Math.round(ms / 86_400_000);
}

export function sameDay(a: Date, b: Date) {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

/** A visit is near when the follow-up date is within 14 days of the clock. */
export function visitNear(visitOn: Date, clock = new Date()) {
  return Math.abs(daySpan(clock, visitOn)) <= WINDOW_DAYS;
}

export function classify(visitOn: Date, clock = new Date()) {
  const days = daySpan(clock, visitOn);
  const inWindow = Math.abs(days) <= WINDOW_DAYS;
  const kind: "near" | "later" | "earlier" = inWindow ? "near" : days > 0 ? "later" : "earlier";
  return { days, inWindow, kind };
}

export function shouldFile(status: string, visitOn: Date, clock = new Date()) {
  return status === "scheduled" && visitNear(visitOn, clock);
}

export function windowLabel(kind: "near" | "later" | "earlier", days: number) {
  if (kind === "near") {
    if (days === 0) return "Near · today";
    if (days > 0) return `Near · in ${days} day${days === 1 ? "" : "s"}`;
    const ago = Math.abs(days);
    return `Near · ${ago} day${ago === 1 ? "" : "s"} ago`;
  }
  if (kind === "later") return `Later · in ${days} days`;
  const ago = Math.abs(days);
  return `Outside · ${ago} days ago`;
}

export function noteHasUrgentWord(note: string) {
  const value = note.toLowerCase();
  return value.includes("fever") || value.includes("bleeding");
}
