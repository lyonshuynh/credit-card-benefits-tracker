"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useData } from "@/components/DataProvider";
import { cardYearViews } from "@/lib/resolve";
import { usd, yearFromParam } from "@/lib/format";
import { YearPicker } from "@/components/YearPicker";
import { Bar } from "@/components/Bar";
import { CardArt } from "@/components/CardArt";

export default function Page() {
  return (
    <Suspense>
      <CardsPage />
    </Suspense>
  );
}

function CardsPage() {
  const { data } = useData();
  const year = yearFromParam(useSearchParams().get("year"));
  const views = cardYearViews(data, year);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Track usage</h1>
          <small>Pick a card to log which benefits you've used.</small>
        </div>
        <YearPicker year={year} basePath="/cards/" />
      </div>
      {!views.length && (
        <p>
          No cards yet. <Link href="/settings/">Add your cards</Link>.
        </p>
      )}
      <div className="grid two">
        {views.map((v) => (
          <Link key={v.card.id} href={`/card/?id=${v.card.id}&year=${year}`} className="panel card-tile">
            <div className="with-art" style={{ marginBottom: 12 }}>
              <CardArt cardId={v.card.cardId} seed={v.card.id} image={v.card.image} width={96} />
              <div>
                <div className="issuer">{v.card.issuer || "Custom"}</div>
                <h2 style={{ margin: 0 }}>{v.card.displayName}</h2>
              </div>
            </div>
            <Bar used={v.summary.used} total={v.summary.includedValue} />
            <p style={{ marginTop: 8 }}>
              <span className="num">{usd(v.summary.used)}</span> used of{" "}
              <span className="num">{usd(v.summary.includedValue)}</span> ·{" "}
              <span className="num">{usd(v.summary.remaining)}</span> left
            </p>
            <small>
              {v.states.filter((s) => s.benefit.included).length} benefits tracked · {usd(v.summary.annualFee)} fee
            </small>
          </Link>
        ))}
      </div>
    </>
  );
}
