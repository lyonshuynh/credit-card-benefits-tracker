import type { BenefitCategory, BenefitDef, Frequency } from "./catalog/types";

export const PERIODS_PER_YEAR: Record<Frequency, number> = {
  monthly: 12,
  quarterly: 4,
  semiannual: 2,
  annual: 1,
  multiyear: 1,
  onetime: 1,
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface Period {
  index: number;
  label: string;
  start: Date; // inclusive
  end: Date; // inclusive (last day)
}

export function periodsFor(freq: Frequency, year: number): Period[] {
  const n = PERIODS_PER_YEAR[freq];
  const months = 12 / n;
  const out: Period[] = [];
  for (let i = 0; i < n; i++) {
    const start = new Date(Date.UTC(year, i * months, 1));
    const end = new Date(Date.UTC(year, (i + 1) * months, 0));
    let label: string;
    if (freq === "monthly") label = MONTHS[i];
    else if (freq === "quarterly") label = `Q${i + 1}`;
    else if (freq === "semiannual") label = i === 0 ? "Jan–Jun" : "Jul–Dec";
    else label = String(year);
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
  return b.periodAmounts?.[index] ?? b.amount;
}

/** A benefit as configured for one user's card. */
export interface ResolvedBenefit extends BenefitDef {
  included: boolean;
  custom: boolean;
}

export interface BenefitPeriodState {
  index: number;
  label: string;
  available: number;
  used: number;
  active: boolean;
  start: string;
  end: string;
}

export interface BenefitYearState {
  benefit: ResolvedBenefit;
  periods: BenefitPeriodState[];
  available: number;
  used: number;
  remaining: number;
}

/** usage[benefitKey][periodIndex] = dollars used */
export type UsageMap = Record<string, Record<number, number>>;

export function benefitYearState(b: ResolvedBenefit, year: number, usage: UsageMap): BenefitYearState {
  const periods = periodsFor(b.frequency, year).map((p) => {
    const active = periodActive(b, p);
    const available = active ? amountForPeriod(b, p.index) : 0;
    const used = usage[b.key]?.[p.index] ?? 0;
    return {
      index: p.index,
      label: p.label,
      available,
      used,
      active,
      start: p.start.toISOString().slice(0, 10),
      end: p.end.toISOString().slice(0, 10),
    };
  });
  const available = round(periods.reduce((s, p) => s + p.available, 0));
  const used = round(periods.reduce((s, p) => s + Math.min(p.used, p.available), 0));
  return { benefit: b, periods, available, used, remaining: round(Math.max(available - used, 0)) };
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
  benefitName: string;
  periodLabel: string;
  remaining: number;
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
      out.push({ benefitKey: s.benefit.key, benefitName: s.benefit.name, periodLabel: p.label, remaining, end: p.end, daysLeft });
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
