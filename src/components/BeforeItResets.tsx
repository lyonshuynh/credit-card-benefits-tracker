"use client";

import { useState, useTransition } from "react";
import { useData } from "./DataProvider";
import { usd } from "@/lib/format";
import { prettyDate } from "@/lib/dates";
import type { ExpiringItem } from "@/lib/benefits";
import { CardArt } from "./CardArt";

export interface ResetItem extends ExpiringItem {
  userCardId: number;
  cardName: string;
  cardId: string;
  cardImage: string | null;
}

const itemKey = (i: ResetItem) => `${i.userCardId}|${i.benefitKey}|${i.year}|${i.periodIndex}`;

/** Days within which a reset group is shown open; later groups sit behind "Later". */
const SOON_DAYS = 45;

/**
 * Unused credits grouped by the day they reset. Ticking one marks the period fully used; unticking restores
 * whatever was logged before. Ticked items stay on screen (struck through) until the page is reloaded.
 */
export function BeforeItResets({ items }: { items: ResetItem[] }) {
  const { repo, reload } = useData();
  const [done, setDone] = useState<Record<string, ResetItem>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const all = [...items];
  for (const [k, it] of Object.entries(done)) if (!items.some((i) => itemKey(i) === k)) all.push(it);
  all.sort((a, b) => a.daysLeft - b.daysLeft || b.remaining - a.remaining);

  const toggle = (it: ResetItem, checked: boolean) =>
    start(async () => {
      const k = itemKey(it);
      try {
        await repo.setUsage({
          user_card_id: it.userCardId,
          benefit_key: it.benefitKey,
          year: it.year,
          period: it.periodIndex,
          amount: checked ? it.fullRaw : it.usedRaw,
        });
        setDone((d) => {
          const n = { ...d };
          if (checked) n[k] = it;
          else delete n[k];
          return n;
        });
        setError(null);
        await reload();
      } catch (e) {
        setError((e as Error).message);
      }
    });

  const groups = new Map<string, ResetItem[]>();
  for (const it of all) groups.set(it.end, [...(groups.get(it.end) ?? []), it]);
  const soon = [...groups].filter(([, g]) => g[0].daysLeft <= SOON_DAYS);
  const later = [...groups].filter(([, g]) => g[0].daysLeft > SOON_DAYS);

  const renderGroup = ([end, g]: [string, ResetItem[]], isLater = false) => (
    <div key={end} style={{ display: "contents" }}>
      <div className={`when${isLater ? " later" : ""}`}>
        <b>{g[0].daysLeft}</b>
        <span>
          {g[0].daysLeft === 1 ? "day" : "days"} · {prettyDate(end).replace(/, \d{4}$/, "")}
        </span>
      </div>
      <ul>
        {g.map((it) => {
          const k = itemKey(it);
          const isDone = k in done;
          return (
            <li key={k}>
              <label className={`reset-item${isDone ? " done" : ""}`}>
                <input
                  type="checkbox"
                  checked={isDone}
                  disabled={pending}
                  onChange={(e) => toggle(it, e.target.checked)}
                  aria-label={`Mark ${it.benefitName} on ${it.cardName} as used`}
                />
                <span style={{ marginTop: 3 }}>
                  <CardArt cardId={it.cardId} seed={it.userCardId} image={it.cardImage} width={26} />
                </span>
                <span className="what">
                  <span>
                    <span className="name">{it.benefitName}</span>
                    {it.periodLabel && !/^\d{4}$/.test(it.periodLabel) && !it.periodLabel.startsWith("ends") && (
                      <span className="card">, {it.periodLabel}</span>
                    )}{" "}
                    <span className="card">· {it.cardName}</span>
                  </span>
                  <span className="amt">
                    {it.unitsLeft != null && !isDone && (
                      <span className="card" style={{ marginRight: 8 }}>
                        {it.unitsLeft} {it.unitLabel} left ·
                      </span>
                    )}
                    {usd(isDone ? it.available - it.used : it.remaining)}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );

  if (!all.length) return <p className="muted">Nothing left to use in the current periods. Nicely done.</p>;

  return (
    <>
      {error && <div className="alert err">{error}</div>}
      <div className="resets">{soon.map((g) => renderGroup(g))}</div>
      {later.length > 0 && (
        <details style={{ marginTop: 28 }}>
          <summary>
            Later ({later.reduce((n, [, g]) => n + g.length, 0)} more, resetting after{" "}
            {SOON_DAYS} days)
          </summary>
          <div className="resets">{later.map((g) => renderGroup(g, true))}</div>
        </details>
      )}
    </>
  );
}
