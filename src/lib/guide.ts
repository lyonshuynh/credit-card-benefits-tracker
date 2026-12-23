import { EARNING, type EarnCat } from "./catalog/earning";
import { getProgram } from "./catalog/programs";
import type { UserCard } from "./resolve";
import type { BenefitCategory } from "./catalog/types";
import { round } from "./benefits";

export interface Scenario {
  key: string;
  label: string;
  /** Earning categories that apply, most specific first. */
  cats: EarnCat[];
  /** Only shown when one of the user's cards has one of these categories. */
  onlyIf?: EarnCat[];
  hint?: string;
  /** When the best card by points isn't always the right one: shown if the user holds one of `cardIds`. */
  instead?: { cardIds: string[]; when: string };
}

export const SCENARIOS: Scenario[] = [
  { key: "dining", label: "Dining out", cats: ["dining", "everything"] },
  { key: "groceries", label: "Groceries", cats: ["groceries", "everything"], hint: "Supermarkets; warehouse clubs and superstores usually don't count." },
  { key: "gas", label: "Gas and EV charging", cats: ["gas", "everything"] },
  {
    key: "flights-delta",
    label: "Delta flights",
    cats: ["flights-delta", "flights", "everything"],
    onlyIf: ["flights-delta"],
    instead: {
      cardIds: ["delta-reserve"],
      when:
        "you're checking bags and don't already get them free through Medallion status. Some of Delta's terms tie the free first bag (and second bag on domestic flights) to tickets booked with the card, so it's the safe choice, and a round-trip bag fee usually outweighs the extra points on a domestic fare. Booking with the Reserve also opens Centurion and Escape lounges when flying Delta.",
    },
  },
  {
    key: "flights-frontier",
    label: "Frontier flights",
    cats: ["flights-frontier", "flights", "everything"],
    onlyIf: ["flights-frontier"],
    instead: {
      cardIds: ["frontier-world-mastercard"],
      when: "you're close to the $2,500 card-year spend for the $100 flight voucher, or chasing Frontier status points from card spend.",
    },
  },
  { key: "flights", label: "Flights booked with the airline", cats: ["flights", "other-travel", "everything"] },
  { key: "flights-portal", label: "Flights booked through a card's travel site", cats: ["flights-portal", "flights", "other-travel", "everything"], hint: "Portal fares can differ from the airline's own price; compare first." },
  {
    key: "hotels-marriott",
    label: "Marriott stays",
    cats: ["hotels-marriott", "hotels", "other-travel", "everything"],
    onlyIf: ["hotels-marriott"],
    instead: {
      cardIds: ["marriott-brilliant", "marriott-bevy", "marriott-business-amex", "marriott-boundless", "marriott-bountiful", "marriott-bold"],
      when: "you're working toward a Bevy or Bountiful free night ($15k spend) or the Boundless Gold status threshold, where every dollar on the Marriott card counts.",
    },
  },
  { key: "hotels", label: "Hotels booked directly", cats: ["hotels", "other-travel", "everything"] },
  { key: "hotels-portal", label: "Hotels booked through a card's travel site", cats: ["hotels-portal", "hotels", "other-travel", "everything"], hint: "Portal bookings usually don't earn hotel loyalty points or elite perks." },
  { key: "car-rental", label: "Car rentals", cats: ["car-rental-portal", "car-rental", "other-travel", "everything"] },
  { key: "rideshare", label: "Rideshare", cats: ["rideshare", "other-travel", "everything"], hint: "Rates differ between Lyft and Uber. Use up Uber or Lyft credits first (below)." },
  { key: "other-travel", label: "Trains, parking, tolls, cruises", cats: ["other-travel", "everything"] },
  { key: "streaming", label: "Streaming subscriptions", cats: ["streaming", "everything"] },
  { key: "drugstores", label: "Drugstores", cats: ["drugstores", "everything"] },
  { key: "rent", label: "Rent or mortgage", cats: ["rent"], onlyIf: ["rent"], hint: "Most cards charge a fee or can't be used for rent; Bilt can." },
  { key: "everything", label: "Everything else", cats: ["everything"] },
];

