import { describe, expect, it } from "vitest";
import { adviseProgram } from "@/lib/advice";

describe("adviseProgram", () => {
  it("recommends Hyatt for Chase hotel goal when a Sapphire is held", () => {
    const a = adviseProgram({ programId: "chase-ur", balance: 100000, cardIds: ["chase-sapphire-reserve"] }, "hotels");
    expect(a.best?.option.key).toBe("transfer-hyatt");
    expect(a.baselineValue).toBe(2050);
  });

  it("locks transfers when only a Freedom card is held", () => {
    const a = adviseProgram({ programId: "chase-ur", balance: 100000, cardIds: ["chase-freedom-unlimited"] }, "hotels");
    expect(a.best?.unlocked).toBe(true);
    expect(a.best?.option.requiresCards).toBeUndefined();
    expect(a.notes.some((n) => n.includes("World of Hyatt"))).toBe(true);
  });

  it("falls back to easy redemption for small balances", () => {
    const a = adviseProgram({ programId: "amex-mr", balance: 8000, cardIds: ["amex-gold"] }, "premium_travel");
    expect(a.best?.option.effort).toBe("low");
  });

  it("flags poor-value redemptions and honors cpp overrides", () => {
    const a = adviseProgram({ programId: "amex-mr", balance: 50000, cardIds: ["amex-platinum"] }, "simple_cash", 1.5);
    expect(a.avoid.map((r) => r.option.key)).toContain("statement-credit");
    expect(a.baselineValue).toBe(750);
    expect(a.cppIsOverride).toBe(true);
  });
});
