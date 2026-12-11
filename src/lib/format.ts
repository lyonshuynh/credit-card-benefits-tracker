export function usd(n: number, cents = false): string {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
}

export function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.max(0, Math.min(100, (part / whole) * 100));
}

export const FREQUENCY_LABELS: Record<string, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  semiannual: "Semiannual",
  annual: "Annual",
  multiyear: "Every 4 years",
  onetime: "One-time",
};

export function yearFromParam(v: string | string[] | null | undefined): number {
  const now = new Date().getFullYear();
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n >= 2000 && n <= now + 1 ? n : now;
}
