"use client";

import Link from "next/link";
import { useData } from "@/components/DataProvider";
import { listUserCards } from "@/lib/resolve";
import { CardArt } from "@/components/CardArt";
import { classifyPerk, PERK_GROUP_LABELS, PERK_GROUP_ORDER } from "@/lib/perks";

export default function PerksPage() {
  const { data } = useData();
  const cards = listUserCards(data).filter((c) => c.perks.length > 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Travel perks</h1>
          <small>Lounge access, status and protections across your cards. Check the issuer&apos;s terms before you rely on one.</small>
        </div>
      </div>

      {!cards.length && (
        <p>
          No cards with listed perks yet. <Link href="/settings/">Add your cards</Link>.
        </p>
      )}

      {PERK_GROUP_ORDER.map((g) => {
        const rows = cards
          .map((c) => ({ card: c, items: c.perks.filter((p) => classifyPerk(p) === g) }))
          .filter((r) => r.items.length);
        if (!rows.length) return null;
        return (
          <section className="panel" key={g} style={{ marginBottom: 16 }}>
            <h2>{PERK_GROUP_LABELS[g]}</h2>
            <table>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.card.id}>
                    <td style={{ width: "28%" }}>
                      <div className="with-art">
                        <CardArt cardId={r.card.cardId} seed={r.card.id} image={r.card.image} width={44} />
                        <div>
                          <Link href={`/card/?id=${r.card.id}`}>{r.card.displayName}</Link>
                          <div className="issuer">{r.card.issuer}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <ul className="plain">
                        {r.items.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
    </>
  );
}
