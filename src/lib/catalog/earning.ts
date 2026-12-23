/**
 * Structured earning rates per catalog card, used by the "Which card" guide.
 * Mirrors the `earning` text in cards.ts (checked Dec 2026). Multipliers are points/miles per dollar.
 */
export type EarnCat =
  | "dining"
  | "groceries"
  | "gas"
  | "flights" // booked directly with the airline
  | "flights-delta"
  | "flights-frontier"
  | "flights-portal" // booked through the card's own travel portal
  | "hotels" // booked directly with the hotel
  | "hotels-marriott"
  | "hotels-portal"
  | "car-rental"
  | "car-rental-portal"
  | "other-travel"
  | "rideshare"
  | "streaming"
  | "drugstores"
  | "rent"
  | "everything";

export interface EarnRate {
  cat: EarnCat;
  x: number;
  /** Shown under the rate: caps, merchant limits, how to book. */
  note?: string;
}

const PORTAL = { amex: "via Amex Travel", chase: "via Chase Travel", c1: "via Capital One Travel", bilt: "via Bilt Travel" };

export const EARNING: Record<string, EarnRate[]> = {
  "amex-platinum": [
    { cat: "flights", x: 5, note: "Booked directly with the airline (up to $500k/yr)" },
    { cat: "flights-portal", x: 5, note: PORTAL.amex },
    { cat: "hotels-portal", x: 5, note: `Prepaid, ${PORTAL.amex}` },
    { cat: "everything", x: 1 },
  ],
  "amex-gold": [
    { cat: "dining", x: 4, note: "Up to $50k/yr" },
    { cat: "groceries", x: 4, note: "U.S. supermarkets, up to $25k/yr" },
    { cat: "flights", x: 3, note: "Booked directly with the airline" },
    { cat: "flights-portal", x: 3, note: PORTAL.amex },
    { cat: "hotels-portal", x: 5, note: `Prepaid, ${PORTAL.amex}` },
    { cat: "car-rental-portal", x: 2, note: `Prepaid, ${PORTAL.amex}` },
    { cat: "everything", x: 1 },
  ],
  "delta-reserve": [
    { cat: "flights-delta", x: 3, note: "Delta purchases" },
    { cat: "everything", x: 1 },
  ],
  "marriott-brilliant": [
    { cat: "hotels-marriott", x: 6, note: "Marriott properties" },
    { cat: "dining", x: 3 },
    { cat: "flights", x: 3, note: "Booked directly with the airline" },
    { cat: "everything", x: 2 },
  ],
  "marriott-bevy": [
    { cat: "hotels-marriott", x: 6, note: "Marriott properties" },
    { cat: "dining", x: 4, note: "Shared $15k/yr cap with groceries" },
    { cat: "groceries", x: 4, note: "U.S. supermarkets; shared $15k/yr cap with dining" },
    { cat: "everything", x: 2 },
  ],
  "marriott-business-amex": [
    { cat: "hotels-marriott", x: 6, note: "Marriott properties" },
    { cat: "dining", x: 4 },
    { cat: "gas", x: 4, note: "U.S. gas stations" },
    { cat: "everything", x: 2 },
  ],
  "chase-sapphire-reserve": [
    { cat: "flights-portal", x: 8, note: PORTAL.chase },
    { cat: "hotels-portal", x: 8, note: PORTAL.chase },
    { cat: "car-rental-portal", x: 8, note: PORTAL.chase },
    { cat: "flights", x: 4, note: "Booked directly with the airline" },
    { cat: "hotels", x: 4, note: "Booked directly with the hotel" },
    { cat: "dining", x: 3 },
    { cat: "rideshare", x: 5, note: "Lyft only, through Sep 2027" },
    { cat: "everything", x: 1 },
  ],
  "chase-sapphire-preferred": [
    { cat: "flights-portal", x: 5, note: PORTAL.chase },
    { cat: "hotels-portal", x: 5, note: PORTAL.chase },
    { cat: "car-rental-portal", x: 5, note: PORTAL.chase },
    { cat: "dining", x: 3 },
    { cat: "gas", x: 3, note: "Includes EV charging" },
    { cat: "groceries", x: 3, note: "Online groceries only" },
    { cat: "streaming", x: 3, note: "Select streaming services" },
    { cat: "flights", x: 2 },
    { cat: "hotels", x: 2 },
    { cat: "car-rental", x: 2 },
    { cat: "other-travel", x: 2 },
    { cat: "rideshare", x: 5, note: "Lyft only, through Sep 2027" },
    { cat: "everything", x: 1 },
  ],
  "chase-freedom-unlimited": [
    { cat: "flights-portal", x: 5, note: PORTAL.chase },
    { cat: "hotels-portal", x: 5, note: PORTAL.chase },
    { cat: "car-rental-portal", x: 5, note: PORTAL.chase },
    { cat: "dining", x: 3 },
    { cat: "drugstores", x: 3 },
    { cat: "rideshare", x: 2, note: "Lyft only, through Sep 2027" },
    { cat: "everything", x: 1.5 },
  ],
  "marriott-boundless": [
    { cat: "hotels-marriott", x: 6, note: "Marriott properties" },
    { cat: "groceries", x: 3, note: "Shared $6k/yr cap with gas and dining" },
    { cat: "gas", x: 3, note: "Shared $6k/yr cap with groceries and dining" },
    { cat: "dining", x: 3, note: "Shared $6k/yr cap with groceries and gas" },
    { cat: "everything", x: 2 },
  ],
  "marriott-bountiful": [
    { cat: "hotels-marriott", x: 6, note: "Marriott properties" },
    { cat: "dining", x: 4, note: "Shared $15k/yr cap with groceries" },
    { cat: "groceries", x: 4, note: "Shared $15k/yr cap with dining" },
    { cat: "everything", x: 2 },
  ],
  "marriott-bold": [
    { cat: "hotels-marriott", x: 3, note: "Marriott properties" },
    { cat: "rideshare", x: 2 },
    { cat: "groceries", x: 2 },
    { cat: "streaming", x: 2 },
    { cat: "everything", x: 1 },
  ],
  "capital-one-venture-x": [
    { cat: "hotels-portal", x: 10, note: PORTAL.c1 },
    { cat: "car-rental-portal", x: 10, note: PORTAL.c1 },
    { cat: "flights-portal", x: 5, note: PORTAL.c1 },
    { cat: "everything", x: 2 },
  ],
  "bilt-blue": [
    { cat: "rideshare", x: 3, note: "Lyft, after linking accounts" },
    { cat: "rent", x: 1.25, note: "Up to 1.25x, depends on using Bilt Cash" },
    { cat: "everything", x: 1 },
  ],
  "bilt-obsidian": [
    { cat: "dining", x: 3, note: "If you chose dining as your 3x category" },
    { cat: "groceries", x: 3, note: "If you chose groceries as your 3x category (up to $25k/yr)" },
    { cat: "flights", x: 2 },
    { cat: "hotels", x: 2 },
    { cat: "car-rental", x: 2 },
    { cat: "other-travel", x: 2 },
    { cat: "rent", x: 1.25, note: "Up to 1.25x, depends on using Bilt Cash" },
    { cat: "everything", x: 1 },
  ],
  "bilt-palladium": [
    { cat: "rent", x: 1.25, note: "Up to 1.25x" },
    { cat: "everything", x: 2 },
  ],
  "frontier-world-mastercard": [
    { cat: "flights-frontier", x: 5, note: "Frontier purchases" },
    { cat: "dining", x: 3 },
    { cat: "everything", x: 1 },
  ],
};
