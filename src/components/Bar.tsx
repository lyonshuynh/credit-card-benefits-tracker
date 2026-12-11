import { pct } from "@/lib/format";

export function Bar({ used, total }: { used: number; total: number }) {
  return (
    <div className="bar" role="img" aria-label={`${Math.round(pct(used, total))}% used`}>
      <span style={{ width: `${pct(used, total)}%` }} />
    </div>
  );
}

export function BarLegend() {
  return (
    <div className="legend">
      <span>
        <i style={{ background: "var(--used)" }} />
        Used
      </span>
      <span>
        <i style={{ background: "var(--remaining)" }} />
        Remaining
      </span>
    </div>
  );
}
