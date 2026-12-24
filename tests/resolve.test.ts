import { describe, expect, it } from "vitest";
import { memoryRepo } from "@/lib/repo/memory";
import { cardYearViews, currentPeriodStates, programCppOverrides } from "@/lib/resolve";
import { addCard, setBenefitSetting, addCustomBenefit, updateCard } from "@/lib/mutations";

function fd(o: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
}

function store() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

describe("repo + resolve", () => {
  it("tracks usage, settings and custom benefits end to end", async () => {
    const repo = memoryRepo(store());
    await repo.signUp("a@example.com", "password1234", "A");
    expect((await addCard(repo, fd({ cardId: "amex-gold" })))?.ok).toBeTruthy();
    let data = await repo.loadAll();
    const id = data.cards[0].id;

    await repo.setUsage({ user_card_id: id, benefit_key: "uber-cash", year: 2026, period: 0, amount: 10 });
    await setBenefitSetting(repo, fd({ userCardId: String(id), benefitKey: "dunkin" })); // unchecked -> excluded
    await addCustomBenefit(repo, fd({ userCardId: String(id), name: "Retention credit", amount: "100", frequency: "annual", category: "other" }));
    await repo.setProgramCpp("amex-mr", 1.6);

    data = await repo.loadAll();
    const [v] = cardYearViews(data, 2026);
    expect(v.summary.used).toBe(10);
    // 120 uber + 120 dining + 100 resy + 100 custom; dunkin excluded
    expect(v.summary.includedValue).toBe(440);
    expect(v.summary.faceValue).toBe(774); // + $250 Venue Collection, excluded by default
    expect(programCppOverrides(data)).toEqual({ "amex-mr": 1.6 });
  });

  it("isolates users and rejects writes to cards they don't own", async () => {
    const s = store();
    const repo = memoryRepo(s);
    await repo.signUp("a@example.com", "password1234", "A");
    await addCard(repo, fd({ cardId: "amex-gold" }));
    const id = (await repo.loadAll()).cards[0].id;
    await repo.signOut();
    await repo.signUp("b@example.com", "password1234", "B");
    expect((await repo.loadAll()).cards).toHaveLength(0);
    await expect(repo.setUsage({ user_card_id: id, benefit_key: "x", year: 2026, period: 0, amount: 5 })).rejects.toThrow();
  });

  it("applies a card anniversary to anniversary-year benefits and per-benefit overrides", async () => {
    const repo = memoryRepo(store());
    await repo.signUp("a@example.com", "password1234", "A");
    await addCard(repo, fd({ cardId: "chase-sapphire-preferred" }));
    let data = await repo.loadAll();
    const id = data.cards[0].id;

    // Before an anniversary is set, the hotel credit falls back to the calendar year and is flagged.
    let hotel = cardYearViews(data, 2026)[0].states.find((s) => s.benefit.key === "hotel")!;
    expect(hotel.benefit.needsAnniversary).toBe(true);
    expect(hotel.end).toBe("2026-12-31");

    // "Expires 11/4" -> resets Nov 5.
    expect((await updateCard(repo, fd({ userCardId: String(id), nickname: "", pointsBalance: "0", annivEndMonth: "11", annivEndDay: "4" })))?.ok).toBeTruthy();
    data = await repo.loadAll();
    expect(data.cards[0].anniversary_mmdd).toBe("11-05");
    hotel = cardYearViews(data, 2026)[0].states.find((s) => s.benefit.key === "hotel")!;
    expect([hotel.start, hotel.end]).toEqual(["2025-11-05", "2026-11-04"]);

    // On Dec 10, 2026 the live period is the one ending Nov 4, 2027.
    const now = currentPeriodStates(data, new Date(Date.UTC(2026, 11, 10)))[0].states.find((s) => s.benefit.key === "hotel")!;
    expect(now.end).toBe("2027-11-04");

    // Override a calendar benefit to a custom expiry (Global Entry -> expires Jun 30).
    await setBenefitSetting(repo, fd({ userCardId: String(id), benefitKey: "global-entry", included: "on", resetMode: "custom", resetEndMonth: "6", resetEndDay: "30" }));
    data = await repo.loadAll();
    const ge = cardYearViews(data, 2026)[0].states.find((s) => s.benefit.key === "global-entry")!;
    expect([ge.start, ge.end, ge.benefit.resetSource]).toEqual(["2025-07-01", "2026-06-30", "custom"]);

    // Invalid dates are rejected.
    expect((await updateCard(repo, fd({ userCardId: String(id), annivEndMonth: "2", annivEndDay: "30" })))?.error).toBeTruthy();
  });
});

describe("counted benefits (Sky Club visits)", () => {
  it("values visits remaining and resets on the Medallion Year", async () => {
    const repo = memoryRepo(store());
    await repo.signUp("a@example.com", "password1234", "A");
    await addCard(repo, fd({ cardId: "delta-reserve" }));
    let data = await repo.loadAll();
    const id = data.cards[0].id;

    let visits = cardYearViews(data, 2026)[0].states.find((s) => s.benefit.key === "sky-club-visits")!;
    expect([visits.start, visits.end]).toEqual(["2026-02-01", "2027-01-31"]);
    expect(visits.available).toBe(750); // 15 x $50
    expect(visits.benefit.resetSource).toBe("program");

    // "11 visits remaining" -> 4 used, stored as units.
    await repo.setUsage({ user_card_id: id, benefit_key: "sky-club-visits", year: 2026, period: 0, amount: 4 });
    data = await repo.loadAll();
    visits = cardYearViews(data, 2026)[0].states.find((s) => s.benefit.key === "sky-club-visits")!;
    expect(visits.used).toBe(200);
    expect(visits.remaining).toBe(550);

    // Changing the value per visit re-values the same usage.
    await setBenefitSetting(repo, fd({ userCardId: String(id), benefitKey: "sky-club-visits", included: "on", amount: "40" }));
    data = await repo.loadAll();
    visits = cardYearViews(data, 2026)[0].states.find((s) => s.benefit.key === "sky-club-visits")!;
    expect([visits.available, visits.used]).toEqual([600, 160]);

    // Reset checklist on Dec 23, 2026: live period, 11 visits left, ticking stores the unit count.
    const now = currentPeriodStates(data, new Date(Date.UTC(2026, 11, 23)))[0].states;
    const { expiringNow } = await import("@/lib/benefits");
    const item = expiringNow(now, new Date(Date.UTC(2026, 11, 23))).find((i) => i.benefitKey === "sky-club-visits")!;
    expect([item.unitsLeft, item.fullRaw, item.usedRaw, item.end]).toEqual([11, 15, 4, "2027-01-31"]);
  });
});
