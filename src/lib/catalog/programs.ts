import type { ProgramDef } from "./types";

/**
 * Rewards programs and redemption options.
 * cpp ranges are rules of thumb, not guarantees. Award pricing is dynamic and changes without notice.
 * Baselines follow The Points Guy's late-2026 monthly valuations where available; users can override them.
 */
export const PROGRAMS: ProgramDef[] = [
  {
    id: "amex-mr",
    name: "Amex Membership Rewards",
    unit: "points",
    baselineCpp: 2.0,
    baselineSource: "TPG monthly valuation, late 2026",
    options: [
      { key: "transfer-premium", name: "Transfer to airline partners for business/first class", cppLow: 1.8, cppHigh: 4.0, effort: "high", goals: ["premium_travel"], description: "Best uses: Virgin Atlantic (Delta One, ANA), ANA Mileage Club, Air France/KLM Flying Blue, Air Canada Aeroplan. Search award space before transferring; transfers are one-way." },
      { key: "transfer-economy", name: "Transfer to airline partners for economy awards", cppLow: 1.2, cppHigh: 1.8, effort: "medium", goals: ["economy_travel"], description: "Flying Blue promo awards and Delta SkyMiles flash sales can beat cash. Amex charges a small excise-tax fee on transfers to U.S. airlines." },
      { key: "transfer-hotel", name: "Transfer to Hilton (1:2) or Marriott (1:1)", cppLow: 0.8, cppHigh: 1.2, effort: "medium", goals: ["hotels"], description: "Usually weaker than airline transfers. Worth it mainly to top off a specific award or during a transfer bonus." },
      { key: "amex-travel-flights", name: "Book flights on Amex Travel", cppLow: 1.0, cppHigh: 1.0, effort: "low", goals: ["economy_travel", "simple_cash"], description: "Flat 1¢/pt on flights. Simple floor value." },
      { key: "statement-credit", name: "Statement credit or Amazon / checkout", cppLow: 0.5, cppHigh: 0.7, effort: "low", goals: ["simple_cash"], description: "Poor value. Avoid unless you have no travel plans at all." },
    ],
    tips: [
      "Watch for transfer bonuses (often 15–40%) before moving points.",
      "If you have a Schwab Platinum or Business Platinum, cash-out values improve; check your account.",
    ],
  },
  {
    id: "chase-ur",
    name: "Chase Ultimate Rewards",
    unit: "points",
    baselineCpp: 2.05,
    baselineSource: "TPG monthly valuation, late 2026",
    options: [
      { key: "transfer-hyatt", name: "Transfer to World of Hyatt", cppLow: 1.7, cppHigh: 3.0, effort: "medium", goals: ["hotels", "premium_travel"], requiresCards: ["chase-sapphire-reserve", "chase-sapphire-preferred"], description: "Chase's standout partner. 1:1 from the Reserve; the Preferred transfers to Hyatt at 4:3 after the 2026 refresh." },
      { key: "transfer-air", name: "Transfer to airline partners (United, Flying Blue, Aeroplan, Virgin, Southwest)", cppLow: 1.3, cppHigh: 3.5, effort: "high", goals: ["premium_travel", "economy_travel"], requiresCards: ["chase-sapphire-reserve", "chase-sapphire-preferred"], description: "Premium cabin partner awards get the top of the range; Southwest is good for simple domestic economy." },
      { key: "points-boost", name: "Points Boost on Chase Travel", cppLow: 1.5, cppHigh: 2.0, effort: "low", goals: ["economy_travel", "hotels"], requiresCards: ["chase-sapphire-reserve", "chase-sapphire-preferred"], description: "Select flights and hotels at up to 2¢ (Reserve) or 1.5¢ (Preferred). Compare against the cash price elsewhere." },
      { key: "chase-travel", name: "Chase Travel at base rate", cppLow: 1.0, cppHigh: 1.0, effort: "low", goals: ["economy_travel", "simple_cash"], description: "Non-boosted bookings price at 1¢." },
      { key: "cash", name: "Cash back / statement credit", cppLow: 1.0, cppHigh: 1.0, effort: "low", goals: ["simple_cash"], description: "1¢ floor. Fine if you just want cash." },
    ],
    tips: [
      "Move Freedom points to a Sapphire card before redeeming; Freedom-only points can't transfer.",
      "Long-time Sapphire Reserve holders may still have legacy 1.5¢ Chase Travel pricing on older points for a limited time; check your account before redeeming.",
    ],
  },
  {
    id: "capital-one",
    name: "Capital One Miles",
    unit: "miles",
    baselineCpp: 1.85,
    baselineSource: "TPG monthly valuation, late 2026",
    options: [
      { key: "transfer-air", name: "Transfer to airline partners (Turkish, Flying Blue, Avianca, Virgin, Aeroplan)", cppLow: 1.4, cppHigh: 3.0, effort: "high", goals: ["premium_travel", "economy_travel"], requiresCards: ["capital-one-venture-x"], description: "Turkish Miles&Smiles and Avianca LifeMiles often price partner awards cheaply." },
      { key: "transfer-hotel", name: "Transfer to Wyndham or Choice", cppLow: 0.9, cppHigh: 1.5, effort: "medium", goals: ["hotels"], requiresCards: ["capital-one-venture-x"], description: "Wyndham vacation rentals (Vacasa) can be outsized value." },
      { key: "travel-eraser", name: "Erase travel purchases / Capital One Travel", cppLow: 1.0, cppHigh: 1.0, effort: "low", goals: ["economy_travel", "hotels", "simple_cash"], description: "1¢ toward any travel charge in the last 90 days. Simple and flexible." },
      { key: "cash", name: "Cash back", cppLow: 0.5, cppHigh: 0.5, effort: "low", goals: ["simple_cash"], description: "Half value. Use travel eraser instead." },
    ],
    tips: ["Travel eraser has no minimum and works on any airline or hotel charge, so it's a safe floor."],
  },
  {
    id: "delta",
    name: "Delta SkyMiles",
    unit: "miles",
    baselineCpp: 1.2,
    baselineSource: "Rule-of-thumb estimate; verify against current TPG valuation",
    options: [
      { key: "flash-sale", name: "Delta award flash sales / off-peak awards", cppLow: 1.3, cppHigh: 2.0, effort: "medium", goals: ["economy_travel"], description: "Delta prices dynamically. Sales and off-peak dates are where SkyMiles beat 1.2¢. Reserve cardholders get 15% off awards." },
      { key: "delta-one", name: "Delta One / partner premium awards", cppLow: 1.0, cppHigh: 2.5, effort: "high", goals: ["premium_travel"], description: "Delta One prices are often poor; partner awards (Air France, KLM, Virgin) booked via Delta can be better." },
      { key: "pay-with-miles", name: "Pay with Miles", cppLow: 1.0, cppHigh: 1.0, effort: "low", goals: ["simple_cash", "economy_travel"], description: "1¢ off any Delta fare. Simple floor for an existing booking." },
    ],
    tips: ["SkyMiles don't expire; there's no penalty for waiting for a good sale."],
  },
  {
    id: "custom",
    name: "Other program",
    unit: "points",
    baselineCpp: 1.0,
    baselineSource: "Default; set your own value",
    options: [
      { key: "baseline", name: "Redeem at your set value", cppLow: 1.0, cppHigh: 1.0, effort: "low", goals: ["simple_cash", "economy_travel", "hotels", "premium_travel"], description: "No built-in guidance for this program. Set a cents-per-point value in Settings." },
    ],
    tips: [],
  },
];

export function getProgram(id: string): ProgramDef {
  return PROGRAMS.find((p) => p.id === id) ?? PROGRAMS[PROGRAMS.length - 1];
}
