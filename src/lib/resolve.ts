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
import { JAN_1, parseMmdd, type MonthDay } from "./dates";
import type { BenefitDef } from "./catalog/types";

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
  /** First day of the card's anniversary benefit year, if set. */
  anniversary: MonthDay | null;
  /** The user's own photo of this card, if added. */
  image: string | null;
  benefits: ResolvedBenefit[];
}

function resolveReset(
  b: Pick<BenefitDef, "cardmemberYear" | "defaultReset">,
  override: string | null | undefined,
  anniversary: MonthDay | null,
): Pick<ResolvedBenefit, "reset" | "resetSource" | "needsAnniversary"> {
  const custom = parseMmdd(override);
  if (custom) return { reset: custom, resetSource: custom.month === 0 && custom.day === 1 ? "calendar" : "custom" };
  const program = parseMmdd(b.defaultReset?.mmdd);
  if (program) return { reset: program, resetSource: "program" };
  if (b.cardmemberYear) {
    if (anniversary) return { reset: anniversary, resetSource: "anniversary" };
    return { reset: JAN_1, resetSource: "calendar", needsAnniversary: true };
  }
  return { reset: JAN_1, resetSource: "calendar" };
}

export interface CardYearView {
  card: UserCard;
  states: BenefitYearState[];
  summary: CardYearSummary;
}

export function resolveCard(row: CardRow, data: UserData): UserCard {
  const def = row.card_id === CUSTOM_CARD_ID ? undefined : getCard(row.card_id);
  const anniversary = parseMmdd(row.anniversary_mmdd);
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
      ...resolveReset(b, s?.reset_mmdd, anniversary),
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
        ...resolveReset({}, s?.reset_mmdd, anniversary),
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
    anniversary,
    image: row.image_data ?? null,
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

/**
 * States for the benefit periods that contain `today`, whatever dashboard year they're filed under.
 * Used for "use before it resets", where anniversary-based benefits may belong to next year's view.
 */
export function currentPeriodStates(data: UserData, today: Date): { card: UserCard; states: BenefitYearState[] }[] {
  const y = today.getUTCFullYear();
  const t = today.toISOString().slice(0, 10);
  return listUserCards(data).map((card) => {
    const states: BenefitYearState[] = [];
    for (const b of card.benefits) {
      for (const year of [y - 1, y, y + 1]) {
        const s = benefitYearState(b, year, usageMapFor(data, card.id, year));
        if (s.start <= t && t <= s.end) {
          states.push(s);
          break;
        }
      }
    }
    return { card, states };
  });
}
