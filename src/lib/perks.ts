export type PerkGroup = "lounge" | "status" | "travel" | "protection" | "other";

export const PERK_GROUP_LABELS: Record<PerkGroup, string> = {
  lounge: "Lounge access",
  status: "Elite status",
  travel: "Travel perks",
  protection: "Insurance & protections",
  other: "Other perks",
};

export const PERK_GROUP_ORDER: PerkGroup[] = ["lounge", "status", "travel", "protection", "other"];

const RULES: [PerkGroup, RegExp][] = [
  ["lounge", /lounge|priority pass|sky club|centurion|landings|sidecar/i],
  ["status", /status|elite|leaders club|a-list|explorist|diamond/i],
  ["protection", /coverage|protection|insurance|warranty|\bCDW\b|assurance|evacuation/i],
  [
    "travel",
    /bag|upgrade|award|points boost|takeoff|rental|travel|stay|hotel|mqd|companion|dining access|redemption fee|foreign transaction|transfer|designers|ritz|st\. regis|collection/i,
  ],
];

/** Groups a catalog perk by keyword. Order matters: a lounge perk that mentions "status" is still a lounge perk. */
export function classifyPerk(text: string): PerkGroup {
  for (const [group, re] of RULES) if (re.test(text)) return group;
  return "other";
}

export function groupPerks(perks: string[]): [PerkGroup, string[]][] {
  const out = new Map<PerkGroup, string[]>();
  for (const p of perks) {
    const g = classifyPerk(p);
    out.set(g, [...(out.get(g) ?? []), p]);
  }
  return PERK_GROUP_ORDER.filter((g) => out.has(g)).map((g) => [g, out.get(g)!]);
}