export interface Pick {
  card: UserCard;
  x: number;
  cpp: number;
  /** Estimated return in cents per dollar (= percent back). */
  pct: number;
  note?: string;
  cat: EarnCat;
}

export interface GuideRow {
  scenario: Scenario;
  best?: Pick;
  runnerUp?: Pick;
  /** The user's card to switch to in the situation described by `scenario.instead`, if it isn't already the best. */
  instead?: { card: UserCard; when: string };
}

export function cppFor(card: UserCard, overrides: Record<string, number>): number {
  return overrides[card.programId] ?? getProgram(card.programId).baselineCpp;
}

function pickFor(card: UserCard, s: Scenario, overrides: Record<string, number>): Pick | undefined {
  const rates = EARNING[card.cardId] ?? [{ cat: "everything" as EarnCat, x: 1 }];
  const cpp = cppFor(card, overrides);
  let best: Pick | undefined;
  for (const r of rates) {
    if (!s.cats.includes(r.cat)) continue;
    const pct = round(r.x * cpp);
    if (!best || pct > best.pct) best = { card, x: r.x, cpp, pct, note: r.note, cat: r.cat };
  }
  return best;
}

/** Best and second-best card for each kind of spending, by multiplier × point value. */
export function buildGuide(cards: UserCard[], overrides: Record<string, number>): GuideRow[] {
  const held = new Set(cards.flatMap((c) => (EARNING[c.cardId] ?? []).map((r) => r.cat)));
  return SCENARIOS.filter((s) => !s.onlyIf || s.onlyIf.some((c) => held.has(c))).map((scenario) => {
    const picks = cards
      .map((c) => pickFor(c, scenario, overrides))
      .filter((p): p is Pick => Boolean(p))
      .sort((a, b) => b.pct - a.pct || b.x - a.x);
    const best = picks[0];
    // Runner-up must be a different card (and not just a duplicate of the same product).
    const runnerUp = picks.find((p) => p.card.cardId !== best?.card.cardId);
    const alt = scenario.instead && cards.find((c) => scenario.instead!.cardIds.includes(c.cardId));
    const instead = alt && alt.cardId !== best?.card.cardId ? { card: alt, when: scenario.instead!.when } : undefined;
    return { scenario, best, runnerUp, instead };
  });
}

export interface CreditTip {
  card: UserCard;
  name: string;
  category: BenefitCategory;
  description?: string;
  fundedByBiltCash: boolean;
}

/** Merchant-specific credits: "pay for X with card Y" reminders, from benefits the user counts. */
export function creditTips(cards: UserCard[]): CreditTip[] {
  const out: CreditTip[] = [];
  for (const card of cards)
    for (const b of card.benefits) {
      if (!b.included || b.frequency === "multiyear" || b.estimatedValue) continue;
      out.push({ card, name: b.name, category: b.category, description: b.description, fundedByBiltCash: b.fundedBy === "bilt-cash" });
    }
  return out;
}

export interface ProtectionTip {
  label: string;
  cards: UserCard[];
}

const PROTECTIONS: { label: string; re: RegExp }[] = [
  { label: "Primary rental car coverage: pay for rentals with", re: /primary rental car/i },
  { label: "Trip delay and cancellation coverage: book trips with", re: /trip (delay|cancellation)/i },
  { label: "Cell phone protection: pay your phone bill with", re: /cell phone protection|cellular wireless/i },
  { label: "No foreign transaction fees: use abroad", re: /no foreign transaction/i },
];

/** When a card's protections, not its points, decide which card to use. */
export function protectionTips(cards: UserCard[]): ProtectionTip[] {
  return PROTECTIONS.map((p) => ({ label: p.label, cards: cards.filter((c) => c.perks.some((x) => p.re.test(x))) })).filter(
    (t) => t.cards.length,
  );
}
