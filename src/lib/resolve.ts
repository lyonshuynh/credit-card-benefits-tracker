import { CUSTOM_CARD_ID, getCard } from "./catalog/cards";
import {
  benefitYearState,
  summarizeCard,
  type BenefitYearState,
  type CardYearSummary,
  type ResolvedBenefit,
  type UsageMap,
} from "./benefits";
import type { CardRow, UserData } from "./repo/types";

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

export interface CardYearView {
  card: UserCard;
  states: BenefitYearState[];
  summary: CardYearSummary;
}

export function resolveCard(row: CardRow, data: UserData): UserCard {
  const def = row.card_id === CUSTOM_CARD_ID ? undefined : getCard(row.card_id);
  const settingMap = new Map(data.settings.filter((s) => s.user_card_id === row.id).map((s) => [s.benefit_key, s]));

  const catalogBenefits: ResolvedBenefit[] = (def?.benefits ?? []).map((b) => {
    const s = settingMap.get(b.key);
    const override = s?.amount_override;
    return {
      ...b,
      amount: override ?? b.amount,
      periodAmounts: override != null ? undefined : b.periodAmounts,
      included: s?.included != null ? s.included : !b.defaultExcluded,
      custom: false,
    };
  });

  const customBenefits: ResolvedBenefit[] = data.customBenefits
    .filter((c) => c.user_card_id === row.id)
    .map((c) => {
      const s = settingMap.get(c.benefit_key);
      return {
        key: c.benefit_key,
        name: c.name,
        amount: s?.amount_override ?? c.amount,
        frequency: c.frequency,
        everyYears: c.frequency === "multiyear" ? 4 : undefined,
        category: c.category,
        description: c.description ?? undefined,
        included: s?.included != null ? s.included : true,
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

export function listUserCards(data: UserData): UserCard[] {
  return [...data.cards].sort((a, b) => a.id - b.id).map((r) => resolveCard(r, data));
}

export function usageMapFor(data: UserData, userCardId: number, year: number): UsageMap {
  const out: UsageMap = {};
  for (const u of data.usage) {
    if (u.user_card_id !== userCardId || u.year !== year) continue;
    (out[u.benefit_key] ??= {})[u.period] = u.amount;
  }
  return out;
}

export function cardYearViews(data: UserData, year: number): CardYearView[] {
  return listUserCards(data).map((card) => {
    const usage = usageMapFor(data, card.id, year);
    const states = card.benefits
      .map((b) => benefitYearState(b, year, usage))
      .filter((s) => s.periods.some((p) => p.active));
    return { card, states, summary: summarizeCard(states, card.annualFee) };
  });
}

export function programCppOverrides(data: UserData): Record<string, number> {
  return Object.fromEntries(
    data.programSettings.filter((r) => r.cpp != null && r.cpp > 0).map((r) => [r.program_id, r.cpp as number]),
  );
}
