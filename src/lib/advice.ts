import { getProgram } from "./catalog/programs";
import { getCard } from "./catalog/cards";
import type { Goal, RedemptionOption } from "./catalog/types";
import { round } from "./benefits";

export interface Holding {
  programId: string;
  balance: number;
  /** Catalog card ids the user holds that earn into this program. */
  cardIds: string[];
}

export interface RankedOption {
  option: RedemptionOption;
  unlocked: boolean;
  matchesGoal: boolean;
  valueLow: number;
  valueHigh: number;
}

export interface ProgramAdvice {
  programId: string;
  programName: string;
  unit: string;
  balance: number;
  cpp: number;
  cppIsOverride: boolean;
  baselineValue: number;
  best?: RankedOption;
  easiest?: RankedOption;
  avoid: RankedOption[];
  ranked: RankedOption[];
  notes: string[];
  tips: string[];
}

export const GOAL_LABELS: Record<Goal, string> = {
  premium_travel: "Business / first class flights",
  economy_travel: "Economy flights",
  hotels: "Hotel stays",
  simple_cash: "Keep it simple (cash or near-cash)",
};

/** Below this many points, transfer-based awards are usually hard to complete. */
export const SMALL_BALANCE = 15000;

export function adviseProgram(h: Holding, goal: Goal, cppOverride?: number | null): ProgramAdvice {
  const program = getProgram(h.programId);
  const cpp = cppOverride && cppOverride > 0 ? cppOverride : program.baselineCpp;
  const value = (c: number) => round((h.balance * c) / 100);

  const ranked: RankedOption[] = program.options
    .map((option) => ({
      option,
      unlocked: !option.requiresCards || option.requiresCards.some((id) => h.cardIds.includes(id)),
      matchesGoal: option.goals.includes(goal),
      valueLow: value(option.cppLow),
      valueHigh: value(option.cppHigh),
    }))
    .sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      if (a.matchesGoal !== b.matchesGoal) return a.matchesGoal ? -1 : 1;
      return mid(b.option) - mid(a.option);
    });

  const usable = ranked.filter((r) => r.unlocked);
  const notes: string[] = [];

  let best = usable.find((r) => r.matchesGoal) ?? usable[0];
  const easiest = [...usable]
    .filter((r) => r.option.effort === "low")
    .sort((a, b) => mid(b.option) - mid(a.option))[0];

  if (h.balance > 0 && h.balance < SMALL_BALANCE && best && best.option.effort === "high" && easiest) {
    notes.push(
      `With ${h.balance.toLocaleString()} ${program.unit}, most transfer awards are out of reach. Either keep earning or use the simplest option.`,
    );
    best = easiest;
  }

  const locked = ranked.filter((r) => !r.unlocked && r.matchesGoal);
  for (const r of locked) {
    notes.push(`"${r.option.name}" needs one of: ${r.option.requiresCards!.map((id) => getCard(id)?.name ?? id).join(" or ")}. Add that card to unlock it.`);
  }

  const avoid = ranked.filter((r) => r.option.cppHigh < 0.8);

  return {
    programId: program.id,
    programName: program.name,
    unit: program.unit,
    balance: h.balance,
    cpp,
    cppIsOverride: Boolean(cppOverride && cppOverride > 0),
    baselineValue: value(cpp),
    best,
    easiest: easiest && easiest !== best ? easiest : undefined,
    avoid,
    ranked,
    notes,
    tips: program.tips,
  };
}

function mid(o: RedemptionOption) {
  return (o.cppLow + o.cppHigh) / 2;
}
