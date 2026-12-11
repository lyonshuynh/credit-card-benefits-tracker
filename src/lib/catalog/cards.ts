import type { CardDef } from "./types";

/**
 * Card catalog. Benefit terms change often; every card carries a `verifiedAt` date.
 * Values were checked against issuer pages and major points blogs in December 2026.
 * Users can override any value, exclude benefits, and add custom benefits in the app.
 */
export const CARDS: CardDef[] = [
  {
    id: "amex-platinum",
    name: "The Platinum Card",
    issuer: "American Express",
    annualFee: 895,
    programId: "amex-mr",
    verifiedAt: "2026-12-10",
    sourceNote:
      "Saks credit retired June 30, 2026. FH+R bookings need a 2-night minimum from Jan 1, 2027.",
    earning: [
      "5x flights booked directly with airlines or Amex Travel (up to $500k/yr)",
      "5x prepaid hotels on Amex Travel",
      "1x everything else",
    ],
    perks: [
      "Centurion, Priority Pass and Delta Sky Club (10 visits/yr on Delta flights) lounge access",
      "Marriott Bonvoy Gold and Hilton Honors Gold status (enrollment)",
      "Hertz, Avis and National rental car status",
    ],
    benefits: [
      { key: "hotel", name: "Prepaid hotel credit (FH+R / Hotel Collection / Airbnb Luxe)", amount: 300, frequency: "semiannual", category: "hotel", description: "Up to $300 Jan–Jun and $300 Jul–Dec on prepaid Amex Travel bookings." },
      { key: "airbnb-experiences", name: "Airbnb Experiences credit", amount: 250, frequency: "annual", category: "travel", validFrom: "2026-10-22", description: "Unlocked by an eligible Airbnb Luxe booking. New Oct 2026; confirm terms in your account.", enrollmentRequired: true },
      { key: "airline", name: "Airline incidental fee credit", amount: 200, frequency: "annual", category: "airline", description: "Select one airline. Bag fees, seat fees, etc.; tickets and gift cards don't count.", enrollmentRequired: true },
      { key: "resy", name: "Resy dining credit", amount: 100, frequency: "quarterly", category: "dining", enrollmentRequired: true },
      { key: "uber-cash", name: "Uber Cash", amount: 15, periodAmounts: [15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 35], frequency: "monthly", category: "rideshare", description: "$15/month plus $20 extra in December. U.S. rides and Uber Eats." },
      { key: "uber-one", name: "Uber One membership credit", amount: 120, frequency: "annual", category: "membership", description: "For an auto-renewing Uber One membership." },
      { key: "digital-entertainment", name: "Digital entertainment credit", amount: 25, frequency: "monthly", category: "entertainment", description: "Disney+, Hulu, ESPN+, Peacock, NYT, WSJ, Paramount+, YouTube Premium/TV and others.", enrollmentRequired: true },
      { key: "lululemon", name: "lululemon credit", amount: 75, frequency: "quarterly", category: "shopping", description: "U.S. lululemon stores and online.", enrollmentRequired: true },
      { key: "equinox", name: "Equinox credit", amount: 300, frequency: "annual", category: "wellness", description: "Equinox club or Equinox+ app.", enrollmentRequired: true },
      { key: "oura", name: "Oura Ring credit", amount: 200, frequency: "annual", category: "wellness", description: "Ring hardware only, not the subscription. Confirm in your benefits page.", enrollmentRequired: true },
      { key: "soulcycle", name: "SoulCycle at-home bike credit", amount: 300, frequency: "annual", category: "wellness", description: "Full-price SoulCycle bike purchase; requires Equinox+.", defaultExcluded: true },
      { key: "clear", name: "CLEAR+ credit", amount: 219, frequency: "annual", category: "membership", description: "CLEAR+ membership. Older terms said $209; edit if your benefit page differs." },
      { key: "walmart-plus", name: "Walmart+ membership credit", amount: 12.95, frequency: "monthly", category: "membership", description: "Monthly Walmart+ membership, plus tax." },
      { key: "global-entry", name: "Global Entry / TSA PreCheck credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true, description: "Once every 4 years. Include it in the year you'll renew." },
    ],
  },
  {
    id: "amex-gold",
    name: "American Express Gold Card",
    issuer: "American Express",
    annualFee: 325,
    programId: "amex-mr",
    verifiedAt: "2026-12-10",
    sourceNote: "Amex announced benefit updates effective April 30, 2026; check your account for any limited-time offers.",
    earning: [
      "4x restaurants worldwide (up to $50k/yr)",
      "4x U.S. supermarkets (up to $25k/yr)",
      "3x flights booked directly or on Amex Travel",
      "1x everything else",
    ],
    perks: ["The Hotel Collection $100 property credit on 2+ night stays", "Hertz Five Star status"],
    benefits: [
      { key: "uber-cash", name: "Uber Cash", amount: 10, frequency: "monthly", category: "rideshare", description: "Add the Gold Card to Uber; U.S. rides and Uber Eats." },
      { key: "dining", name: "Dining credit (Grubhub, Cheesecake Factory, Goldbelly, Wine.com, Five Guys)", amount: 10, frequency: "monthly", category: "dining", enrollmentRequired: true },
      { key: "resy", name: "Resy credit", amount: 50, frequency: "semiannual", category: "dining", enrollmentRequired: true },
      { key: "dunkin", name: "Dunkin' credit", amount: 7, frequency: "monthly", category: "dining", enrollmentRequired: true },
    ],
  },
  {
    id: "chase-sapphire-reserve",
    name: "Chase Sapphire Reserve",
    issuer: "Chase",
    annualFee: 795,
    programId: "chase-ur",
    verifiedAt: "2026-12-10",
    sourceNote: "Several partner credits have end dates (Apple through Jun 2027, Lyft through Sep 2027, StubHub and Peloton through 2027).",
    earning: [
      "8x Chase Travel",
      "4x flights and hotels booked direct",
      "3x dining",
      "1x everything else",
    ],
    perks: ["Priority Pass and Chase Sapphire Lounges", "Points Boost: up to 2¢/pt on select Chase Travel bookings"],
    benefits: [
      { key: "travel", name: "Annual travel credit", amount: 300, frequency: "annual", category: "travel", cardmemberYear: true, description: "Applies automatically to most travel purchases. Resets on your account anniversary." },
      { key: "the-edit", name: "The Edit hotel credit", amount: 250, frequency: "semiannual", category: "hotel", description: "Two $250 credits per year on prepaid 2+ night stays via Chase Travel's The Edit." },
      { key: "select-hotels-2026", name: "Select Chase Travel hotels credit (2026 only)", amount: 250, frequency: "annual", category: "hotel", validFrom: "2026-01-01", validUntil: "2026-12-31", description: "One-time 2026 credit for select brands (e.g. IHG, Omni, Virgin), 2-night minimum." },
      { key: "dining", name: "Exclusive Tables dining credit", amount: 150, frequency: "semiannual", category: "dining", description: "OpenTable Sapphire Reserve Exclusive Tables restaurants." },
      { key: "stubhub", name: "StubHub / viagogo credit", amount: 150, frequency: "semiannual", category: "entertainment", validUntil: "2027-12-31", enrollmentRequired: true },
      { key: "doordash", name: "DoorDash promos", amount: 35, frequency: "monthly", category: "dining", validUntil: "2029-12-31", description: "$5 restaurant + two $10 non-restaurant promos per month with DashPass." },
      { key: "apple", name: "Apple TV+ and Apple Music subscriptions", amount: 324, frequency: "annual", category: "entertainment", validUntil: "2027-06-22", estimatedValue: true, description: "Complimentary subscriptions; value is the retail price." },
      { key: "peloton", name: "Peloton membership credit", amount: 10, frequency: "monthly", category: "wellness", validUntil: "2027-12-31", enrollmentRequired: true },
      { key: "lyft", name: "Lyft credit", amount: 10, frequency: "monthly", category: "rideshare", validUntil: "2027-09-30" },
      { key: "global-entry", name: "Global Entry / TSA PreCheck / NEXUS credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true },
      { key: "southwest-75k", name: "Southwest credit ($75k annual spend)", amount: 500, frequency: "annual", category: "airline", defaultExcluded: true, description: "Unlocked after $75,000 in calendar-year spend." },
      { key: "shops-75k", name: "Shops at Chase credit ($75k annual spend)", amount: 250, frequency: "annual", category: "shopping", defaultExcluded: true, description: "Unlocked after $75,000 in calendar-year spend." },
    ],
  },
  {
    id: "chase-sapphire-preferred",
    name: "Chase Sapphire Preferred",
    issuer: "Chase",
    annualFee: 95,
    programId: "chase-ur",
    verifiedAt: "2026-12-10",
    sourceNote: "June 2026 refresh: hotel credit doubled to $100, Global Entry credit added, 10% anniversary bonus discontinued, Hyatt transfers 4:3.",
    earning: ["5x Chase Travel", "3x dining, gas and EV charging", "2x other travel", "1x everything else"],
    perks: ["Points Boost: up to 1.5¢/pt on select Chase Travel bookings", "Primary rental car coverage"],
    benefits: [
      { key: "hotel", name: "Chase Travel hotel credit", amount: 100, frequency: "annual", category: "hotel", cardmemberYear: true },
      { key: "global-entry", name: "Global Entry / TSA PreCheck / NEXUS credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", validFrom: "2026-06-15", defaultExcluded: true },
    ],
  },
  {
    id: "chase-freedom-unlimited",
    name: "Chase Freedom Unlimited",
    issuer: "Chase",
    annualFee: 0,
    programId: "chase-ur",
    verifiedAt: "2026-12-10",
    earning: ["5x Chase Travel", "3x dining and drugstores", "1.5x everything else"],
    perks: ["Points combine with a Sapphire card for transfers"],
    benefits: [],
  },
  {
    id: "capital-one-venture-x",
    name: "Capital One Venture X",
    issuer: "Capital One",
    annualFee: 395,
    programId: "capital-one",
    verifiedAt: "2026-12-10",
    earning: ["10x hotels and rental cars via Capital One Travel", "5x flights via Capital One Travel", "2x everything else"],
    perks: ["Capital One Lounges and Priority Pass", "Hertz President's Circle"],
    benefits: [
      { key: "travel", name: "Capital One Travel credit", amount: 300, frequency: "annual", category: "travel", cardmemberYear: true, description: "Expires on your next account anniversary." },
      { key: "anniversary-miles", name: "10,000 anniversary miles", amount: 100, frequency: "annual", category: "other", cardmemberYear: true, estimatedValue: true, description: "Valued at 1¢/mile (travel eraser). Worth more via transfer partners." },
      { key: "global-entry", name: "Global Entry / TSA PreCheck credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true },
    ],
  },
  {
    id: "delta-reserve",
    name: "Delta SkyMiles Reserve",
    issuer: "American Express",
    annualFee: 650,
    programId: "delta",
    verifiedAt: "2026-12-10",
    earning: ["3x Delta purchases", "1x everything else"],
    perks: [
      "Delta Sky Club and Centurion access when flying Delta (visit limits apply)",
      "MQD headstart and MQDs from spend",
      "15% off Delta award travel",
    ],
    benefits: [
      { key: "resy", name: "Resy credit", amount: 20, frequency: "monthly", category: "dining", enrollmentRequired: true },
      { key: "rideshare", name: "Rideshare credit", amount: 10, frequency: "monthly", category: "rideshare", enrollmentRequired: true },
      { key: "delta-stays", name: "Delta Stays credit", amount: 200, frequency: "annual", category: "hotel", description: "Prepaid hotels or rentals via delta.com/stays." },
      { key: "companion", name: "Companion certificate", amount: 300, frequency: "annual", category: "airline", cardmemberYear: true, estimatedValue: true, description: "First, Comfort or Main round trip within the U.S., Mexico, Caribbean, Central America. Value is a placeholder: set it to the fare you'd actually save." },
      { key: "global-entry", name: "Global Entry / TSA PreCheck credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true },
    ],
  },
];

export const CUSTOM_CARD_ID = "custom";

export function getCard(id: string): CardDef | undefined {
  return CARDS.find((c) => c.id === id);
}
