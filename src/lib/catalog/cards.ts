import type { BenefitDef, CardDef } from "./types";

/**
 * Card catalog. Benefit terms change often; every card carries a `verifiedAt` date.
 * Full sweep against issuer pages (Amex, Chase, Capital One) and NerdWallet/TPG/CNBC reviews on 2026-12-10.
 * Users can override any value or reset date, exclude benefits, and add custom benefits in the app.
 *
 * `benefits` = anything with a dollar value that can be used up (credits, memberships, certificates).
 * `perks` = everything else worth knowing (lounges, status, per-stay hotel perks, protections). Not valued.
 */
/**
 * Partner credits bought with Bilt Cash (available to every Bilt card). Tracked so you can see what you've used,
 * but excluded from totals by default because the Bilt Cash that pays for them is already counted.
 * Source: Bilt Cash redemption list (TPG, Jan 2026; Bilt support, Dec 2026). Caps can change.
 */
const BILT_CASH_REDEMPTIONS: BenefitDef[] = [
  { key: "bc-blade", name: "Blade flight credit (Bilt Cash)", amount: 700, frequency: "annual", category: "travel", fundedBy: "bilt-cash", defaultExcluded: true, validFrom: "2026-03-01", description: "Up to $350 per seat, 2 seats per calendar year. Seats only, not upgrades or luggage." },
  { key: "bc-lyft", name: "Lyft credit (Bilt Cash)", amount: 10, frequency: "monthly", category: "rideshare", fundedBy: "bilt-cash", defaultExcluded: true },
  { key: "bc-grubhub", name: "Grubhub delivery credit (Bilt Cash)", amount: 10, frequency: "monthly", category: "dining", fundedBy: "bilt-cash", defaultExcluded: true, validFrom: "2026-03-01" },
  { key: "bc-walgreens", name: "Walgreens credit (Bilt Cash)", amount: 10, frequency: "monthly", category: "shopping", fundedBy: "bilt-cash", defaultExcluded: true },
  { key: "bc-fitness", name: "Fitness class credit (Bilt Cash)", amount: 40, frequency: "monthly", category: "wellness", fundedBy: "bilt-cash", defaultExcluded: true, description: "SoulCycle, Barry's and other classes booked in the Bilt app." },
  { key: "bc-gopuff", name: "Bilt 15-minute delivery (Gopuff) credit (Bilt Cash)", amount: 5, frequency: "monthly", category: "shopping", fundedBy: "bilt-cash", defaultExcluded: true },
  { key: "bc-gopuff-fam", name: "Gopuff FAM membership (Bilt Cash)", amount: 100, frequency: "annual", category: "membership", fundedBy: "bilt-cash", defaultExcluded: true, validFrom: "2026-03-01" },
  { key: "bc-blacklane", name: "Blacklane ride credit (Bilt Cash)", amount: 50, frequency: "annual", category: "travel", fundedBy: "bilt-cash", defaultExcluded: true, description: "$50/yr at Blue or Silver status, $100 at Gold, $150 at Platinum. Edit the value to match your Bilt status." },
];

