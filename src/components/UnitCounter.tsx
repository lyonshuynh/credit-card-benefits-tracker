"use client";

import { useState, useTransition } from "react";
import { useData } from "./DataProvider";
import { usd } from "@/lib/format";
import type { BenefitPeriodState } from "@/lib/benefits";

/** "Visits remaining: [ 11 ] of 15" for counted benefits like lounge visits. Stores units used. */
export function UnitCounter({
  userCardId,
  benefitKey,
  year,
  period,
  count,
  valuePer,
  plural,
}: {
  userCardId: number;
  benefitKey: string;
  year: number;
  period: BenefitPeriodState;
  count: number;
  valuePer: number;
  plural: string;
}) {
  const { repo, reload } = useData();
  const remainingNow = count - (period.usedUnits ?? 0);
  const [draft, setDraft] = useState(String(remainingNow));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const n = Number(draft);
  const valid = Number.isInteger(n) && n >= 0 && n <= count;

  const save = () =>
    start(async () => {
      try {
        await repo.setUsage({ user_card_id: userCardId, benefit_key: benefitKey, year, period: period.index, amount: count - n });
        await reload();
        setError(null);
      } catch (e) {
        setError((e as Error).message);
      }
    });

  return (
    <div style={{ marginTop: 12 }}>
      <div className="inline" style={{ alignItems: "center" }}>
        <label style={{ margin: 0, display: "flex", alignItems: "center", gap: 10, color: "var(--ink)" }}>
          {plural[0].toUpperCase() + plural.slice(1)} remaining
          <input
            type="number"
            min={0}
            max={count}
            step={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            style={{ width: 80, marginTop: 0 }}
            disabled={!period.active || pending}
          />
          <span className="muted">of {count}</span>
        </label>
        <button type="button" onClick={save} disabled={!valid || pending || n === remainingNow}>
          {pending ? "Saving…" : "Save"}
        </button>
        <span className="num muted" style={{ fontSize: "0.9rem" }}>
          {valid ? `${count - n} used · ${usd(n * valuePer)} left at ${usd(valuePer)} each` : `Enter 0–${count}`}
        </span>
      </div>
      <div className="bar" style={{ marginTop: 10, maxWidth: 420 }}>
        <span style={{ width: `${((count - remainingNow) / count) * 100}%` }} />
      </div>
      {error && <div className="alert err" style={{ marginTop: 8 }}>{error}</div>}
    </div>
  );
}
