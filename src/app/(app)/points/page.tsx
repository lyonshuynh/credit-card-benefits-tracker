"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useData } from "@/components/DataProvider";
import { ActionForm } from "@/components/ActionForm";
import { CardArt } from "@/components/CardArt";
import { listUserCards, programCppOverrides } from "@/lib/resolve";
import { isGoal } from "@/lib/mutations";
import { adviseProgram, GOAL_LABELS, type Holding } from "@/lib/advice";
import type { Goal } from "@/lib/catalog/types";
import { usd } from "@/lib/format";
import { setProgramCpp } from "@/lib/mutations";

const EFFORT: Record<string, string> = { low: "Easy", medium: "Some effort", high: "Research needed" };

export default function Page() {
  return (
    <Suspense>
      <PointsPage />
    </Suspense>
  );
}

function PointsPage() {
  const { data } = useData();
  const g = useSearchParams().get("goal");
  const goal: Goal = isGoal(g) ? g : data.profile.goal;
  const cards = listUserCards(data);
  const overrides = programCppOverrides(data);

  const holdings = new Map<string, Holding & { cards: typeof cards }>();
  for (const c of cards) {
    const h = holdings.get(c.programId) ?? { programId: c.programId, balance: 0, cardIds: [], cards: [] };
    h.balance += c.pointsBalance;
    h.cardIds.push(c.cardId);
    h.cards.push(c);
    holdings.set(c.programId, h);
  }
  const advice = [...holdings.values()]
    .map((h) => ({ h, a: adviseProgram(h, goal, overrides[h.programId]) }))
    .sort((x, y) => y.a.baselineValue - x.a.baselineValue);
  const total = advice.reduce((s, x) => s + x.a.baselineValue, 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Points advice</h1>
          <small>
            Estimated value {usd(total)} across {advice.length} program{advice.length === 1 ? "" : "s"}. Update balances on each
            card page or in Profile &amp; cards.
          </small>
        </div>
      </div>

      <section className="panel">
        <h3>What do you want from your points?</h3>
        <div className="inline">
          {(Object.keys(GOAL_LABELS) as Goal[]).map((k) => (
            <Link key={k} href={`/points/?goal=${k}`} className={`btn${k === goal ? " primary" : ""}`}>
              {GOAL_LABELS[k]}
            </Link>
          ))}
        </div>
      </section>

      {!advice.length && (
        <p style={{ marginTop: 16 }}>
          Add cards and enter balances in <Link href="/settings/">Profile &amp; cards</Link>.
        </p>
      )}

      {advice.map(({ h, a }) => (
        <section className="panel" key={a.programId} style={{ marginTop: 16 }}>
          <div className="page-head" style={{ marginBottom: 8 }}>
            <div>
              <h2 style={{ marginBottom: 0 }}>{a.programName}</h2>
              <small>
                {h.cards.map((c) => (
                  <span key={c.id} style={{ display: "inline-flex", alignItems: "center", gap: 6, marginRight: 14 }}>
                    <CardArt cardId={c.cardId} seed={c.id} image={c.image} width={22} />
                    {c.displayName}: {c.pointsBalance.toLocaleString()}
                  </span>
                ))}
              </small>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="num" style={{ fontSize: "1.4rem", fontWeight: 650 }}>
                {a.balance.toLocaleString()} {a.unit}
              </div>
              <small>
                ≈ {usd(a.baselineValue)} at {a.cpp}¢ {a.cppIsOverride ? "(your value)" : "(benchmark)"}
              </small>
            </div>
          </div>

          {a.balance === 0 ? (
            <p className="muted">No balance entered yet.</p>
          ) : (
            <>
              {a.best && (
                <div className="alert ok">
                  <strong>Recommended:</strong> {a.best.option.name} — about {usd(a.best.valueLow)}
                  {a.best.valueHigh !== a.best.valueLow && `–${usd(a.best.valueHigh)}`}.{" "}
                  <span style={{ color: "var(--ink)" }}>{a.best.option.description}</span>
                </div>
              )}
              {a.easiest && (
                <p>
                  <strong>Low-effort fallback:</strong> {a.easiest.option.name} ≈ {usd(a.easiest.valueLow)}.
                </p>
              )}
              {a.notes.map((n) => (
                <p key={n}>
                  <small>{n}</small>
                </p>
              ))}
              {a.avoid.length > 0 && (
                <p>
                  <span className="tag warn">Avoid</span>{" "}
                  <small>
                    {a.avoid.map((r) => `${r.option.name} (≈ ${usd(r.valueHigh)})`).join("; ")}
                  </small>
                </p>
              )}
            </>
          )}

          <details>
            <summary>All options</summary>
            <table>
              <thead>
                <tr>
                  <th>Option</th>
                  <th>Effort</th>
                  <th className="r">¢/pt</th>
                  <th className="r">Est. value</th>
                </tr>
              </thead>
              <tbody>
                {a.ranked.map((r) => (
                  <tr key={r.option.key} style={{ opacity: r.unlocked ? 1 : 0.5 }}>
                    <td>
                      {r.option.name}
                      {!r.unlocked && <span className="tag grey">Needs another card</span>}
                      {r.matchesGoal && r.unlocked && <span className="tag">Fits goal</span>}
                      <div>
                        <small>{r.option.description}</small>
                      </div>
                    </td>
                    <td>
                      <small>{EFFORT[r.option.effort]}</small>
                    </td>
                    <td className="r num">
                      {r.option.cppLow === r.option.cppHigh ? r.option.cppLow : `${r.option.cppLow}–${r.option.cppHigh}`}
                    </td>
                    <td className="r num">
                      {usd(r.valueLow)}
                      {r.valueHigh !== r.valueLow && `–${usd(r.valueHigh)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {a.tips.length > 0 && (
              <ul className="plain" style={{ marginTop: 8 }}>
                {a.tips.map((t) => (
                  <li key={t}>
                    <small>{t}</small>
                  </li>
                ))}
              </ul>
            )}
            <ActionForm mutate={setProgramCpp} submitLabel="Save" submitClass="" className="inline" showOk={false}>
              <input type="hidden" name="programId" value={a.programId} />
              <label>
                Your value for this program (¢/pt, blank = benchmark)
                <input name="cpp" type="number" step="0.05" min={0} placeholder={String(a.cpp)} style={{ width: 140 }} />
              </label>
            </ActionForm>
          </details>
        </section>
      ))}

      <p style={{ marginTop: 16 }}>
        <small>
          Cent-per-point ranges are rules of thumb based on late-2026 published valuations, not quotes. Award prices are dynamic:
          always compare the points price to the cash price before transferring, and confirm award space first because transfers
          can’t be reversed.
        </small>
      </p>
    </>
  );
}
