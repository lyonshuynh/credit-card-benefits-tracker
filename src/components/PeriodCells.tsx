"use client";

import { useState, useTransition } from "react";
import { setUsage } from "@/app/actions";
import type { BenefitPeriodState } from "@/lib/benefits";

function money(n: number) {
  return n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`;
}

export function PeriodCells({
  userCardId,
  benefitKey,
  year,
  periods,
  today,
}: {
  userCardId: number;
  benefitKey: string;
  year: number;
  periods: BenefitPeriodState[];
  today: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, start] = useTransition();
  const active = open != null ? periods.find((p) => p.index === open) : undefined;

  const save = (amount: number) =>
    start(async () => {
      await setUsage({ userCardId, benefitKey, year, period: open!, amount });
      setOpen(null);
    });

  return (
    <div>
      <div className="periods">
        {periods.map((p) => {
          const status = !p.active ? "inactive" : p.used >= p.available ? "full" : p.used > 0 ? "partial" : "";
          const current = p.start <= today && today <= p.end ? " current" : "";
          return (
            <button
              type="button"
              key={p.index}
              className={`cell ${status}${current}`}
              disabled={!p.active || pending}
              title={p.active ? `${p.label}: ${money(p.used)} of ${money(p.available)} used` : "Not available in this period"}
              onClick={() => {
                setOpen(open === p.index ? null : p.index);
                setDraft(String(p.used > 0 ? p.used : p.available));
              }}
            >
              {p.label}
              <span className="amt">{p.active ? (p.used > 0 ? money(Math.min(p.used, p.available)) : money(p.available)) : "—"}</span>
            </button>
          );
        })}
      </div>
      {active && (
        <div className="cell-editor">
          <small>{active.label}:</small>
          <button type="button" className="primary" disabled={pending} onClick={() => save(active.available)}>
            Used all {money(active.available)}
          </button>
          <input
            type="number"
            min={0}
            step="0.01"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Amount used"
          />
          <button type="button" disabled={pending} onClick={() => save(Number(draft) || 0)}>
            Save amount
          </button>
          {active.used > 0 && (
            <button type="button" className="danger" disabled={pending} onClick={() => save(0)}>
              Clear
            </button>
          )}
          <button type="button" className="link" onClick={() => setOpen(null)}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
