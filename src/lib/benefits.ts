import type { BenefitCategory, BenefitDef, Frequency } from "./catalog/types";
import { addMonthsClamped, isJan1, isoDate, JAN_1, MONTH_NAMES, type MonthDay } from "./dates";

export const PERIODS_PER_YEAR: Record<Frequency, number> = {
  monthly: 12,
  quarterly: 4,
  semiannual: 2,
  annual: 1,
  multiyear: 1,
  onetime: 1,
};

export interface Period {
  index: number;
  label: string;
  start: Date; // inclusive
  end: Date; // inclusive (last day)
}

/**
 * First calendar year of the benefit year shown under `year`.
 * Calendar benefits: `year` itself. Benefit years that reset mid-year are shown under the calendar year
 * they mostly overlap: resets in Jan–Jun start in `year`, resets in Jul–Dec started in `year - 1`.
 * Example: resets Nov 5 -> the 2026 view covers Nov 5, 2025 – Nov 4, 2026.
 */
export function benefitYearStart(year: number, reset: MonthDay = JAN_1): number {
  return reset.month <= 5 ? year : year - 1;
}

export function periodsFor(freq: Frequency, year: number, reset: MonthDay = JAN_1): Period[] {
  const n = PERIODS_PER_YEAR[freq];
  const months = 12 / n;
  const startYear = benefitYearStart(year, reset);
  const calendar = isJan1(reset);
  const out: Period[] = [];
  for (let i = 0; i < n; i++) {
    const start = addMonthsClamped(startYear, reset.month, reset.day, i * months);
    const next = addMonthsClamped(startYear, reset.month, reset.day, (i + 1) * months);
    const end = new Date(next.getTime() - 86400000);
    let label: string;
    if (calendar) {
      if (freq === "monthly") label = MONTH_NAMES[i];
      else if (freq === "quarterly") label = `Q${i + 1}`;
      else if (freq === "semiannual") label = i === 0 ? "Jan–Jun" : "Jul–Dec";
      else label = String(year);
    } else {
      const short = (d: Date) => `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCDate()}`;
      label = n === 1 ? `ends ${short(end)}` : `${short(start)}–${short(end)}`;
    }
    out.push({ index: i, label, start, end });
  }
  return out;
}

