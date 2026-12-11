/**
 * A small, generic drawing of a card in a colour associated with it, so cards are easy to tell apart.
 * Deliberately not the issuer's artwork or logos.
 */
import { cardColor } from "@/lib/cardColors";

export { cardColor };

function isLight(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

export function CardArt({
  cardId,
  seed = 0,
  width = 56,
  label,
  image,
}: {
  cardId: string;
  seed?: number;
  width?: number;
  /** Shown on larger cards only. */
  label?: string;
  /** The user's own photo of the card; replaces the drawing. */
  image?: string | null;
}) {
  if (image) {
    const h = Math.round(width / 1.586);
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        className="card-art"
        style={{ width, height: h, objectFit: "cover", borderRadius: Math.max(3, Math.round(width * 0.06)) }}
      />
    );
  }
  const bg = cardColor(cardId, seed);
  const light = isLight(bg);
  const ink = light ? "rgba(20,20,20,.55)" : "rgba(255,255,255,.7)";
  const h = Math.round(width / 1.586);
  const showLabel = label && width >= 100 && label.length <= 22;
  return (
    <span
      className="card-art"
      aria-hidden="true"
      style={{
        width,
        height: h,
        background: bg,
        borderRadius: Math.max(3, Math.round(width * 0.06)),
        boxShadow: light ? "inset 0 0 0 1px rgba(0,0,0,.12)" : "inset 0 0 0 1px rgba(255,255,255,.08)",
      }}
    >
      <span
        style={{
          position: "absolute",
          left: width * 0.11,
          top: h * 0.36,
          width: width * 0.16,
          height: width * 0.12,
          borderRadius: Math.max(1, width * 0.02),
          background: light ? "rgba(120,100,50,.35)" : "rgba(214,186,120,.6)",
        }}
      />
      {showLabel && (
        <span
          style={{
            position: "absolute",
            left: width * 0.11,
            bottom: h * 0.12,
            right: width * 0.08,
            fontSize: Math.max(9, width * 0.075),
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: ink,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            fontFamily: "var(--sans)",
          }}
        >
          {label}
        </span>
      )}
    </span>
  );
}
