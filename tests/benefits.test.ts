import { describe, expect, it } from "vitest";
import { benefitYearState, expiringNow, periodsFor, summarizeCard, type ResolvedBenefit } from "@/lib/benefits";
import { CARDS } from "@/lib/catalog/cards";
import { PROGRAMS } from "@/lib/catalog/programs";

const b = (over: Partial<ResolvedBenefit>): ResolvedBenefit => ({
  key: "x",
  name: "X",
  amount: 10,
  frequency: "monthly",
  category: "dining",
  included: true,
  custom: false,
  ...over,
});

describe("periods", () => {
  it("builds correct period counts and bounds", () => {
    expect(periodsFor("monthly", 2026)).toHaveLength(12);
    const q = periodsFor("quarterly", 2026);
    expect(q[1].start.toISOString().slice(0, 10)).toBe("2026-04-01");
    expect(q[1].end.toISOString().slice(0, 10)).toBe("2026-06-30");
    const h = periodsFor("semiannual", 2024);
    expect(h[1].end.toISOString().slice(0, 10)).toBe("2024-12-31");
  });
});

describe("benefitYearState", () => {
  it("sums monthly value and usage, capping overuse", () => {
    const s = benefitYearState(b({}), 2026, { x: { 0: 10, 1: 25 } });
    expect(s.available).toBe(120);
    expect(s.used).toBe(20);
    expect(s.remaining).toBe(100);
  });

  it("respects periodAmounts (Uber December bonus)", () => {
    const plat = CARDS.find((c) => c.id === "amex-platinum")!;
    const uber = plat.benefits.find((x) => x.key === "uber-cash")!;
    const s = benefitYearState({ ...uber, included: true, custom: false }, 2026, {});
    expect(s.available).toBe(200);
  });

  it("prorates benefits with end dates (Lyft through Sep 2027)", () => {
    const csr = CARDS.find((c) => c.id === "chase-sapphire-reserve")!;
    const lyft = { ...csr.benefits.find((x) => x.key === "lyft")!, included: true, custom: false };
    expect(benefitYearState(lyft, 2027, {}).available).toBe(90);
    expect(benefitYearState(lyft, 2028, {}).available).toBe(0);
  });

  it("starts benefits mid-year (Airbnb Experiences from Oct 2026)", () => {
    const plat = CARDS.find((c) => c.id === "amex-platinum")!;
    const ab = { ...plat.benefits.find((x) => x.key === "airbnb-experiences")!, included: true, custom: false };
    expect(benefitYearState(ab, 2025, {}).available).toBe(0);
    expect(benefitYearState(ab, 2026, {}).available).toBe(250);
  });
});

describe("summarizeCard", () => {
  it("excludes non-counted benefits from value but keeps face value", () => {
    const a = benefitYearState(b({ key: "a" }), 2026, { a: { 0: 10 } });
    const c = benefitYearState(b({ key: "c", amount: 100, frequency: "annual", included: false }), 2026, {});
    const sum = summarizeCard([a, c], 50);
    expect(sum.faceValue).toBe(220);
    expect(sum.includedValue).toBe(120);
    expect(sum.used).toBe(10);
    expect(sum.net).toBe(-40);
  });
});

describe("expiringNow", () => {
  it("lists unused value in the current period", () => {
    const s = benefitYearState(b({ amount: 25 }), 2026, { x: { 11: 5 } });
    const items = expiringNow([s], new Date(Date.UTC(2026, 11, 10)));
    expect(items).toHaveLength(1);
    expect(items[0].remaining).toBe(20);
    expect(items[0].daysLeft).toBe(21);
  });
});

describe("catalog integrity", () => {
  it("has unique keys, known programs and sane amounts", () => {
    const ids = new Set<string>();
    for (const c of CARDS) {
      expect(ids.has(c.id)).toBe(false);
      ids.add(c.id);
      expect(PROGRAMS.some((p) => p.id === c.programId)).toBe(true);
      const keys = new Set<string>();
      for (const x of c.benefits) {
        expect(keys.has(x.key)).toBe(false);
        keys.add(x.key);
        expect(x.amount).toBeGreaterThan(0);
        if (x.periodAmounts) expect(x.periodAmounts).toHaveLength(12);
      }
    }
  });
});
