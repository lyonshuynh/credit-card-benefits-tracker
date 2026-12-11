import "server-only";
import { db } from "./db";
import { CUSTOM_CARD_ID, getCard } from "./catalog/cards";
import type { BenefitCategory, Frequency } from "./catalog/types";
import {
  benefitYearState,
  summarizeCard,
  type BenefitYearState,
  type CardYearSummary,
  type ResolvedBenefit,
  type UsageMap,
} from "./benefits";

interface UserCardRow {
  id: number;
  user_id: number;
  card_id: string;
  nickname: string;
  custom_name: string | null;
  fee_override: number | null;
  program_override: string | null;
  points_balance: number;
}

export interface UserCard {
  id: number;
  cardId: string;
  displayName: string;
  catalogName: string;
  issuer: string;
  nickname: string;
  annualFee: number;
  catalogFee: number | null;
  programId: string;
  pointsBalance: number;
  earning: string[];
  perks: string[];
  verifiedAt?: string;
  sourceNote?: string;
  isCustom: boolean;
  benefits: ResolvedBenefit[];
}

export function listUserCards(userId: number): UserCard[] {
  const rows = db()
    .prepare("SELECT * FROM user_cards WHERE user_id = ? ORDER BY id")
    .all(userId) as UserCardRow[];
  return rows.map(resolveCard);
}

export function getUserCard(userId: number, userCardId: number): UserCard | null {
  const row = db()
    .prepare("SELECT * FROM user_cards WHERE id = ? AND user_id = ?")
    .get(userCardId, userId) as UserCardRow | undefined;
  return row ? resolveCard(row) : null;
}

/** Throws if the card doesn't belong to the user. Use in every mutation. */
export function assertOwnsCard(userId: number, userCardId: number) {
  const row = db().prepare("SELECT id FROM user_cards WHERE id = ? AND user_id = ?").get(userCardId, userId);
  if (!row) throw new Error("Card not found");
}

function resolveCard(row: UserCardRow): UserCard {
  const def = row.card_id === CUSTOM_CARD_ID ? undefined : getCard(row.card_id);
  const settings = db()
    .prepare("SELECT benefit_key, included, amount_override FROM benefit_settings WHERE user_card_id = ?")
    .all(row.id) as { benefit_key: string; included: number | null; amount_override: number | null }[];
  const settingMap = new Map(settings.map((s) => [s.benefit_key, s]));

  const catalogBenefits: ResolvedBenefit[] = (def?.benefits ?? []).map((b) => {
    const s = settingMap.get(b.key);
    const override = s?.amount_override;
    return {
      ...b,
      amount: override ?? b.amount,
      periodAmounts: override != null ? undefined : b.periodAmounts,
      included: s?.included != null ? Boolean(s.included) : !b.defaultExcluded,
      custom: false,
    };
  });

  const customRows = db()
    .prepare("SELECT * FROM custom_benefits WHERE user_card_id = ? ORDER BY id")
    .all(row.id) as {
    benefit_key: string;
    name: string;
    amount: number;
    frequency: Frequency;
    category: BenefitCategory;
    description: string | null;
  }[];
  const customBenefits: ResolvedBenefit[] = customRows.map((c) => {
    const s = settingMap.get(c.benefit_key);
    return {
      key: c.benefit_key,
      name: c.name,
      amount: s?.amount_override ?? c.amount,
      frequency: c.frequency,
      everyYears: c.frequency === "multiyear" ? 4 : undefined,
      category: c.category,
      description: c.description ?? undefined,
      included: s?.included != null ? Boolean(s.included) : true,
      custom: true,
    };
  });

  const catalogName = def?.name ?? row.custom_name ?? "Custom card";
  return {
    id: row.id,
    cardId: row.card_id,
    catalogName,
    displayName: row.nickname || catalogName,
    issuer: def?.issuer ?? "",
    nickname: row.nickname,
    annualFee: row.fee_override ?? def?.annualFee ?? 0,
    catalogFee: def?.annualFee ?? null,
    programId: row.program_override ?? def?.programId ?? "custom",
    pointsBalance: row.points_balance,
    earning: def?.earning ?? [],
    perks: def?.perks ?? [],
    verifiedAt: def?.verifiedAt,
    sourceNote: def?.sourceNote,
    isCustom: !def,
    benefits: [...catalogBenefits, ...customBenefits],
  };
}

export function usageFor(userCardIds: number[], year: number): Record<number, UsageMap> {
  const out: Record<number, UsageMap> = {};
  if (!userCardIds.length) return out;
  const placeholders = userCardIds.map(() => "?").join(",");
  const rows = db()
    .prepare(
      `SELECT user_card_id, benefit_key, period, amount FROM benefit_usage WHERE year = ? AND user_card_id IN (${placeholders})`,
    )
    .all(year, ...userCardIds) as { user_card_id: number; benefit_key: string; period: number; amount: number }[];
  for (const r of rows) {
    ((out[r.user_card_id] ??= {})[r.benefit_key] ??= {})[r.period] = r.amount;
  }
  return out;
}

export interface CardYearView {
  card: UserCard;
  states: BenefitYearState[];
  summary: CardYearSummary;
}

export function cardYearViews(userId: number, year: number): CardYearView[] {
  const cards = listUserCards(userId);
  const usage = usageFor(cards.map((c) => c.id), year);
  return cards.map((card) => {
    const states = card.benefits
      .map((b) => benefitYearState(b, year, usage[card.id] ?? {}))
      .filter((s) => s.periods.some((p) => p.active));
    return { card, states, summary: summarizeCard(states, card.annualFee) };
  });
}

export function programCppOverrides(userId: number): Record<string, number> {
  const rows = db().prepare("SELECT program_id, cpp FROM program_settings WHERE user_id = ?").all(userId) as {
    program_id: string;
    cpp: number | null;
  }[];
  return Object.fromEntries(rows.filter((r) => r.cpp != null).map((r) => [r.program_id, r.cpp as number]));
}
