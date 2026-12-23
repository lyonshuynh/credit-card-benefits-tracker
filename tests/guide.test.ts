import { describe, expect, it } from "vitest";
import { buildGuide, protectionTips } from "@/lib/guide";
import { CARDS } from "@/lib/catalog/cards";
import { EARNING } from "@/lib/catalog/earning";
import { resolveCard } from "@/lib/resolve";
import type { UserData } from "@/lib/repo/types";

const data = (ids: string[]): UserData => ({
  profile: { name: "", goal: "economy_travel" },
  cards: ids.map((card_id, i) => ({ id: i + 1, card_id, nickname: "", custom_name: null, fee_override: null, program_override: null, points_balance: 0, anniversary_mmdd: null })),
  settings: [],
  customBenefits: [],
  usage: [],
  programSettings: [],
});

const cards = (ids: string[]) => {
  const d = data(ids);
  return d.cards.map((r) => resolveCard(r, d));
};

describe("card guide", () => {
  it("has earning data for every catalog card", () => {
    for (const c of CARDS) expect(EARNING[c.id], c.id).toBeTruthy();
  });

  it("picks the highest return per category using point values", () => {
    const g = buildGuide(cards(["amex-gold", "chase-sapphire-reserve", "capital-one-venture-x", "marriott-brilliant"]), {});
    const by = Object.fromEntries(g.map((r) => [r.scenario.key, r]));
    expect(by.dining.best?.card.cardId).toBe("amex-gold"); // 4x * 2.0 = 8 beats CSR 3x * 2.05 = 6.15
    expect(by.dining.best?.pct).toBe(8);
    expect(by["hotels-portal"].best?.card.cardId).toBe("capital-one-venture-x"); // 10x * 1.85 = 18.5
    expect(by["flights-portal"].best?.card.cardId).toBe("chase-sapphire-reserve"); // 8x * 2.05
    // Marriott 6x at 0.75 = 4.5 vs CSR 4x direct at 2.05 = 8.2: CSR wins even at Marriott.
    expect(by["hotels-marriott"].best?.card.cardId).toBe("chase-sapphire-reserve");
    expect(by.everything.best?.card.cardId).toBe("capital-one-venture-x"); // 2x * 1.85
    expect(by.dining.runnerUp?.card.cardId).not.toBe("amex-gold");
  });

  it("honors the user's own point values", () => {
    const g = buildGuide(cards(["amex-gold", "chase-sapphire-reserve"]), { "amex-mr": 1.0 });
    expect(g.find((r) => r.scenario.key === "dining")!.best?.card.cardId).toBe("chase-sapphire-reserve");
  });

  it("only shows brand rows for cards you hold", () => {
    const keys = buildGuide(cards(["amex-gold"]), {}).map((r) => r.scenario.key);
    expect(keys).not.toContain("flights-delta");
    expect(keys).not.toContain("rent");
    expect(buildGuide(cards(["delta-reserve", "bilt-blue"]), {}).map((r) => r.scenario.key)).toEqual(expect.arrayContaining(["flights-delta", "rent"]));
  });

  it("finds protection-based picks from perks", () => {
    const t = protectionTips(cards(["chase-sapphire-preferred", "amex-gold"]));
    expect(t.find((x) => x.label.startsWith("Primary rental"))?.cards.map((c) => c.cardId)).toEqual(["chase-sapphire-preferred"]);
  });
});

describe("when to switch cards", () => {
  it("tells you to use the Delta card for checked bags when it isn't the points winner", () => {
    const g = buildGuide(cards(["amex-platinum", "delta-reserve"]), {});
    const row = g.find((r) => r.scenario.key === "flights-delta")!;
    expect(row.best?.card.cardId).toBe("amex-platinum");
    expect(row.instead?.card.cardId).toBe("delta-reserve");
    expect(row.instead?.when).toMatch(/bags/);
  });

  it("shows no switch note when the co-brand card already wins", () => {
    const g = buildGuide(cards(["delta-reserve"]), {});
    expect(g.find((r) => r.scenario.key === "flights-delta")!.instead).toBeUndefined();
  });
});
