"use client";

import Link from "next/link";
import { useData } from "@/components/DataProvider";
import { CardArt } from "@/components/CardArt";
import { CategoryIcon, SCENARIO_ICONS } from "@/components/CategoryIcon";
import { listUserCards, programCppOverrides } from "@/lib/resolve";
import { buildGuide, creditTips, protectionTips, type Pick } from "@/lib/guide";
import { CATEGORY_LABELS } from "@/lib/benefits";
import { EARNING } from "@/lib/catalog/earning";

function fmtX(x: number) {
  return `${x % 1 === 0 ? x : x.toFixed(2).replace(/0$/, "")}x`;
}

function PickCell({ p, small = false }: { p: Pick; small?: boolean }) {
  return (
    <div className="with-art" style={{ alignItems: "flex-start", gap: small ? 10 : 14 }}>
      <span style={{ marginTop: 4 }}>
        <CardArt cardId={p.card.cardId} seed={p.card.id} image={p.card.image} width={small ? 34 : 48} />
      </span>
      <div style={{ minWidth: 0 }}>
        <div style={small ? { color: "var(--ink-2)" } : { fontFamily: "var(--serif)", fontSize: "1.2rem", lineHeight: 1.25 }}>
          {p.card.displayName}
        </div>
        <div className="num" style={{ fontSize: small ? "0.82rem" : "0.92rem", color: small ? "var(--muted)" : "var(--ink)" }}>
          {fmtX(p.x)} · about {p.pct.toFixed(1)}¢ per $1
        </div>
        {p.note && <small style={{ display: "block", fontSize: small ? "0.75rem" : undefined }}>{p.note}</small>}
      </div>
    </div>
  );
}

export default function GuidePage() {
  const { data } = useData();
  const cards = listUserCards(data);
  const overrides = programCppOverrides(data);

  if (!cards.length) {
    return (
      <section className="hero">
        <h1>Add your cards to get a guide.</h1>
        <p>
          <Link href="/settings/" className="btn primary">
            Add your cards
          </Link>
        </p>
      </section>
    );
  }

  const rows = buildGuide(cards, overrides);
  const credits = creditTips(cards).filter((c) => !c.fundedByBiltCash);
  const protections = protectionTips(cards);
  const noData = cards.filter((c) => !EARNING[c.cardId]);
  const byCat = new Map<string, typeof credits>();
  for (const c of credits) byCat.set(c.category, [...(byCat.get(c.category) ?? []), c]);

  return (
    <>
      <section className="hero" style={{ paddingBottom: 32 }}>
        <div className="eyebrow">Which card to use</div>
        <h1>The right card for each kind of spending.</h1>
        <p className="lede">
          Ranked by what you actually get back: points per dollar times what those points are worth. Point values come from the
          benchmarks on <Link href="/points/">Points</Link>, or your own if you&apos;ve set them there.
        </p>
      </section>

      <nav className="jump" aria-label="Jump to a category">
        {rows.map(({ scenario, best }) => (
          <a key={scenario.key} href={`#cat-${scenario.key}`} title={best ? `${scenario.label}: ${best.card.displayName}` : scenario.label}>
            <CategoryIcon name={SCENARIO_ICONS[scenario.key]} size={18} />
            <span>{scenario.label.replace(" booked with the airline", "").replace(" booked directly", "").replace(" booked through a card's travel site", " (portal)")}</span>
          </a>
        ))}
      </nav>

      <section>
        <h2 style={{ marginBottom: 16 }}>Everyday spending and travel</h2>
        <div>
          {rows.map(({ scenario, best, runnerUp, instead }) => (
            <div key={scenario.key} id={`cat-${scenario.key}`} className="guide-row">
              <div className="guide-cat">
                <span className="guide-icon">
                  <CategoryIcon name={SCENARIO_ICONS[scenario.key]} />
                </span>
                <div>
                  <div style={{ fontWeight: 500 }}>{scenario.label}</div>
                  {scenario.hint && <small style={{ display: "block", maxWidth: 240 }}>{scenario.hint}</small>}
                </div>
              </div>
              <div>{best ? <PickCell p={best} /> : <span className="muted">None of your cards earns extra here.</span>}</div>
              <div>
                {runnerUp && best && runnerUp.pct < best.pct ? (
                  <>
                    <div className="eyebrow" style={{ fontSize: "0.7rem", marginBottom: 6 }}>
                      Next best
                    </div>
                    <PickCell p={runnerUp} small />
                  </>
                ) : runnerUp && best ? (
                  <>
                    <div className="eyebrow" style={{ fontSize: "0.7rem", marginBottom: 6 }}>
                      Tied
                    </div>
                    <PickCell p={runnerUp} small />
                  </>
                ) : null}
              </div>
              {instead && (
                <div className="guide-instead">
                  <CardArt cardId={instead.card.cardId} seed={instead.card.id} image={instead.card.image} width={34} />
                  <p>
                    <strong>Pay with {instead.card.displayName} instead</strong> when {instead.when}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
        {noData.length > 0 && (
          <p style={{ marginTop: 12 }}>
            <small>
              {noData.map((c) => c.displayName).join(", ")} {noData.length === 1 ? "has" : "have"} no earning data, so{" "}
              {noData.length === 1 ? "it's" : "they're"} treated as 1x on everything.
            </small>
          </p>
        )}
      </section>

      <div className="columns" style={{ marginTop: 80 }}>
        <section className="main">
          <h2>Credits to use on purpose</h2>
          <p className="muted" style={{ marginBottom: 20 }}>
            These only pay out when you use the right card at the right merchant.
          </p>
          {[...byCat.entries()].map(([cat, items]) => (
            <div key={cat} style={{ marginBottom: 24 }}>
              <h3>{CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS] ?? cat}</h3>
              <div className="ledger">
                {items.map((c) => (
                  <div key={`${c.card.id}-${c.name}`} style={{ alignItems: "center" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <CardArt cardId={c.card.cardId} seed={c.card.id} image={c.card.image} width={30} />
                      <span>{c.name}</span>
                    </span>
                    <Link href={`/card/?id=${c.card.id}`} className="muted" style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      {c.card.displayName}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <aside className="side">
          {protections.length > 0 && (
            <div>
              <h2>When protection matters more than points</h2>
              <div className="ledger">
                {protections.map((t) => (
                  <div key={t.label} style={{ flexDirection: "column", gap: 8 }}>
                    <span>{t.label}</span>
                    <span style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                      {t.cards.map((c) => (
                        <span key={c.id} style={{ display: "inline-flex", alignItems: "center", gap: 6 }} className="muted">
                          <CardArt cardId={c.cardId} seed={c.id} image={c.image} width={22} />
                          {c.displayName}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <p className="note">
            Before an annual fee renews, check its card page: if you rarely reach for a card here, its credits have to carry the fee.
          </p>
        </aside>
      </div>

      <p style={{ marginTop: 56 }}>
        <small>
          Earning rates are from each card&apos;s published terms as of December 2026. Category rules (what counts as dining,
          groceries or travel) are set by the issuer and merchant codes, and spending caps reset on the issuer&apos;s schedule.
        </small>
      </p>
    </>
  );
}
