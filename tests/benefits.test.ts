import { describe, expect, it } from "vitest";
import { benefitYearState, expiringNow, periodsFor, summarizeCard, type ResolvedBenefit } from "@/lib/benefits";
import { CARDS } from "@/lib/catalog/cards";
import { PROGRAMS } from "@/lib/catalog/programs";
import { JAN_1 } from "@/lib/dates";
import type { BenefitDef } from "@/lib/catalog/types";

const rb = (d: BenefitDef, over: Partial<ResolvedBenefit> = {}): ResolvedBenefit => ({ ...d, included: true, custom: false, reset: JAN_1, resetSource: "calendar", ...over });

const b = (over: Partial<ResolvedBenefit>): ResolvedBenefit => ({
  key: "x",
  name: "X",
  amount: 10,
  frequency: "monthly",
  category: "dining",
  included: true,
  custom: false,
  reset: JAN_1,
  resetSource: "calendar",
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
    const s = benefitYearState(rb(uber), 2026, {});
    expect(s.available).toBe(200);
  });

  it("prorates benefits with end dates (Lyft through Sep 2027)", () => {
    const csr = CARDS.find((c) => c.id === "chase-sapphire-reserve")!;
    const lyft = rb(csr.benefits.find((x) => x.key === "lyft")!);
    expect(benefitYearState(lyft, 2027, {}).available).toBe(90);
    expect(benefitYearState(lyft, 2028, {}).available).toBe(0);
  });

  it("starts benefits mid-year (Airbnb Experiences from Oct 2026)", () => {
    const plat = CARDS.find((c) => c.id === "amex-platinum")!;
    const ab = rb(plat.benefits.find((x) => x.key === "airbnb-experiences")!);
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

describe("benefit years that don't follow the calendar", () => {
  const nov5 = { month: 10, day: 5 };

  it("files a Nov 5 reset under the calendar year it mostly overlaps", () => {
    const s = benefitYearState(b({ frequency: "annual", amount: 100, reset: nov5, resetSource: "anniversary" }), 2026, {});
    expect(s.start).toBe("2025-11-05");
    expect(s.end).toBe("2026-11-04");
    expect(s.periods[0].label).toBe("ends Nov 4");
  });

  it("files a Mar 1 reset under its starting year, ending on Feb 28/29", () => {
    const mar1 = { month: 2, day: 1 };
    expect(benefitYearState(b({ frequency: "annual", reset: mar1 }), 2027, {}).end).toBe("2028-02-29");
    expect(benefitYearState(b({ frequency: "annual", reset: mar1 }), 2026, {}).end).toBe("2027-02-28");
  });

  it("splits anniversary years into shifted sub-periods, clamping short months", () => {
    const jan31 = { month: 0, day: 31 };
    const p = periodsFor("monthly", 2026, jan31);
    expect(p[0].start.toISOString().slice(0, 10)).toBe("2026-01-31");
    expect(p[0].end.toISOString().slice(0, 10)).toBe("2026-02-27");
    expect(p[1].start.toISOString().slice(0, 10)).toBe("2026-02-28");
    expect(p[11].end.toISOString().slice(0, 10)).toBe("2027-01-30");
  });

  it("reports the real expiry in 'use before it resets'", () => {
    const s = benefitYearState(b({ frequency: "annual", amount: 100, reset: nov5 }), 2027, {});
    const items = expiringNow([s], new Date(Date.UTC(2026, 11, 10)));
    expect(items[0].end).toBe("2027-11-04");
    expect(items[0].year).toBe(2027);
  });
});

describe("perks and Bilt Cash redemptions", () => {
  it("groups catalog perks so every lounge perk lands under lounge access", async () => {
    const { classifyPerk } = await import("@/lib/perks");
    for (const c of CARDS) for (const p of c.perks) if (/lounge|priority pass|sky club/i.test(p)) expect(classifyPerk(p)).toBe("lounge");
    expect(classifyPerk("Hertz President's Circle status")).toBe("status");
    expect(classifyPerk("Cell phone protection (up to $800), trip cancellation")).toBe("protection");
  });

  it("keeps Bilt Cash redemptions out of totals by default", () => {
    for (const id of ["bilt-blue", "bilt-obsidian", "bilt-palladium"]) {
      const card = CARDS.find((c) => c.id === id)!;
      const funded = card.benefits.filter((x) => x.fundedBy === "bilt-cash");
      expect(funded.map((x) => x.key)).toContain("bc-blade");
      expect(funded.every((x) => x.defaultExcluded)).toBe(true);
    }
  });
});

describe("card art", () => {
  it("has a distinct colour for every catalog card", async () => {
    const { cardColor } = await import("@/lib/cardColors");
    const fallback = cardColor("not-a-card");
    for (const c of CARDS) expect(cardColor(c.id)).not.toBe(fallback);
  });
});
