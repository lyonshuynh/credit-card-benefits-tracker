"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useData } from "@/components/DataProvider";
import { BeforeItResets, type ResetItem } from "@/components/BeforeItResets";
import { CardArt } from "@/components/CardArt";
import { cardYearViews, currentPeriodStates, programCppOverrides } from "@/lib/resolve";
import { CATEGORY_LABELS, expiringNow, round } from "@/lib/benefits";
import { getProgram } from "@/lib/catalog/programs";
import { pct, usd, yearFromParam } from "@/lib/format";
import { MONTH_NAMES, prettyDate } from "@/lib/dates";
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
  const today = new Date();
  const thisYear = today.getFullYear();
  const isCurrentYear = year === thisYear;

  if (!views.length) {
    return (
      <section className="hero">
        <h1>Start with the cards in your wallet.</h1>
        <p className="lede">Add each card you hold and this page will show what its benefits are worth and what&apos;s still unused.</p>
        <p>
          <Link href="/settings/" className="btn primary">
            Add your cards
          </Link>
        </p>
      </section>
    );
  }

  const t = views.reduce(
    (a, v) => ({
      fees: a.fees + v.summary.annualFee,
      value: a.value + v.summary.includedValue,
      used: a.used + v.summary.used,
      remaining: a.remaining + v.summary.remaining,
    }),
    { fees: 0, value: 0, used: 0, remaining: 0 },
  );
  const net = round(t.used - t.fees);

  const resetItems: ResetItem[] = isCurrentYear
    ? currentPeriodStates(data, today).flatMap((v) =>
        expiringNow(v.states, today).map((e) => ({ ...e, userCardId: v.card.id, cardName: v.card.displayName, cardId: v.card.cardId, cardImage: v.card.image })),
      )
    : [];
  const soonWindow = 30;
  const soon = resetItems.filter((i) => i.daysLeft <= soonWindow);
  const soonTotal = round(soon.reduce((s, i) => s + i.remaining, 0));
  const biggest = [...soon].sort((a, b) => b.remaining - a.remaining)[0];

  const categories: Record<string, { available: number; used: number }> = {};
  for (const v of views)
    for (const [k, c] of Object.entries(v.summary.byCategory)) {
      const x = (categories[k] ??= { available: 0, used: 0 });
      x.available += c.available;
      x.used += c.used;
    }

  const overrides = programCppOverrides(data);
  const points = new Map<string, number>();
  for (const v of views)
    if (v.card.pointsBalance > 0) points.set(v.card.programId, (points.get(v.card.programId) ?? 0) + v.card.pointsBalance);

  const asOf = isCurrentYear
    ? `${year} · through ${MONTH_NAMES[today.getMonth()]} ${today.getDate()}`
    : year < thisYear
      ? `${year} · full year`
      : `${year} · ahead`;

  return (
    <>
      <section className="hero">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "baseline" }} className="eyebrow">
          <span>{asOf}</span>
          <span className="yearlinks">
            {[thisYear - 2, thisYear - 1, thisYear, thisYear + 1].map((y) => (
              <Link key={y} href={`/dashboard/?year=${y}`} className={y === year ? "active" : ""}>
                {y}
              </Link>
            ))}
          </span>
        </div>

        <h1>
          {isCurrentYear || year < thisYear ? (
            <>
              You{isCurrentYear ? "’ve put" : " put"} <em>{usd(t.used)}</em> of your cards’ {usd(t.value)} to work
              {isCurrentYear ? " this year." : ` in ${year}.`}
            </>
          ) : (
            <>Your cards are set to offer {usd(t.value)} in {year}.</>
          )}
        </h1>

        <p className="lede">
          {net >= 0 ? (
            <>That covers your {usd(t.fees)} in annual fees with {usd(net)} to spare.</>
          ) : (
            <>That’s {usd(-net)} short of covering your {usd(t.fees)} in annual fees.</>
          )}{" "}
          {t.remaining > 0 && <>Another {usd(t.remaining)} is still on the table</>}
          {soonTotal > 0 ? <>, and {usd(soonTotal)} of it resets in the next {soonWindow} days.</> : t.remaining > 0 ? "." : ""}
        </p>

        <div className="progress" role="img" aria-label={`${Math.round(pct(t.used, t.value))}% of benefit value used`}>
          <span style={{ width: `${pct(t.used, t.value)}%` }} />
          {t.value > 0 && t.fees <= t.value && <i style={{ left: `${pct(t.fees, t.value)}%` }} />}
        </div>
        <div className="progress-labels">
          <span>Used {Math.round(pct(t.used, t.value))}%</span>
          {t.value > 0 && t.fees <= t.value && <span>Fees break even at {Math.round(pct(t.fees, t.value))}%</span>}
        </div>
      </section>

      <div className="columns">
        <section className="main">
          <h2>Before it resets</h2>
          {isCurrentYear ? (
            <>
              <p className="muted" style={{ margin: 0 }}>
                Unused credits in the current period, soonest first. Tick one once you&apos;ve used it.
              </p>
              <BeforeItResets items={resetItems} />
            </>
          ) : (
            <p className="muted">
              Shown for the current year. <Link href="/dashboard/">Go to {thisYear}</Link>.
            </p>
          )}
        </section>

        <aside className="side">
          {points.size > 0 && (
            <div>
              <h2>Points on hand</h2>
              <div className="ledger">
                {[...points.entries()].map(([pid, bal]) => {
                  const p = getProgram(pid);
                  const cpp = overrides[pid] ?? p.baselineCpp;
                  return (
                    <div key={pid}>
                      <span>{p.name}</span>
                      <span className="num" title={`≈ ${usd((bal * cpp) / 100)} at ${cpp}¢`}>
                        {bal.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p style={{ marginTop: 14 }}>
                <Link href="/points/">How to spend them →</Link>
              </p>
            </div>
          )}

          {biggest && (
            <p className="note">
              Largest unused credit: {biggest.benefitName} on your {biggest.cardName.replace(/^The /, "")}, {usd(biggest.remaining)}.
              It resets after {prettyDate(biggest.end).replace(/, \d{4}$/, "")}.
            </p>
          )}

          <div>
            <h2>Where the value is</h2>
            <div className="ledger">
              {Object.entries(categories)
                .sort((a, b) => b[1].available - a[1].available)
                .map(([k, c]) => (
                  <div key={k} style={{ flexDirection: "column", gap: 6 }}>
                    <span style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>{CATEGORY_LABELS[k as BenefitCategory] ?? k}</span>
                      <span className="num muted">
                        {usd(c.used)} / {usd(c.available)}
                      </span>
                    </span>
                    <span className="bar">
                      <span style={{ width: `${pct(c.used, c.available)}%` }} />
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </aside>
      </div>

      <section style={{ marginTop: 88 }}>
        <h2 style={{ marginBottom: 24 }}>Card by card</h2>
        <div>
          {views.map((v) => (
            <div className="cardrow" key={v.card.id}>
              <div className="with-art">
                <CardArt cardId={v.card.cardId} seed={v.card.id} image={v.card.image} width={56} />
                <div>
                  <Link href={`/card/?id=${v.card.id}&year=${year}`} className="name">
                    {v.card.displayName}
                  </Link>
                  <div className="issuer">{usd(v.summary.annualFee)} fee</div>
                </div>
              </div>
              <div className="bar">
                <span style={{ width: `${pct(v.summary.used, v.summary.includedValue)}%` }} />
              </div>
              <div className="num">
                {usd(v.summary.used)} <span className="muted">of {usd(v.summary.includedValue)}</span>
              </div>
              <div className={`num ${v.summary.net >= 0 ? "pos" : "neg"}`} style={{ textAlign: "right" }}>
                {v.summary.net >= 0 ? "+" : "−"}
                {usd(Math.abs(v.summary.net))}
              </div>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 14 }}>
          <small>
            Net is benefits used minus the annual fee; it ignores points earned on spending. Benefit years that don’t start Jan 1
            count under the calendar year they mostly fall in.
          </small>
        </p>
      </section>
    </>
  );
}
