import { describe, expect, it } from "vitest";
import { memoryRepo } from "@/lib/repo/memory";
import { cardYearViews, programCppOverrides } from "@/lib/resolve";
import { addCard, setBenefitSetting, addCustomBenefit } from "@/lib/mutations";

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
    expect(v.summary.faceValue).toBe(524);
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
});