function parseDate(s: string | undefined): Date | undefined {
  if (!s) return undefined;
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Whether the benefit exists at any point during the period. */
export function periodActive(b: BenefitDef, p: Period): boolean {
  const from = parseDate(b.validFrom);
  const until = parseDate(b.validUntil);
  if (from && p.end < from) return false;
  if (until && p.start > until) return false;
  return true;
}

export function amountForPeriod(b: BenefitDef, index: number): number {
  if (b.unit) return round(b.amount * b.unit.count);
  return b.periodAmounts?.[index] ?? b.amount;
}

/** A benefit as configured for one user's card. */
export interface ResolvedBenefit extends BenefitDef {
  included: boolean;
  custom: boolean;
  /** First day of the benefit year. Jan 1 = calendar year. */
  reset: MonthDay;
  /** Where `reset` came from, for display. */
  resetSource: "calendar" | "anniversary" | "custom" | "program";
  /** Anniversary-based benefit on a card with no anniversary set yet. */
  needsAnniversary?: boolean;
}

export interface BenefitPeriodState {
  index: number;
  label: string;
  available: number;
  used: number;
  /** What's stored: dollars, or units for counted benefits. */
  usedRaw: number;
  usedUnits?: number;
  active: boolean;
  start: string;
  end: string;
}

export interface BenefitYearState {
  benefit: ResolvedBenefit;
  year: number;
  start: string;
  end: string;
  periods: BenefitPeriodState[];
  available: number;
  used: number;
  remaining: number;
}

/** usage[benefitKey][periodIndex] = dollars used */
export type UsageMap = Record<string, Record<number, number>>;

export function benefitYearState(b: ResolvedBenefit, year: number, usage: UsageMap): BenefitYearState {
  const periods = periodsFor(b.frequency, year, b.reset).map((p) => {
    const active = periodActive(b, p);
    const available = active ? amountForPeriod(b, p.index) : 0;
    const raw = usage[b.key]?.[p.index] ?? 0;
    // Counted benefits store units used; convert to dollars at the current value per unit.
    const usedUnits = b.unit ? Math.min(raw, b.unit.count) : undefined;
    const used = b.unit ? round(usedUnits! * b.amount) : raw;
    return {
      index: p.index,
      label: p.label,
      available,
      used,
      usedRaw: raw,
      usedUnits,
      active,
      start: isoDate(p.start),
      end: isoDate(p.end),
    };
  });
  const available = round(periods.reduce((s, p) => s + p.available, 0));
  const used = round(periods.reduce((s, p) => s + Math.min(p.used, p.available), 0));
  return {
    benefit: b,
    year,
    start: periods[0].start,
    end: periods[periods.length - 1].end,
    periods,
    available,
    used,
    remaining: round(Math.max(available - used, 0)),
  };
}

export interface CardYearSummary {
  faceValue: number; // all active benefits
  includedValue: number; // benefits the user counts
  used: number; // used on included benefits
  remaining: number; // unused on included benefits
  annualFee: number;
  net: number; // used - fee
  byCategory: Record<string, { available: number; used: number }>;
}

export function summarizeCard(states: BenefitYearState[], annualFee: number): CardYearSummary {
  let faceValue = 0;
  let includedValue = 0;
  let used = 0;
  const byCategory: Record<string, { available: number; used: number }> = {};
  for (const s of states) {
    faceValue += s.available;
    if (!s.benefit.included) continue;
    includedValue += s.available;
    used += s.used;
    const cat = (byCategory[s.benefit.category] ??= { available: 0, used: 0 });
    cat.available += s.available;
    cat.used += s.used;
  }
  return {
    faceValue: round(faceValue),
    includedValue: round(includedValue),
    used: round(used),
    remaining: round(Math.max(includedValue - used, 0)),
    annualFee,
    net: round(used - annualFee),
    byCategory,
  };
}

export interface ExpiringItem {
  benefitKey: string;
  /** The dashboard year this period is filed under. */
  year: number;
  benefitName: string;
  periodLabel: string;
  periodIndex: number;
  available: number;
  used: number;
  remaining: number;
  /** Stored value meaning "fully used" (dollars, or the unit count). */
  fullRaw: number;
  /** Stored value before any change (dollars, or units). */
  usedRaw: number;
  unitsLeft?: number;
  unitLabel?: string;
  end: string;
  daysLeft: number;
}

/** Unused value in periods that contain `today`, soonest-ending first. */
export function expiringNow(states: BenefitYearState[], today: Date): ExpiringItem[] {
  const t = today.toISOString().slice(0, 10);
  const out: ExpiringItem[] = [];
  for (const s of states) {
    if (!s.benefit.included) continue;
    for (const p of s.periods) {
      if (!p.active || p.start > t || p.end < t) continue;
      const remaining = round(p.available - Math.min(p.used, p.available));
      if (remaining <= 0) continue;
      const end = new Date(p.end + "T00:00:00Z");
      const daysLeft = Math.round((end.getTime() - Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())) / 86400000);
      out.push({ benefitKey: s.benefit.key, year: s.year, benefitName: s.benefit.name, periodLabel: p.label, periodIndex: p.index, available: p.available, used: p.used, remaining,
        fullRaw: s.benefit.unit ? s.benefit.unit.count : p.available,
        usedRaw: p.usedRaw,
        unitsLeft: s.benefit.unit ? s.benefit.unit.count - (p.usedUnits ?? 0) : undefined,
        unitLabel: s.benefit.unit ? (s.benefit.unit.count - (p.usedUnits ?? 0) === 1 ? s.benefit.unit.singular : s.benefit.unit.plural) : undefined, end: p.end, daysLeft });
    }
  }
  return out.sort((a, b) => a.daysLeft - b.daysLeft || b.remaining - a.remaining);
}

export const CATEGORY_LABELS: Record<BenefitCategory, string> = {
  travel: "Travel",
  hotel: "Hotels",
  airline: "Airlines",
  dining: "Dining",
  rideshare: "Rideshare",
  entertainment: "Entertainment",
  shopping: "Shopping",
  wellness: "Wellness",
  membership: "Memberships",
  other: "Other",
};

export function round(n: number): number {
  return Math.round(n * 100) / 100;
}
