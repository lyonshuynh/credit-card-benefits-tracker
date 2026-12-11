import Link from "next/link";

export function YearPicker({ year, basePath, extra = "" }: { year: number; basePath: string; extra?: string }) {
  const now = new Date().getFullYear();
  const years = [now - 2, now - 1, now, now + 1];
  return (
    <div className="yearlinks eyebrow" aria-label="Year">
      {years.map((y) => (
        <Link key={y} href={`${basePath}?${extra}year=${y}`} className={y === year ? "active" : ""}>
          {y}
        </Link>
      ))}
    </div>
  );
}
