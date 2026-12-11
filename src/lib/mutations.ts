import { CUSTOM_CARD_ID, getCard } from "./catalog/cards";
import { PROGRAMS } from "./catalog/programs";
import { PERIODS_PER_YEAR } from "./benefits";
import type { BenefitCategory, Frequency, Goal } from "./catalog/types";
import type { Repo } from "./repo/types";
import { formatMmdd, startFromEnd, daysInMonth } from "./dates";

export type FormState = { error?: string; ok?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const v = str(f, k);
  if (v === "") return null;
  const n = Number(v.replace(/[$,]/g, ""));
  return Number.isFinite(n) ? n : null;
};
/** Reads month/day selects named `${prefix}Month` / `${prefix}Day` holding an expiry (last) date, returns the reset "MM-DD". */
function resetFromEndFields(f: FormData, prefix: string): string | null | "invalid" {
  const m = str(f, `${prefix}Month`);
  const d = str(f, `${prefix}Day`);
  if (!m && !d) return null;
  const month = Number(m) - 1;
  const day = Number(d);
  if (!(month >= 0 && month <= 11) || !(day >= 1 && day <= daysInMonth(month))) return "invalid";
  return formatMmdd(startFromEnd({ month, day }));
}

const GOALS: Goal[] = ["premium_travel", "economy_travel", "hotels", "simple_cash"];
const FREQS = Object.keys(PERIODS_PER_YEAR) as Frequency[];
const CATS: BenefitCategory[] = ["travel", "hotel", "airline", "dining", "rideshare", "entertainment", "shopping", "wellness", "membership", "other"];

async function attempt(fn: () => Promise<FormState>): Promise<FormState> {
  try {
    return await fn();
  } catch (e) {
    return { error: (e as Error).message || "Something went wrong." };
  }
}

export const isGoal = (g: string | null | undefined): g is Goal => GOALS.includes(g as Goal);

export function updateProfile(repo: Repo, f: FormData) {
  return attempt(async () => {
    const goal = str(f, "goal");
    await repo.updateProfile({ name: str(f, "name"), goal: isGoal(goal) ? goal : "economy_travel" });
    return { ok: "Profile saved." };
  });
}

export function changePassword(repo: Repo, f: FormData) {
  return attempt(async () => {
    const next = str(f, "next");
    if (next.length < 10) return { error: "Use at least 10 characters." };
    if (next !== str(f, "confirm")) return { error: "Passwords don't match." };
    const r = await repo.changePassword(next);
    return r.error ? { error: r.error } : { ok: "Password changed." };
  });
}

export function addCard(repo: Repo, f: FormData) {
  return attempt(async () => {
    const cardId = str(f, "cardId");
    if (cardId !== CUSTOM_CARD_ID && !getCard(cardId)) return { error: "Pick a card." };
    const customName = str(f, "customName");
    const custom = cardId === CUSTOM_CARD_ID;
    if (custom && !customName) return { error: "Name your custom card." };
    await repo.insertCard({
      card_id: cardId,
      nickname: str(f, "nickname"),
      custom_name: custom ? customName : null,
      fee_override: custom ? num(f, "fee") ?? 0 : null,
      program_override: custom ? "custom" : null,
      points_balance: 0,
      anniversary_mmdd: null,
    });
    return { ok: "Card added." };
  });
}

export function updateCard(repo: Repo, f: FormData) {
  return attempt(async () => {
    const program = str(f, "programId");
    const anniversary = resetFromEndFields(f, "annivEnd");
    if (anniversary === "invalid") return { error: "Pick a valid anniversary month and day." };
    await repo.updateCard(Number(f.get("userCardId")), {
      anniversary_mmdd: anniversary,
      nickname: str(f, "nickname"),
      fee_override: num(f, "fee"),
      points_balance: Math.max(0, Math.round(num(f, "pointsBalance") ?? 0)),
      ...(PROGRAMS.some((p) => p.id === program) ? { program_override: program } : {}),
    });
    return { ok: "Saved." };
  });
}

export function removeCard(repo: Repo, f: FormData) {
  return attempt(async () => {
    await repo.deleteCard(Number(f.get("userCardId")));
    return { ok: "Card removed." };
  });
}

export function updatePoints(repo: Repo, f: FormData) {
  return attempt(async () => {
    await repo.updateCard(Number(f.get("userCardId")), {
      points_balance: Math.max(0, Math.round(num(f, "pointsBalance") ?? 0)),
    });
    return { ok: "Balance updated." };
  });
}

export function setBenefitSetting(repo: Repo, f: FormData) {
  return attempt(async () => {
    const amount = num(f, "amount");
    const mode = str(f, "resetMode");
    let reset: string | null = null;
    if (mode === "calendar") reset = "01-01";
    else if (mode === "custom") {
      const r = resetFromEndFields(f, "resetEnd");
      if (r === null || r === "invalid") return { error: "Pick the month and day this benefit expires." };
      reset = r;
    }
    await repo.upsertSetting({
      reset_mmdd: reset,
      user_card_id: Number(f.get("userCardId")),
      benefit_key: str(f, "benefitKey"),
      included: f.get("included") === "on",
      amount_override: amount != null && amount >= 0 ? amount : null,
    });
    return { ok: "Saved." };
  });
}

export function addCustomBenefit(repo: Repo, f: FormData) {
  return attempt(async () => {
    const name = str(f, "name");
    const amount = num(f, "amount");
    const frequency = str(f, "frequency") as Frequency;
    const category = str(f, "category") as BenefitCategory;
    if (!name || amount == null || amount < 0) return { error: "Name and a dollar amount are required." };
    if (!FREQS.includes(frequency)) return { error: "Pick a frequency." };
    await repo.insertCustomBenefit({
      user_card_id: Number(f.get("userCardId")),
      benefit_key: `custom-${Date.now().toString(36)}`,
      name,
      amount,
      frequency,
      category: CATS.includes(category) ? category : "other",
      description: str(f, "description") || null,
    });
    return { ok: "Benefit added." };
  });
}

export function deleteCustomBenefit(repo: Repo, f: FormData) {
  return attempt(async () => {
    await repo.deleteCustomBenefit(Number(f.get("userCardId")), str(f, "benefitKey"));
    return { ok: "Deleted." };
  });
}

export function setProgramCpp(repo: Repo, f: FormData) {
  return attempt(async () => {
    const programId = str(f, "programId");
    if (!PROGRAMS.some((p) => p.id === programId)) return { error: "Unknown program." };
    const cpp = num(f, "cpp");
    await repo.setProgramCpp(programId, cpp != null && cpp > 0 ? cpp : null);
    return { ok: "Saved." };
  });
}
