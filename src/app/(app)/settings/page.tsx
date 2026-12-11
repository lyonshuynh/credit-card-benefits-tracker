"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useData } from "@/components/DataProvider";
import { listUserCards } from "@/lib/resolve";
import { CARDS, CUSTOM_CARD_ID } from "@/lib/catalog/cards";
import { PROGRAMS } from "@/lib/catalog/programs";
import { GOAL_LABELS } from "@/lib/advice";
import { usd } from "@/lib/format";
import { ActionForm } from "@/components/ActionForm";
import { MonthDayPicker } from "@/components/MonthDayPicker";
import { CardArt } from "@/components/CardArt";
import { CardPhotoInput } from "@/components/CardPhotoInput";
import { endFromStart, labelMd } from "@/lib/dates";
import { addCard, changePassword, removeCard, updateCard, updateProfile } from "@/lib/mutations";

export default function Page() {
  return (
    <Suspense>
      <SettingsPage />
    </Suspense>
  );
}

function SettingsPage() {
  const { data, session } = useData();
  const cards = listUserCards(data);
  const welcome = useSearchParams().get("welcome");
  const issuers = [...new Set(CARDS.map((c) => c.issuer))];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profile &amp; cards</h1>
          <small>Your cards drive the dashboards, tracking and points advice.</small>
        </div>
      </div>

      {welcome && !cards.length && (
        <div className="alert ok">Account created. Start by adding the cards you hold.</div>
      )}

      <div className="grid two">
        <section className="panel">
          <h2>Your cards ({cards.length})</h2>
          {!cards.length && <p className="muted">No cards yet.</p>}
          {cards.map((c) => (
            <details key={c.id} className="benefit">
              <summary>
                <CardArt cardId={c.cardId} seed={c.id} image={c.image} width={34} />{" "}
                <strong style={{ color: "var(--ink)", marginLeft: 8 }}>{c.displayName}</strong>{" "}
                <small>
                  {c.issuer} · {usd(c.annualFee)} fee
                  {c.anniversary && ` · anniversary credits expire ${labelMd(endFromStart(c.anniversary))}`}
                  {c.benefits.some((b) => b.needsAnniversary) && " · set anniversary date"}
                </small>
              </summary>
              <ActionForm mutate={updateCard} submitLabel="Save">
                <input type="hidden" name="userCardId" value={c.id} />
                <label>
                  Nickname (e.g. “Crystal’s Platinum”)
                  <input name="nickname" defaultValue={c.nickname} />
                </label>
                <div className="inline">
                  <label style={{ flex: 1 }}>
                    Annual fee override ($)
                    <input
                      name="fee"
                      type="number"
                      min={0}
                      step="1"
                      defaultValue={c.isCustom || c.annualFee !== c.catalogFee ? c.annualFee : ""}
                      placeholder={c.catalogFee != null ? String(c.catalogFee) : "0"}
                    />
                  </label>
                  <label style={{ flex: 1 }}>
                    Points balance
                    <input name="pointsBalance" type="number" min={0} defaultValue={c.pointsBalance} />
                  </label>
                </div>
                <label>
                  Card anniversary benefits expire on
                  <MonthDayPicker prefix="annivEnd" value={c.anniversary ? endFromStart(c.anniversary) : null} />
                </label>
                <small style={{ display: "block", marginBottom: 10 }}>
                  Used by credits that reset on your account anniversary (e.g. Sapphire hotel/travel credit, Venture X travel
                  credit, free night awards). If your credit expires 11/4, pick Nov 4.
                  {c.benefits.some((b) => b.needsAnniversary) && " Some of this card’s benefits are waiting on this date."}
                </small>
                {c.isCustom && (
                  <label>
                    Rewards program
                    <select name="programId" defaultValue={c.programId}>
                      {PROGRAMS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </ActionForm>
              <div style={{ marginTop: 14 }}>
                <CardPhotoInput userCardId={c.id} hasImage={Boolean(c.image)} />
              </div>
              <div className="inline" style={{ marginTop: 8 }}>
                <Link href={`/card/?id=${c.id}`} className="btn">
                  Track benefits
                </Link>
                <ActionForm mutate={removeCard} submitLabel="Remove card" submitClass="danger" showOk={false}>
                  <input type="hidden" name="userCardId" value={c.id} />
                </ActionForm>
              </div>
            </details>
          ))}
        </section>

        <section className="panel">
          <h2>Add a card</h2>
          <ActionForm mutate={addCard} submitLabel="Add card">
            <label>
              Card
              <select name="cardId" required defaultValue="">
                <option value="" disabled>
                  Choose…
                </option>
                {issuers.map((iss) => (
                  <optgroup key={iss} label={iss}>
                    {CARDS.filter((c) => c.issuer === iss).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({usd(c.annualFee)})
                      </option>
                    ))}
                  </optgroup>
                ))}
                <option value={CUSTOM_CARD_ID}>Other card (enter details)</option>
              </select>
            </label>
            <label>
              Nickname (optional)
              <input name="nickname" placeholder="Use to tell two copies of the same card apart" />
            </label>
            <fieldset style={{ border: "1px dashed var(--line)", borderRadius: 8, padding: "8px 12px", marginBottom: 12 }}>
              <legend>
                <small>Only for “Other card”</small>
              </legend>
              <div className="inline">
                <label style={{ flex: 2 }}>
                  Card name
                  <input name="customName" />
                </label>
                <label style={{ flex: 1 }}>
                  Annual fee ($)
                  <input name="fee" type="number" min={0} />
                </label>
              </div>
            </fieldset>
          </ActionForm>
          <small>
            Adding the same card twice is fine (e.g. one each for two people). Missing a card? Add it as “Other” and enter its
            credits on the card page.
          </small>
        </section>

        <section className="panel">
          <h2>Profile</h2>
          <ActionForm mutate={updateProfile} submitLabel="Save profile">
            <label>
              Name
              <input name="name" defaultValue={data.profile.name} />
            </label>
            <label>
              Email
              <input value={session.email} disabled readOnly />
            </label>
            <label>
              Default points goal
              <select name="goal" defaultValue={data.profile.goal}>
                {Object.entries(GOAL_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </ActionForm>
        </section>

        <section className="panel">
          <h2>Change password</h2>
          <ActionForm mutate={changePassword} submitLabel="Change password">
            <label>
              New password (10+ characters)
              <input name="next" type="password" required minLength={10} autoComplete="new-password" />
            </label>
            <label>
              Confirm new password
              <input name="confirm" type="password" required minLength={10} autoComplete="new-password" />
            </label>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
