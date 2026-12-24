export type Frequency =
  | "monthly"
  | "quarterly"
  | "semiannual"
  | "annual"
  | "multiyear"
  | "onetime";

export type BenefitCategory =
  | "travel"
  | "hotel"
  | "airline"
  | "dining"
  | "rideshare"
  | "entertainment"
  | "shopping"
  | "wellness"
  | "membership"
  | "other";

export interface BenefitDef {
  key: string;
  name: string;
  /** Dollar value per period. */
  amount: number;
  frequency: Frequency;
  /** Optional per-period amounts (overrides `amount`), e.g. Uber Cash with a bigger December. */
  periodAmounts?: number[];
  /** For multiyear benefits like Global Entry. */
  everyYears?: number;
  category: BenefitCategory;
  description?: string;
  enrollmentRequired?: boolean;
  /** Resets on the card anniversary rather than the calendar year. Tracked by calendar year in this app. */
  cardmemberYear?: boolean;
  /** ISO dates bounding when this benefit exists. */
  validFrom?: string;
  validUntil?: string;
  /** Not counted in totals unless the user opts in (spend-gated or multi-year benefits). */
  defaultExcluded?: boolean;
  /** Value is an estimate (certificates, bonus points) rather than a fixed statement credit. */
  estimatedValue?: boolean;
  /** You pay for this with another currency (e.g. Bilt Cash), so counting it would double count that currency. */
  fundedBy?: "bilt-cash";
  /**
   * Counted benefits (lounge visits, guest passes): `count` units per period, each worth `amount` dollars.
   * Usage for these is stored as units used, not dollars.
   */
  unit?: { singular: string; plural: string; count: number };
  /** Reset date when the benefit follows a program year rather than Jan 1, e.g. Delta's Medallion Year ("02-01"). */
  defaultReset?: { mmdd: string; label: string };
}

export interface CardDef {
  id: string;
  name: string;
  issuer: string;
  annualFee: number;
  programId: string;
  /** Short earning summary for display. */
  earning: string[];
  /** Non-dollar perks (lounge access, status) shown for reference only. */
  perks: string[];
  benefits: BenefitDef[];
  /** Date this card's data was last checked against public sources. */
  verifiedAt: string;
  sourceNote?: string;
}

export interface RedemptionOption {
  key: string;
  name: string;
  /** Typical cents-per-point range. */
  cppLow: number;
  cppHigh: number;
  effort: "low" | "medium" | "high";
  goals: Goal[];
  description: string;
  /** Requires a specific card in the program to unlock, e.g. Chase transfers need a Sapphire/Ink Preferred. */
  requiresCards?: string[];
}

export type Goal = "premium_travel" | "economy_travel" | "hotels" | "simple_cash";

export interface ProgramDef {
  id: string;
  name: string;
  unit: string;
  /** Default benchmark value in cents per point. */
  baselineCpp: number;
  baselineSource: string;
  options: RedemptionOption[];
  tips: string[];
}
