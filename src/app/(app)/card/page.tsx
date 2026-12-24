"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useData } from "@/components/DataProvider";
import { cardYearViews } from "@/lib/resolve";
import { CATEGORY_LABELS } from "@/lib/benefits";
import { FREQUENCY_LABELS, usd, yearFromParam } from "@/lib/format";
import { getProgram } from "@/lib/catalog/programs";
import { YearPicker } from "@/components/YearPicker";
import { Bar } from "@/components/Bar";
import { PeriodCells } from "@/components/PeriodCells";
import { UnitCounter } from "@/components/UnitCounter";
import { CardArt } from "@/components/CardArt";
import { ActionForm } from "@/components/ActionForm";
import { addCustomBenefit, deleteCustomBenefit, setBenefitSetting, updatePoints } from "@/lib/mutations";
import { MonthDayPicker } from "@/components/MonthDayPicker";
import { endFromStart, labelMd, prettyDate } from "@/lib/dates";
import { groupPerks, PERK_GROUP_LABELS } from "@/lib/perks";

export default function Page() {
  return (
    <Suspense>
      <CardPage />
    </Suspense>
  );
}

const PERIOD_WORD: Record<string, string> = { monthly: "month", quarterly: "quarter", semiannual: "half" };

function CardPage() {
  const { data } = useData();
  const params = useSearchParams();
  const id = Number(params.get("id"));
  const year = yearFromParam(params.get("year"));
  const view = cardYearViews(data, year).find((v) => v.card.id === id);
  if (!view)
    return (
      <p>
        Card not found. <Link href="/cards/">Back to your cards</Link>
      </p>
    );
  const { card, states, summary } = view;
  const today = new Date().toISOString().slice(0, 10);
  const program = getProgram(card.programId);

  return (
    <>
      <div className="page-head">
        <div className="with-art" style={{ gap: 22 }}>
          <CardArt cardId={card.cardId} seed={card.id} image={card.image} width={132} label={card.catalogName} />
          <div>
            <div className="issuer">{card.issuer || "Custom card"}</div>
            <h1>{card.displayName}</h1>
            {card.nickname && <small>{card.catalogName}</small>}
          </div>
        </div>
        <YearPicker year={year} basePath="/card/" extra={`id=${card.id}&`} />
      </div>

      <div className="grid kpis">
        <div className="panel kpi">
          <div className="label">Annual fee</div>
          <div className="value">{usd(summary.annualFee)}</div>
        </div>
        <div className="panel kpi">
          <div className="label">Value counted</div>
          <div className="value">{usd(summary.includedValue)}</div>
          {summary.faceValue > summary.includedValue && <div className="sub">{usd(summary.faceValue)} face value</div>}
        </div>
        <div className="panel kpi">
          <div className="label">Used</div>
          <div className="value">{usd(summary.used)}</div>
          <Bar used={summary.used} total={summary.includedValue} />
        </div>
        <div className="panel kpi">
          <div className="label">Unused</div>
          <div className="value">{usd(summary.remaining)}</div>
        </div>
        <div className="panel kpi">
          <div className="label">Net vs. fee</div>
          <div className={`value ${summary.net >= 0 ? "pos" : "neg"}`}>{usd(summary.net)}</div>
        </div>
      </div>

      <section className="panel">
        <h2>Benefits</h2>
        <p className="muted" style={{ fontSize: "0.85rem" }}>
          Click a period to log usage. The outlined cell is the current period. Use “Adjust” to exclude benefits you won’t use or
          change a value (e.g. what a companion certificate is worth to you).
        </p>
        {!states.length && <p>No benefits on this card yet. Add your own below.</p>}
        {states.map((s) => {
          const b = s.benefit;
          return (
            <div id={b.key} key={b.key} className={`benefit${b.included ? "" : " excluded"}`}>
              <div className="benefit-head">
                <div>
                  <strong>{b.name}</strong>
                  <span className="tag grey">{FREQUENCY_LABELS[b.frequency]}</span>
                  <span className="tag grey">{CATEGORY_LABELS[b.category]}</span>
                  {b.enrollmentRequired && <span className="tag warn">Enrollment</span>}
                  {b.resetSource !== "calendar" && (
                    <span className="tag">Expires {labelMd(endFromStart(b.reset))} each year</span>
                  )}
                  {b.needsAnniversary && (
                    <Link href="/settings/" className="tag warn">
                      Resets on card anniversary: set it
                    </Link>
                  )}
                  {b.estimatedValue && <span className="tag">Estimated value</span>}
                  {b.fundedBy === "bilt-cash" && (
                    <span className="tag grey" title="You spend Bilt Cash on this, so it isn't counted in totals by default.">
                      Paid with Bilt Cash
                    </span>
                  )}
                  {b.custom && <span className="tag">Custom</span>}
                  {!b.included && <span className="tag grey">Not counted</span>}
                  {b.description && (
                    <div>
                      <small>{b.description}</small>
                    </div>
                  )}
                  {b.resetSource !== "calendar" && (
                    <div>
                      <small>
                        This benefit year: {prettyDate(s.start)} – {prettyDate(s.end)}
                      </small>
                    </div>
                  )}
                  {b.validUntil && (
                    <div>
                      <small>Benefit ends {prettyDate(b.validUntil)}</small>
                    </div>
                  )}
                </div>
                <div className="num" style={{ textAlign: "right" }}>
                  {usd(s.used, true)} / {usd(s.available, true)}
                  <div>
                    <small>{usd(s.remaining, true)} left</small>
                  </div>
                </div>
              </div>
              {b.unit ? (
                <UnitCounter
                  key={`${b.key}-${year}-${s.periods[0].usedRaw}`}
                  userCardId={card.id}
                  benefitKey={b.key}
                  year={year}
                  period={s.periods[0]}
                  count={b.unit.count}
                  valuePer={b.amount}
                  plural={b.unit.plural}
                />
              ) : (
                <PeriodCells userCardId={card.id} benefitKey={b.key} year={year} periods={s.periods} today={today} />
              )}
              <details style={{ marginTop: 8 }}>
                <summary>Adjust</summary>
                <ActionForm mutate={setBenefitSetting} submitLabel="Save" submitClass="" className="inline" showOk={false}>
                  <input type="hidden" name="userCardId" value={card.id} />
                  <input type="hidden" name="benefitKey" value={b.key} />
                  <label className="check">
                    <input type="checkbox" name="included" defaultChecked={b.included} /> Count this benefit
                  </label>
                  <label>
                    Value per {b.unit ? b.unit.singular : PERIOD_WORD[b.frequency] ?? "period"} ($)
                    <input name="amount" type="number" step="0.01" min={0} placeholder={String(b.amount)} style={{ width: 120 }} />
                  </label>
                  <label>
                    Benefit year
                    <select name="resetMode" defaultValue={b.resetSource === "custom" ? "custom" : "default"} style={{ width: 230 }}>
                      <option value="default">
                        {b.defaultReset
                          ? `${b.defaultReset.label} (expires ${labelMd(endFromStart(b.reset))})`
                          : b.cardmemberYear
                          ? card.anniversary
                            ? `Card anniversary (expires ${labelMd(endFromStart(card.anniversary))})`
                            : "Card anniversary (not set yet)"
                          : "Calendar year (expires Dec 31)"}
                      </option>
                      {(b.cardmemberYear || b.defaultReset) && <option value="calendar">Calendar year (expires Dec 31)</option>}
                      <option value="custom">Expires on a specific date…</option>
                    </select>
                  </label>
                  <label>
                    Expires on (if specific date)
                    <MonthDayPicker prefix="resetEnd" value={b.resetSource === "custom" ? endFromStart(b.reset) : null} />
                  </label>
                </ActionForm>
                <small>Leave value blank to use the default. Changing the benefit year doesn&apos;t move usage you already logged.</small>
                {b.custom && (
                  <ActionForm mutate={deleteCustomBenefit} submitLabel="Delete custom benefit" submitClass="danger" showOk={false}>
                    <input type="hidden" name="userCardId" value={card.id} />
                    <input type="hidden" name="benefitKey" value={b.key} />
                  </ActionForm>
                )}
              </details>
            </div>
          );
        })}
      </section>

      {card.perks.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <h2>Travel perks &amp; protections</h2>
          <p className="muted" style={{ fontSize: "0.85rem" }}>
            Not counted in dollar totals. See all your cards side by side on <Link href="/perks/">Travel perks</Link>.
          </p>
          <div className="grid two">
            {groupPerks(card.perks).map(([g, items]) => (
              <div key={g}>
                <h3>{PERK_GROUP_LABELS[g]}</h3>
                <ul className="plain">
                  {items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid two" style={{ marginTop: 16 }}>
        <section className="panel">
          <h2>Add a benefit</h2>
          <p className="muted" style={{ fontSize: "0.85rem" }}>
            For targeted offers, retention credits, or anything missing from the catalog.
          </p>
          <ActionForm mutate={addCustomBenefit} submitLabel="Add benefit">
            <input type="hidden" name="userCardId" value={card.id} />
            <label>
              Name
              <input name="name" required />
            </label>
            <div className="inline">
              <label style={{ flex: 1 }}>
                Amount per period ($)
                <input name="amount" type="number" step="0.01" min={0} required />
              </label>
              <label style={{ flex: 1 }}>
                Frequency
                <select name="frequency" defaultValue="annual">
                  {Object.entries(FREQUENCY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ flex: 1 }}>
                Category
                <select name="category" defaultValue="other">
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Notes
              <input name="description" />
            </label>
          </ActionForm>
        </section>

        <section className="panel">
          <h2>Points on this card</h2>
          <ActionForm mutate={updatePoints} submitLabel="Update" submitClass="" className="inline">
            <input type="hidden" name="userCardId" value={card.id} />
            <label style={{ flex: 1 }}>
              {program.name} balance
              <input name="pointsBalance" type="number" min={0} defaultValue={card.pointsBalance} />
            </label>
          </ActionForm>
          <p style={{ marginTop: 8 }}>
            <Link href="/points/">See redemption advice →</Link>
          </p>
          {card.earning.length > 0 && (
            <>
              <h3>Earning</h3>
              <ul className="plain">
                {card.earning.map((e) => (
                  <li key={e}>
                    <small>{e}</small>
                  </li>
                ))}
              </ul>
            </>
          )}
          {card.verifiedAt && (
            <small>
              Catalog data checked {card.verifiedAt}. {card.sourceNote} Card terms change often; confirm amounts in your issuer
              account.
            </small>
          )}
        </section>
      </div>
    </>
  );
}
