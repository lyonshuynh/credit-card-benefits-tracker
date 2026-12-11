/** Generic colours used to draw each catalog card. Not issuer artwork. */
export const CARD_COLORS: Record<string, string> = {
  "amex-platinum": "#C4C8CD",
  "amex-gold": "#C6A04E",
  "delta-reserve": "#4A4E57",
  "marriott-brilliant": "#2A2A2D",
  "marriott-bevy": "#7D2F35",
  "marriott-business-amex": "#24405F",
  "chase-sapphire-reserve": "#1C2840",
  "chase-sapphire-preferred": "#284A7E",
  "chase-freedom-unlimited": "#3C6FB5",
  "marriott-boundless": "#20314F",
  "marriott-bountiful": "#5B4837",
  "marriott-bold": "#7D93AB",
  "capital-one-venture-x": "#2F3237",
  "bilt-blue": "#4474B5",
  "bilt-obsidian": "#1B1B1C",
  "bilt-palladium": "#B8BABD",
  "frontier-world-mastercard": "#2F6B4F",
};

const FALLBACK = ["#6E6A5E", "#4F6B4A", "#7A5C46", "#46607A", "#6B4F6B"];

export function cardColor(cardId: string, seed = 0): string {
  return CARD_COLORS[cardId] ?? FALLBACK[Math.abs(seed) % FALLBACK.length];
}

