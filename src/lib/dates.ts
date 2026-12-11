export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Days in a month (non-leap year, so Feb has 28: anniversaries never start on Feb 29). */
export function daysInMonth(month: number): number {
  return new Date(Date.UTC(2023, month + 1, 0)).getUTCDate();
}

export interface MonthDay {
  month: number; // 0-11
  day: number; // 1-31
}

export const JAN_1: MonthDay = { month: 0, day: 1 };

/** "11-05" -> { month: 10, day: 5 }. Returns null for blank or invalid input. */
export function parseMmdd(s: string | null | undefined): MonthDay | null {
  const m = /^(\d{2})-(\d{2})$/.exec(s ?? "");
  if (!m) return null;
  const month = Number(m[1]) - 1;
  const day = Number(m[2]);
  if (month < 0 || month > 11 || day < 1 || day > daysInMonth(month)) return null;
  return { month, day };
}

export function formatMmdd(md: MonthDay): string {
  return `${String(md.month + 1).padStart(2, "0")}-${String(md.day).padStart(2, "0")}`;
}

export function isJan1(md: MonthDay): boolean {
  return md.month === 0 && md.day === 1;
}

/** A benefit that expires at the end of `end` resets the next day. Dec 31 -> Jan 1. */
export function startFromEnd(end: MonthDay): MonthDay {
  const d = new Date(Date.UTC(2023, end.month, end.day + 1));
  return { month: d.getUTCMonth(), day: d.getUTCDate() };
}

export function endFromStart(start: MonthDay): MonthDay {
  const d = new Date(Date.UTC(2023, start.month, start.day - 1));
  return { month: d.getUTCMonth(), day: d.getUTCDate() };
}

export function labelMd(md: MonthDay): string {
  return `${MONTH_NAMES[md.month]} ${md.day}`;
}

/** UTC date for (year, month + addMonths, day), clamping the day to the target month's length. */
export function addMonthsClamped(year: number, month: number, day: number, addMonths: number): Date {
  const first = new Date(Date.UTC(year, month + addMonths, 1));
  const dim = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(day, dim)));
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** "2026-11-05" -> "Nov 5, 2026" */
export function prettyDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}