export const CARDS: CardDef[] = [
  // ---------------- American Express ----------------
  {
    id: "amex-platinum",
    name: "The Platinum Card",
    issuer: "American Express",
    annualFee: 895,
    programId: "amex-mr",
    verifiedAt: "2026-12-10",
    sourceNote:
      "Saks credit retired June 30, 2026. Airbnb Luxe became eligible for the hotel credit Oct 22, 2026. FH+R bookings need a 2-night minimum from Jan 1, 2027.",
    earning: [
      "5x flights booked directly with airlines or Amex Travel (up to $500k/yr)",
      "5x prepaid hotels on Amex Travel",
      "1x everything else",
    ],
    perks: [
      "Global Lounge Collection: Centurion, Priority Pass Select, Escape and partner lounges",
      "10 Delta Sky Club visits per year when flying Delta",
      "Leaders Club Sterling status (Leading Hotels of the World)",
      "Marriott Bonvoy Gold and Hilton Honors Gold status (enrollment)",
      "Hertz, Avis and National rental car status",
      "Fine Hotels + Resorts per-stay perks (breakfast, experience credit, upgrades)",
      "Platinum Nights by Resy reservation access",
      "Trip delay, trip cancellation, baggage and car rental coverage; purchase protection and extended warranty",
    ],
    benefits: [
      { key: "hotel", name: "Prepaid hotel credit (FH+R / Hotel Collection / Airbnb Luxe)", amount: 300, frequency: "semiannual", category: "hotel", description: "Up to $300 Jan–Jun and $300 Jul–Dec on prepaid Amex Travel bookings. Hotel Collection needs 2+ nights." },
      { key: "airbnb-experiences", name: "Airbnb Experiences credit", amount: 250, frequency: "annual", category: "travel", validFrom: "2026-10-22", enrollmentRequired: true, description: "Unlocked by an eligible Airbnb Luxe booking. New Oct 2026; confirm terms in your account." },
      { key: "airline", name: "Airline incidental fee credit", amount: 200, frequency: "annual", category: "airline", enrollmentRequired: true, description: "One selected airline. Bags, seats and other incidentals; tickets and gift cards don't count." },
      { key: "resy", name: "Resy dining credit", amount: 100, frequency: "quarterly", category: "dining", enrollmentRequired: true },
      { key: "uber-cash", name: "Uber Cash", amount: 15, periodAmounts: [15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 35], frequency: "monthly", category: "rideshare", description: "$15/month plus $20 extra in December. U.S. rides and Uber Eats." },
      { key: "uber-one", name: "Uber One membership credit", amount: 120, frequency: "annual", category: "membership", description: "Auto-renewing Uber One membership." },
      { key: "digital-entertainment", name: "Digital entertainment credit", amount: 25, frequency: "monthly", category: "entertainment", enrollmentRequired: true, description: "Disney+, Hulu, ESPN+, Peacock, Paramount+, YouTube Premium/TV, NYT, WSJ." },
      { key: "lululemon", name: "lululemon credit", amount: 75, frequency: "quarterly", category: "shopping", enrollmentRequired: true, description: "U.S. stores and lululemon.com, excluding outlets." },
      { key: "equinox", name: "Equinox credit", amount: 300, frequency: "annual", category: "wellness", enrollmentRequired: true, description: "Equinox club membership or Equinox+ app." },
      { key: "oura", name: "Oura Ring credit", amount: 200, frequency: "annual", category: "wellness", enrollmentRequired: true, description: "Ring bought at ouraring.com; not the subscription." },
      { key: "clear", name: "CLEAR+ credit", amount: 209, frequency: "annual", category: "membership", description: "Per Amex's fact sheet. Some sources list $219 after CLEAR's price change; edit if your statement differs." },
      { key: "walmart-plus", name: "Walmart+ membership credit", amount: 12.95, frequency: "monthly", category: "membership", description: "Monthly Walmart+ membership, plus tax." },
      { key: "global-entry", name: "Global Entry / TSA PreCheck credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true, description: "Global Entry every 4 years (or TSA PreCheck up to $85 every 4.5). Count it in the year you renew." },
    ],
  },
  {
    id: "amex-gold",
    name: "American Express Gold Card",
    issuer: "American Express",
    annualFee: 325,
    programId: "amex-mr",
    verifiedAt: "2026-12-10",
    earning: [
      "4x restaurants worldwide (up to $50k/yr)",
      "4x U.S. supermarkets (up to $25k/yr)",
      "5x prepaid hotels on Amex Travel",
      "3x flights booked directly or on Amex Travel",
      "2x prepaid car rentals and cruises on Amex Travel",
      "1x everything else",
    ],
    perks: [
      "The Hotel Collection: $100 property credit on each 2+ night stay booked via Amex Travel",
      "Hertz Five Star status",
      "Trip delay, baggage and secondary car rental coverage; purchase protection and extended warranty",
    ],
    benefits: [
      { key: "uber-cash", name: "Uber Cash", amount: 10, frequency: "monthly", category: "rideshare", description: "Add the Gold Card to Uber; U.S. rides and Uber Eats." },
      { key: "dining", name: "Dining credit", amount: 10, frequency: "monthly", category: "dining", enrollmentRequired: true, description: "Grubhub/Seamless, Buffalo Wild Wings, Five Guys, The Cheesecake Factory, Wonder." },
      { key: "resy", name: "Resy credit", amount: 50, frequency: "semiannual", category: "dining", enrollmentRequired: true },
      { key: "dunkin", name: "Dunkin' credit", amount: 7, frequency: "monthly", category: "dining", enrollmentRequired: true },
      { key: "venue-collection", name: "Venue Collection concessions (10% back)", amount: 250, frequency: "annual", category: "entertainment", defaultExcluded: true, estimatedValue: true, description: "10% back on concessions at participating stadiums and arenas, up to $250 per calendar year. Only counts if you go to games or shows." },
    ],
  },
  {
    id: "delta-reserve",
    name: "Delta SkyMiles Reserve",
    issuer: "American Express",
    annualFee: 650,
    programId: "delta",
    verifiedAt: "2026-12-10",
    earning: ["3x Delta purchases", "1x everything else", "1 MQD per $10 spent"],
    perks: [
      "Delta Sky Club when flying Delta: visits are tracked as a benefit above (unlimited after $75k annual spend)",
      "Centurion Lounge, Sidecar and Escape Lounge access when flying Delta",
      "$2,500 MQD Headstart each Medallion Qualification Year",
      "First checked bag free (second free on domestic Delta flights)",
      "Upgrade priority after Medallion members",
      "TakeOff 15: 15% off Delta-operated award flights",
      "Global Dining Access by Resy",
      "Hertz President's Circle status",
    ],
    benefits: [
      { key: "resy", name: "Resy credit", amount: 20, frequency: "monthly", category: "dining", enrollmentRequired: true },
      { key: "rideshare", name: "Rideshare credit", amount: 10, frequency: "monthly", category: "rideshare", enrollmentRequired: true, description: "U.S. rideshare purchases with select providers." },
      { key: "sky-club-visits", name: "Delta Sky Club visits", amount: 50, unit: { singular: "visit", plural: "visits", count: 15 }, frequency: "annual", category: "travel", estimatedValue: true, defaultReset: { mmdd: "02-01", label: "Medallion Year" }, description: "15 visits per Medallion Year (Feb 1 – Jan 31) when flying Delta same-day; a visit is 24 hours of access. Valued at $50, what Delta charges Reserve members for each extra visit. Unlimited after $75k calendar-year spend." },
      { key: "sky-club-guest-passes", name: "Sky Club guest passes", amount: 50, unit: { singular: "pass", plural: "passes", count: 4 }, frequency: "annual", category: "travel", estimatedValue: true, defaultReset: { mmdd: "02-01", label: "Medallion Year" }, description: "4 one-time guest passes per Medallion Year (basic cardmember). Valued at the $50 per-guest fee." },
      { key: "delta-stays", name: "Delta Stays credit", amount: 200, frequency: "annual", category: "hotel", description: "Prepaid hotels or vacation rentals via delta.com/stays." },
      { key: "companion", name: "Companion certificate", amount: 300, frequency: "annual", category: "airline", cardmemberYear: true, estimatedValue: true, description: "After each renewal: First, Comfort+ or Main round trip in the U.S., Mexico, Caribbean, Central America. You pay $22–$250 taxes. Value is a placeholder; set it to the fare you'd save." },
      { key: "global-entry", name: "Global Entry / TSA PreCheck credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true },
    ],
  },
  {
    id: "marriott-brilliant",
    name: "Marriott Bonvoy Brilliant",
    issuer: "American Express",
    annualFee: 650,
    programId: "marriott",
    verifiedAt: "2026-12-10",
    earning: ["6x at Marriott hotels", "3x restaurants and flights booked directly", "2x everything else"],
    perks: [
      "Marriott Platinum Elite status (50% point bonus, suite upgrades, breakfast when available)",
      "25 Elite Night Credits per year",
      "Priority Pass Select (2 guests free)",
      "$100 property credit on 2+ night Ritz-Carlton / St. Regis stays at the special rate",
      "Trip delay, baggage and car rental coverage",
    ],
    benefits: [
      { key: "dining", name: "Brilliant dining credit", amount: 25, frequency: "monthly", category: "dining", enrollmentRequired: true, description: "Restaurants worldwide." },
      { key: "free-night", name: "Free Night Award (up to 85k points)", amount: (85000 * 0.75) / 100, frequency: "annual", category: "hotel", cardmemberYear: true, estimatedValue: true, description: "Issued after your renewal month. Valued at 85,000 points × 0.75¢; set it to the room rate you'd actually pay." },
      { key: "global-entry", name: "Global Entry / TSA PreCheck credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true },
    ],
  },
  {
    id: "marriott-bevy",
    name: "Marriott Bonvoy Bevy",
    issuer: "American Express",
    annualFee: 250,
    programId: "marriott",
    verifiedAt: "2026-12-10",
    earning: ["6x at Marriott hotels", "4x restaurants and U.S. supermarkets (first $15k/yr)", "2x everything else"],
    perks: ["Marriott Gold Elite status (25% point bonus, upgrades when available)", "15 Elite Night Credits per year", "Trip delay, baggage and car rental coverage"],
    benefits: [
      { key: "free-night-15k", name: "Free Night Award after $15k spend (up to 50k points)", amount: (50000 * 0.75) / 100, frequency: "annual", category: "hotel", estimatedValue: true, defaultExcluded: true, description: "Earned after $15,000 in calendar-year spend. Count it once you hit the threshold." },
    ],
  },
  {
    id: "marriott-business-amex",
    name: "Marriott Bonvoy Business",
    issuer: "American Express",
    annualFee: 125,
    programId: "marriott",
    verifiedAt: "2026-12-10",
    sourceNote: "Earning categories not re-verified in the Dec 2026 sweep.",
    earning: ["6x at Marriott hotels", "4x restaurants, U.S. gas, wireless and shipping", "2x everything else"],
    perks: ["Marriott Silver Elite status", "15 Elite Night Credits per year (stacks with a personal Marriott card)"],
    benefits: [
      { key: "free-night", name: "Free Night Award (up to 35k points)", amount: (35000 * 0.75) / 100, frequency: "annual", category: "hotel", cardmemberYear: true, estimatedValue: true, description: "Issued after your renewal month. Value is an estimate at 0.75¢/pt." },
    ],
  },

  // ---------------- Chase ----------------
  {
    id: "chase-sapphire-reserve",
    name: "Chase Sapphire Reserve",
    issuer: "Chase",
    annualFee: 795,
    programId: "chase-ur",
    verifiedAt: "2026-12-10",
    sourceNote: "Partner benefits have end dates: Apple activation by Jun 22, 2027; Lyft through Sep 30, 2027; StubHub and Peloton through 2027; DoorDash through 2029.",
    earning: [
      "8x Chase Travel (including The Edit)",
      "4x flights and hotels booked direct",
      "3x dining",
      "5x total on Lyft (through Sep 2027); 10x total on Peloton equipment over $150 (through 2027)",
      "1x everything else",
    ],
    perks: [
      "Priority Pass Select (2 guests free) and Chase Sapphire Lounges",
      "Air Canada lounges when flying Star Alliance (you + 1 guest)",
      "The Edit per-stay perks: $100 property credit, breakfast for two, upgrades",
      "IHG One Rewards Platinum Elite (through Dec 31, 2027)",
      "$75k spend unlocks IHG Diamond, Hyatt Explorist and Southwest A-List",
      "Points Boost: up to 2¢/pt on select Chase Travel bookings",
      "Reserve Travel Designers (no agency fee)",
    ],
    benefits: [
      { key: "travel", name: "Annual travel credit", amount: 300, frequency: "annual", category: "travel", cardmemberYear: true, description: "Applies automatically to most travel purchases. Resets on your account anniversary." },
      { key: "the-edit", name: "The Edit hotel credit", amount: 250, frequency: "semiannual", category: "hotel", description: "Up to $250 per prepaid 2+ night stay via The Edit, two per calendar year." },
      { key: "select-hotels-2026", name: "Select Chase Travel hotels credit (2026 only)", amount: 250, frequency: "annual", category: "hotel", validFrom: "2026-01-01", validUntil: "2026-12-31", description: "One-time 2026 credit for select brands (e.g. IHG, Omni, Virgin), 2-night minimum." },
      { key: "dining", name: "Exclusive Tables dining credit", amount: 150, frequency: "semiannual", category: "dining", description: "OpenTable Sapphire Reserve Exclusive Tables restaurants." },
      { key: "stubhub", name: "StubHub / viagogo credit", amount: 150, frequency: "semiannual", category: "entertainment", validUntil: "2027-12-31", enrollmentRequired: true },
      { key: "dashpass", name: "DashPass membership", amount: 120, frequency: "annual", category: "membership", validUntil: "2029-12-31", estimatedValue: true, description: "Complimentary DashPass ($120/yr value). Activate with your Reserve by Dec 31, 2029." },
      { key: "doordash", name: "DoorDash promos", amount: 35, frequency: "monthly", category: "dining", validUntil: "2029-12-31", description: "$15 restaurant promo + two $10 non-restaurant promos per month while enrolled in DashPass." },
      { key: "apple", name: "Apple TV and Apple Music subscriptions", amount: 324, frequency: "annual", category: "entertainment", validUntil: "2027-06-22", estimatedValue: true, description: "Complimentary subscriptions (activate by Jun 22, 2027); value is the retail price." },
      { key: "peloton", name: "Peloton membership credit", amount: 10, frequency: "monthly", category: "wellness", validUntil: "2027-12-31", enrollmentRequired: true },
      { key: "lyft", name: "Lyft credit", amount: 10, frequency: "monthly", category: "rideshare", validUntil: "2027-09-30" },
      { key: "global-entry", name: "Global Entry / TSA PreCheck / NEXUS credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true },
      { key: "southwest-75k", name: "Southwest credit ($75k annual spend)", amount: 500, frequency: "annual", category: "airline", defaultExcluded: true, description: "Unlocked after $75,000 in calendar-year spend; Southwest bookings on Chase Travel." },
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
    sourceNote: "June 2026 refresh: hotel credit doubled to $100, Global Entry credit and Apple TV added, 10% anniversary bonus discontinued, Hyatt transfers 4:3.",
    earning: [
      "5x Chase Travel",
      "3x dining, gas and EV charging, vacation homes (Airbnb, Vrbo), online groceries, select streaming",
      "2x other travel",
      "5x total on Lyft (through Sep 2027) and Peloton equipment over $150 (through 2027)",
      "1x everything else",
    ],
    perks: [
      "Points Boost: up to 1.5¢/pt on select Chase Travel bookings",
      "Primary rental car coverage, trip cancellation/delay, baggage and emergency evacuation coverage",
      "Purchase protection and extended warranty",
    ],
    benefits: [
      { key: "hotel", name: "Chase Travel hotel credit", amount: 100, frequency: "annual", category: "hotel", cardmemberYear: true, description: "Hotel stays purchased through Chase Travel. Resets on your account anniversary." },
      { key: "dashpass", name: "DashPass membership", amount: 120, frequency: "annual", category: "membership", validUntil: "2029-12-31", estimatedValue: true, description: "Complimentary DashPass ($120/yr value). Activate by Dec 31, 2029." },
      { key: "doordash", name: "DoorDash non-restaurant promo", amount: 10, frequency: "monthly", category: "shopping", validUntil: "2029-12-31", description: "Up to $10 off a month on groceries, beauty, electronics and more while enrolled in DashPass." },
      { key: "apple-tv", name: "Apple TV (1 year complimentary)", amount: 180, frequency: "onetime", category: "entertainment", validFrom: "2026-06-15", validUntil: "2026-12-31", estimatedValue: true, description: "Activate by Dec 31, 2026 for 12 months. Chase values it at $180 (some pages say $156)." },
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
    earning: ["5x Chase Travel", "3x dining and drugstores", "2% total on Lyft (through Sep 2027)", "1.5x everything else"],
    perks: ["Points combine with a Sapphire card for transfers", "Purchase protection and extended warranty"],
    benefits: [
      { key: "dashpass-6mo", name: "DashPass (6 months complimentary)", amount: 60, frequency: "onetime", category: "membership", validUntil: "2027-12-31", estimatedValue: true, defaultExcluded: true, description: "One-time 6-month DashPass when first activated by Dec 31, 2027; then auto-renews at full price." },
      { key: "doordash", name: "DoorDash non-restaurant promo", amount: 10, frequency: "quarterly", category: "shopping", validUntil: "2027-12-31", description: "While enrolled in DashPass. Chase's terms say quarterly; some newer reports say monthly. Switch to monthly if yours is." },
    ],
  },
  {
    id: "marriott-boundless",
    name: "Marriott Bonvoy Boundless",
    issuer: "Chase",
    annualFee: 95,
    programId: "marriott",
    verifiedAt: "2026-12-10",
    earning: ["Up to 17x total at Marriott hotels (6x from the card)", "3x grocery, gas and dining (first $6k/yr)", "2x everything else"],
    perks: ["Marriott Silver Elite status; Gold after $35k spend in an account year", "15 Elite Night Credits per year", "Baggage delay, lost luggage and trip delay coverage"],
    benefits: [
      { key: "free-night", name: "Free Night Award (up to 35k points)", amount: (35000 * 0.75) / 100, frequency: "annual", category: "hotel", cardmemberYear: true, estimatedValue: true, description: "Issued after each account anniversary. Value is an estimate at 0.75¢/pt." },
      { key: "airline-offer", name: "Airline credit offer", amount: 50, frequency: "semiannual", category: "airline", validUntil: "2027-06-30", defaultExcluded: true, description: "Up to $50 semiannually ($100 total) on airline purchases through Jun 30, 2027. May be tied to newer accounts; confirm in your Chase account." },
    ],
  },
  {
    id: "marriott-bountiful",
    name: "Marriott Bonvoy Bountiful",
    issuer: "Chase",
    annualFee: 250,
    programId: "marriott",
    verifiedAt: "2026-12-10",
    earning: ["6x at Marriott hotels", "4x restaurants and U.S. supermarkets (first $15k/yr)", "2x everything else"],
    perks: ["Marriott Gold Elite status (25% point bonus, upgrades when available)", "15 Elite Night Credits per year", "Baggage delay, lost luggage and trip delay coverage"],
    benefits: [
      { key: "free-night-15k", name: "Free Night Award after $15k spend (up to 50k points)", amount: (50000 * 0.75) / 100, frequency: "annual", category: "hotel", estimatedValue: true, defaultExcluded: true, description: "Earned after $15,000 in calendar-year spend. Count it once you hit the threshold." },
    ],
  },
  {
    id: "marriott-bold",
    name: "Marriott Bonvoy Bold",
    issuer: "Chase",
    annualFee: 0,
    programId: "marriott",
    verifiedAt: "2026-12-10",
    earning: ["3x at Marriott hotels (up to 14x total)", "2x rideshare, select food delivery, grocery, streaming, internet, cable and phone", "1x everything else"],
    perks: ["Marriott Silver Elite status", "Baggage delay, lost luggage and trip delay coverage", "No foreign transaction fees"],
    benefits: [],
  },

  // ---------------- Capital One ----------------
  {
    id: "capital-one-venture-x",
    name: "Capital One Venture X",
    issuer: "Capital One",
    annualFee: 395,
    programId: "capital-one",
    verifiedAt: "2026-12-10",
    earning: [
      "10x hotels and rental cars via Capital One Travel",
      "5x flights and vacation rentals via Capital One Travel",
      "5x Capital One Entertainment",
      "2x everything else",
    ],
    perks: [
      "Capital One Lounges and Landings; Priority Pass",
      "Premier Collection stays: $100 experience credit, breakfast for two, upgrades (per stay)",
      "Lifestyle Collection stays: $50 experience credit (per stay)",
      "Hertz President's Circle status",
      "Cell phone protection (up to $800), trip cancellation, rental car CDW, return protection",
      "The Cultivist (50% off) and 6 months of Vinous",
    ],
    benefits: [
      { key: "travel", name: "Capital One Travel credit", amount: 300, frequency: "annual", category: "travel", cardmemberYear: true, description: "Expires on your next account anniversary." },
      { key: "anniversary-miles", name: "10,000 anniversary miles", amount: 100, frequency: "annual", category: "other", cardmemberYear: true, estimatedValue: true, description: "Valued at 1¢/mile (travel eraser). Worth more via transfer partners." },
      { key: "global-entry", name: "Global Entry / TSA PreCheck credit", amount: 120, frequency: "multiyear", everyYears: 4, category: "travel", defaultExcluded: true },
    ],
  },

  // ---------------- Bilt (issued by Column N.A., serviced by Cardless) ----------------
  {
    id: "bilt-blue",
    name: "Bilt Blue Card",
    issuer: "Bilt",
    annualFee: 0,
    programId: "bilt",
    verifiedAt: "2026-12-10",
    sourceNote: "Bilt allows one Bilt card at a time. Rent/mortgage points depend on how you use Bilt Cash.",
    earning: ["1x everyday purchases", "Up to 1.25x on rent and mortgage payments (via Bilt Cash)"],
    perks: [
      "10% off scheduled airport Lyft rides",
      "No transaction fee on rent and mortgage payments",
      "Transfer partners",
      "No foreign transaction fees",
      "Cell phone protection, purchase assurance, ID theft protection, MasterRental coverage",
    ],
    benefits: [
      { key: "lyft", name: "Lyft credit", amount: 5, frequency: "monthly", category: "rideshare", description: "$5 a month in Lyft credit with the Blue Card (link Bilt and Lyft)." },
      ...BILT_CASH_REDEMPTIONS,
    ],
  },
  {
    id: "bilt-obsidian",
    name: "Bilt Obsidian Card",
    issuer: "Bilt",
    annualFee: 95,
    programId: "bilt",
    verifiedAt: "2026-12-10",
    sourceNote:
      "Bilt allows one Bilt card at a time. After Jan 1, 2027 the hotel credit moves to your card anniversary and is replaced by a Bilt Cash deposit unless you opt out; set the reset date and value here if that applies to you.",
    earning: [
      "3x dining or groceries (your choice; groceries capped at $25k/yr)",
      "2x travel",
      "1x everything else",
      "Up to 1.25x on rent and mortgage payments (via Bilt Cash)",
    ],
    perks: [
      "Point accelerator: spend Bilt Cash for +1x on everyday spend (up to 5 times a year)",
      "Cell phone protection, trip cancellation/delay, lost luggage, purchase assurance, extended warranty",
      "No foreign transaction fees",
    ],
    benefits: [
      { key: "hotel", name: "Bilt Travel hotel credit", amount: 50, frequency: "semiannual", category: "hotel", description: "Bilt Travel portal hotel bookings, 2-night minimum." },
      ...BILT_CASH_REDEMPTIONS,
    ],
  },
  {
    id: "bilt-palladium",
    name: "Bilt Palladium Card",
    issuer: "Bilt",
    annualFee: 495,
    programId: "bilt",
    verifiedAt: "2026-12-10",
    sourceNote:
      "From your first card anniversary in 2027, Palladium replaces the hotel credit and $200 Bilt Cash with $600 in Bilt Cash by default (opting out keeps the current benefits). Adjust values and reset dates here if you switch.",
    earning: ["2x everyday purchases", "Up to 1.25x on rent and mortgage payments", "Option to earn 4% Bilt Cash on spend"],
    perks: [
      "Priority Pass lounges and Landings (cardholder + 2 guests)",
      "Bilt Gold status with the welcome offer",
      "Trip cancellation/delay and baggage protections",
      "No foreign transaction fees",
    ],
    benefits: [
      { key: "hotel", name: "Bilt Travel hotel credit", amount: 200, frequency: "semiannual", category: "hotel", description: "$200 Jan–Jun and $200 Jul–Dec on Bilt Travel hotel bookings, 2-night minimum each." },
      { key: "bilt-cash", name: "Annual Bilt Cash", amount: 200, frequency: "annual", category: "other", estimatedValue: true, description: "Deposited each calendar year. Only usable inside Bilt; Bilt Cash expires 12 months after it's earned." },
      ...BILT_CASH_REDEMPTIONS,
      { key: "bc-pp-guests", name: "Priority Pass guest fees (Bilt Cash)", amount: 64, frequency: "monthly", category: "travel", fundedBy: "bilt-cash", defaultExcluded: true, validFrom: "2026-03-01", description: "Palladium only: Bilt Cash can cover up to 2 extra Priority Pass guests a month (about $32 each)." },
    ],
  },

  // ---------------- Barclays ----------------
  {
    id: "frontier-world-mastercard",
    name: "Frontier Airlines World Mastercard",
    issuer: "Barclays",
    annualFee: 99,
    programId: "frontier",
    verifiedAt: "2026-12-10",
    sourceNote: "Frontier's companion-certificate and elite rules changed in 2025–2026; check flyfrontier.com for current spend thresholds.",
    earning: ["5x Frontier purchases", "3x restaurants", "1x everything else"],
    perks: [
      "Elite status points from card spend",
      "Companion certificates at spend milestones",
      "Award redemption fee waived",
      "Family pooling of miles",
      "No foreign transaction fees",
    ],
    benefits: [
      { key: "flight-voucher", name: "$100 flight voucher ($2,500 spend)", amount: 100, frequency: "annual", category: "airline", cardmemberYear: true, description: "Issued after your account anniversary if you spent $2,500+ that card year. Vouchers carry restrictions." },
    ],
  },
];

export const CUSTOM_CARD_ID = "custom";

export function getCard(id: string): CardDef | undefined {
  return CARDS.find((c) => c.id === id);
}
