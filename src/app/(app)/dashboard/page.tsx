"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useData } from "@/components/DataProvider";
import { cardYearViews, currentPeriodStates, programCppOverrides } from "@/lib/resolve";
import { CATEGORY_LABELS, expiringNow, round } from "@/lib/benefits";
import { getProgram } from "@/lib/catalog/programs";
import { usd, yearFromParam } from "@/lib/format";
import { YearPicker } from "@/components/YearPicker";
import { Bar, BarLegend } from "@/components/Bar";
import type { BenefitCategory } from "@/lib/catalog/types";

export default function Page() {
  return (
    <Suspense>
      <Dashboard />
    </Suspense>
  );
}

function Dashboard() {
  const { data } = useData();
  const year = yearFromParam(useSearchParams().get("year"));
  const views = cardYearViews(data, year);

  if (!views.length) {
    return (
      <div className="panel">
        <h1>Welcome</h1>
        <p>Add the cards you hold to see their benefit value and start tracking.</p>
        <Link href="/settings/" className="btn primary">
          Add your cards
        </Link>
      </div>
    );
  }

  const totals = views.reduce(
    (t, v) => ({
      fees: t.fees + v.summary.annualFee,
      face: t.face + v.summary.faceValue,
      value: t.value + v.summary.includedValue,
      used: t.used + v.summary.used,
      remaining: t.remaining + v.summary.remaining,
    }),
    { fees: 0, face: 0, value: 0, used: 0, remaining: 0 },
  );
  const net = round(totals.used - totals.fees);

  const categories: Record<string, { available: number; used: number }> = {};
  for (const v of views) {
    for (const [k, c] of Object.entries(v.summary.byCategory)) {
      const t = (categories[k] ??= { available: 0, used: 0 });
      t.available += c.available;
      t.used += c.used;
    }
  }

  const today = new Date();
  const isCurrentYear = year === today.getFullYear();
  const expiring = isCurrentYear
    ? currentPeriodStates(data, today)
        .flatMap((v) => expiringNow(v.states, today).map((e) => ({ ...e, card: v.card })))
        .sort((a, b) => a.daysLeft - b.daysLeft || b.remaining - a.remaining)
    : [];

  const overrides = programCppOverrides(data);
  const pointsByProgram = new Map<string, number>();
  for (const v of views) {
    if (v.card.pointsBalance > 0)
      pointsByProgram.set(v.card.programId, (pointsByProgram.get(v.card.programId) ?? 0) + v.card.pointsBalance);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{year} dashboard</h1>
          <small>
            {views.length} card{views.length === 1 ? "" : "s"} · benefits that reset mid-year are counted in the calendar year
            their benefit year mostly falls in</small>
          <small style={{ display: "block" }}>Example: a credit that expires Nov 4 counts its Nov 5, 2025 – Nov 4, 2026 year under 2026
          </small>
        </div>
        <YearPicker year={year} basePath="/dashboard/" />
      </div>

      <div className="grid kpis">
        <Kpi label="Annual fees" value={usd(totals.fees)} />
        <Kpi
          label="Benefit value you count"
          value={usd(totals.value)}
          sub={totals.face > totals.value ? `${usd(totals.face)} face value incl. excluded` : undefined}
        />
        <Kpi label="Used so far" value={usd(totals.used)} />
        <Kpi label="Unused value" value={usd(totals.remaining)} />
        <Kpi
          label="Net vs. fees"
          value={usd(net)}
          tone={net >= 0 ? "pos" : "neg"}
          sub={net < 0 ? `${usd(-net)} more to break even` : "Fees covered"}
        />
      </div>

      {isCurrentYear && expiring.length > 0 && (
        <section className="panel">
          <h2>Use before it resets</h2>
          <table>
            <thead>
              <tr>
                <th>Benefit</th>
                <th>Card</th>
                <th>Period</th>
                <th className="r">Left</th>
                <th className="r">Resets in</th>
              </tr>
            </thead>
            <tbody>
              {expiring.slice(0, 12).map((e) => (
                <tr key={`${e.card.id}-${e.benefitKey}`}>
                  <td>
                    <Link href={`/card/?id=${e.card.id}&year=${e.year}#${e.benefitKey}`}>{e.benefitName}</Link>
                  </td>
                  <td>{e.card.displayName}</td>
                  <td>{e.periodLabel}</td>
                  <td className="r num">{usd(e.remaining, true)}</td>
                  <td className="r">
                    {e.daysLeft <= 7 ? <span className="tag warn">{e.daysLeft}d</span> : `${e.daysLeft}d`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {expiring.length > 12 && <small>+ {expiring.length - 12} more on the card pages.</small>}
        </section>
      )}

      <div className="grid two" style={{ marginTop: 16 }}>
        <section className="panel">
          <h2>By card</h2>
          <BarLegend />
          {views.map((v) => (
            <div className="bar-row" key={v.card.id}>
              <Link href={`/card/?id=${v.card.id}&year=${year}`}>{v.card.displayName}</Link>
              <Bar used={v.summary.used} total={v.summary.includedValue} />
              <span className="num">
                {usd(v.summary.used)} / {usd(v.summary.includedValue)}
              </span>
            </div>
          ))}
        </section>

        <section className="panel">
          <h2>By category</h2>
          <BarLegend />
          {Object.entries(categories)
            .sort((a, b) => b[1].available - a[1].available)
            .map(([k, c]) => (
              <div className="bar-row" key={k}>
                <span>{CATEGORY_LABELS[k as BenefitCategory] ?? k}</span>
                <Bar used={c.used} total={c.available} />
                <span className="num">
                  {usd(c.used)} / {usd(c.available)}
                </span>
              </div>
            ))}
        </section>
      </div>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Card scorecard</h2>
        <table>
          <thead>
            <tr>
              <th>Card</th>
              <th className="r">Fee</th>
              <th className="r">Value counted</th>
              <th className="r">Used</th>
              <th className="r">Unused</th>
              <th className="r">Net</th>
            </tr>
          </thead>
          <tbody>
            {views.map((v) => (
              <tr key={v.card.id}>
                <td>
                  <Link href={`/card/?id=${v.card.id}&year=${year}`}>{v.card.displayName}</Link>
                  <div className="issuer">{v.card.issuer}</div>
                </td>
                <td className="r num">{usd(v.summary.annualFee)}</td>
                <td className="r num">{usd(v.summary.includedValue)}</td>
                <td className="r num">{usd(v.summary.used)}</td>
                <td className="r num">{usd(v.summary.remaining)}</td>
                <td className={`r num ${v.summary.net >= 0 ? "pos" : "neg"}`}>{usd(v.summary.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <small>Net = benefits used minus annual fee. It ignores points earned on spend.</small>
      </section>

      {pointsByProgram.size > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <h2>Points balances</h2>
          <table>
            <tbody>
              {[...pointsByProgram.entries()].map(([pid, bal]) => {
                const p = getProgram(pid);
                const cpp = overrides[pid] ?? p.baselineCpp;
                return (
                  <tr key={pid}>
                    <td>{p.name}</td>
                    <td className="r num">{bal.toLocaleString()}</td>
                    <td className="r num">≈ {usd((bal * cpp) / 100)}</td>
                    <td className="r">
                      <small>at {cpp}¢</small>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Link href="/points/">How to spend them →</Link>
        </section>
      )}
    </>
  );
}

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "pos" | "neg" }) {
  return (
    <div className="panel kpi">
      <div className="label">{label}</div>
      <div className={`value ${tone ?? ""}`}>{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}
