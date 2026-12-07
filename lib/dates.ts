import type { ISODate } from "@/types/hotel";

const pad = (n: number) => String(n).padStart(2, "0");

export function toISO(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromISO(iso: ISODate): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): ISODate {
  return toISO(new Date());
}

export function addDays(iso: ISODate, days: number): ISODate {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

/** Whole days from a to b (b - a). */
export function diffDays(a: ISODate, b: ISODate): number {
  return Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / 86_400_000);
}

export function range(start: ISODate, days: number): ISODate[] {
  return Array.from({ length: days }, (_, i) => addDays(start, i));
}

export function isWeekend(iso: ISODate): boolean {
  const day = fromISO(iso).getDay();
  return day === 5 || day === 6; // Fri & Sat nights
}

export function fmtDate(iso: ISODate, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return fromISO(iso).toLocaleDateString("en-US", opts);
}

export function fmtDateLong(iso: ISODate) {
  return fmtDate(iso, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

export function weekday(iso: ISODate) {
  return fmtDate(iso, { weekday: "short" });
}

export function startOfMonth(iso: ISODate): ISODate {
  return iso.slice(0, 8) + "01";
}

export function timeAgo(isoDateTime: string): string {
  const s = Math.max(0, (Date.now() - new Date(isoDateTime).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
