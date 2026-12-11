import Link from "next/link";

export function YearPicker({ year, basePath }: { year: number; basePath: string }) {
  const now = new Date().getFullYear();
  const years = [now - 2, now - 1, now, now + 1];
  return (
    <div className="inline" aria-label="Year">
      {years.map((y) => (
        <Link key={y} href={`${basePath}?year=${y}`} className={`btn${y === year ? " primary" : ""}`}>
          {y}
        </Link>
      ))}
    </div>
  );
}
