"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, destroySession, requireUser, signupAllowed } from "@/lib/auth";
import { assertOwnsCard } from "@/lib/data";
import { CUSTOM_CARD_ID, getCard } from "@/lib/catalog/cards";
import { PROGRAMS } from "@/lib/catalog/programs";
import { PERIODS_PER_YEAR } from "@/lib/benefits";
import type { Frequency } from "@/lib/catalog/types";

export type FormState = { error?: string; ok?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const v = str(f, k);
  if (v === "") return null;
  const n = Number(v.replace(/[$,]/g, ""));
  return Number.isFinite(n) ? n : null;
};

// ---------- auth ----------

export async function signup(_: FormState, f: FormData): Promise<FormState> {
  if (!signupAllowed()) return { error: "Sign-ups are disabled on this site." };
  const email = str(f, "email").toLowerCase();
  const name = str(f, "name");
  const password = str(f, "password");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email." };
  if (password.length < 10) return { error: "Use at least 10 characters for the password." };
  const exists = db().prepare("SELECT 1 FROM users WHERE email = ?").get(email);
  if (exists) return { error: "An account with that email already exists." };
  const hash = await bcrypt.hash(password, 12);
  const res = db().prepare("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)").run(email, name, hash);
  await createSession(Number(res.lastInsertRowid));
  redirect("/settings?welcome=1");
}

let dummyHash: string | undefined;

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const email = str(f, "email").toLowerCase();
  const password = str(f, "password");
  const row = db().prepare("SELECT id, password_hash FROM users WHERE email = ?").get(email) as
    | { id: number; password_hash: string }
    | undefined;
  // Compare against a dummy hash when the user doesn't exist to keep timing similar.
  dummyHash ??= await bcrypt.hash("not-a-real-password", 12);
  const ok = await bcrypt.compare(password, row?.password_hash ?? dummyHash);
  if (!row || !ok) return { error: "Email or password is incorrect." };
  await createSession(row.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

// ---------- profile ----------

export async function updateProfile(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const goal = str(f, "goal");
  const valid = ["premium_travel", "economy_travel", "hotels", "simple_cash"];
  db()
    .prepare("UPDATE users SET name = ?, goal = ? WHERE id = ?")
    .run(str(f, "name"), valid.includes(goal) ? goal : user.goal, user.id);
  revalidatePath("/", "layout");
  return { ok: "Profile saved." };
}

export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = str(f, "current");
  const next = str(f, "next");
  if (next.length < 10) return { error: "Use at least 10 characters." };
  const row = db().prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id) as { password_hash: string };
  if (!(await bcrypt.compare(current, row.password_hash))) return { error: "Current password is incorrect." };
  db().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(await bcrypt.hash(next, 12), user.id);
  return { ok: "Password changed." };
}

// ---------- cards ----------

export async function addCard(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const cardId = str(f, "cardId");
  if (cardId !== CUSTOM_CARD_ID && !getCard(cardId)) return { error: "Pick a card." };
  const customName = str(f, "customName");
  if (cardId === CUSTOM_CARD_ID && !customName) return { error: "Name your custom card." };
  db()
    .prepare(
      "INSERT INTO user_cards (user_id, card_id, nickname, custom_name, fee_override, program_override) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(
      user.id,
      cardId,
      str(f, "nickname"),
      cardId === CUSTOM_CARD_ID ? customName : null,
      cardId === CUSTOM_CARD_ID ? num(f, "fee") ?? 0 : null,
      cardId === CUSTOM_CARD_ID ? "custom" : null,
    );
  revalidatePath("/", "layout");
  return { ok: "Card added." };
}

export async function updateCard(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = Number(f.get("userCardId"));
  assertOwnsCard(user.id, id);
  const program = str(f, "programId");
  const balance = num(f, "pointsBalance");
  db()
    .prepare(
      "UPDATE user_cards SET nickname = ?, fee_override = ?, points_balance = ?, program_override = COALESCE(?, program_override) WHERE id = ?",
    )
    .run(
      str(f, "nickname"),
      num(f, "fee"),
      Math.max(0, Math.round(balance ?? 0)),
      PROGRAMS.some((p) => p.id === program) ? program : null,
      id,
    );
  revalidatePath("/", "layout");
  return { ok: "Saved." };
}

export async function removeCard(f: FormData) {
  const user = await requireUser();
  const id = Number(f.get("userCardId"));
  assertOwnsCard(user.id, id);
  db().prepare("DELETE FROM user_cards WHERE id = ?").run(id);
  revalidatePath("/", "layout");
  redirect("/settings");
}

export async function updatePoints(f: FormData) {
  const user = await requireUser();
  const id = Number(f.get("userCardId"));
  assertOwnsCard(user.id, id);
  const balance = Math.max(0, Math.round(num(f, "pointsBalance") ?? 0));
  db().prepare("UPDATE user_cards SET points_balance = ? WHERE id = ?").run(balance, id);
  revalidatePath("/", "layout");
}

// ---------- benefits ----------

export async function setBenefitSetting(f: FormData) {
  const user = await requireUser();
  const id = Number(f.get("userCardId"));
  assertOwnsCard(user.id, id);
  const key = str(f, "benefitKey");
  const included = f.get("included") === "on" ? 1 : 0;
  const amount = num(f, "amount");
  db()
    .prepare(
      `INSERT INTO benefit_settings (user_card_id, benefit_key, included, amount_override) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_card_id, benefit_key) DO UPDATE SET included = excluded.included, amount_override = excluded.amount_override`,
    )
    .run(id, key, included, amount);
  revalidatePath("/", "layout");
}

const FREQS = Object.keys(PERIODS_PER_YEAR) as Frequency[];
const CATS = ["travel", "hotel", "airline", "dining", "rideshare", "entertainment", "shopping", "wellness", "membership", "other"];

export async function addCustomBenefit(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = Number(f.get("userCardId"));
  assertOwnsCard(user.id, id);
  const name = str(f, "name");
  const amount = num(f, "amount");
  const frequency = str(f, "frequency") as Frequency;
  const category = str(f, "category");
  if (!name || amount == null || amount < 0) return { error: "Name and a dollar amount are required." };
  if (!FREQS.includes(frequency)) return { error: "Pick a frequency." };
  const key = `custom-${Date.now().toString(36)}`;
  db()
    .prepare(
      "INSERT INTO custom_benefits (user_card_id, benefit_key, name, amount, frequency, category, description) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(id, key, name, amount, frequency, CATS.includes(category) ? category : "other", str(f, "description") || null);
  revalidatePath("/", "layout");
  return { ok: "Benefit added." };
}

export async function deleteCustomBenefit(f: FormData) {
  const user = await requireUser();
  const id = Number(f.get("userCardId"));
  assertOwnsCard(user.id, id);
  const key = str(f, "benefitKey");
  const conn = db();
  conn.prepare("DELETE FROM custom_benefits WHERE user_card_id = ? AND benefit_key = ?").run(id, key);
  conn.prepare("DELETE FROM benefit_usage WHERE user_card_id = ? AND benefit_key = ?").run(id, key);
  conn.prepare("DELETE FROM benefit_settings WHERE user_card_id = ? AND benefit_key = ?").run(id, key);
  revalidatePath("/", "layout");
}

// ---------- usage ----------

export async function setUsage(input: {
  userCardId: number;
  benefitKey: string;
  year: number;
  period: number;
  amount: number;
  note?: string;
}) {
  const user = await requireUser();
  assertOwnsCard(user.id, input.userCardId);
  const { userCardId, benefitKey, year, period } = input;
  if (!Number.isInteger(year) || !Number.isInteger(period) || period < 0 || period > 11) throw new Error("Bad period");
  const amount = Math.max(0, Number(input.amount) || 0);
  if (amount === 0) {
    db()
      .prepare("DELETE FROM benefit_usage WHERE user_card_id = ? AND benefit_key = ? AND year = ? AND period = ?")
      .run(userCardId, benefitKey, year, period);
  } else {
    db()
      .prepare(
        `INSERT INTO benefit_usage (user_card_id, benefit_key, year, period, amount, note) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_card_id, benefit_key, year, period) DO UPDATE SET amount = excluded.amount, note = excluded.note, updated_at = datetime('now')`,
      )
      .run(userCardId, benefitKey, year, period, amount, input.note ?? null);
  }
  revalidatePath("/", "layout");
}

// ---------- points valuations ----------

export async function setProgramCpp(f: FormData) {
  const user = await requireUser();
  const programId = str(f, "programId");
  if (!PROGRAMS.some((p) => p.id === programId)) return;
  const cpp = num(f, "cpp");
  db()
    .prepare(
      `INSERT INTO program_settings (user_id, program_id, cpp) VALUES (?, ?, ?)
       ON CONFLICT(user_id, program_id) DO UPDATE SET cpp = excluded.cpp`,
    )
    .run(user.id, programId, cpp != null && cpp > 0 ? cpp : null);
  revalidatePath("/", "layout");
}

export async function setGoal(f: FormData) {
  const user = await requireUser();
  const goal = str(f, "goal");
  if (["premium_travel", "economy_travel", "hotels", "simple_cash"].includes(goal)) {
    db().prepare("UPDATE users SET goal = ? WHERE id = ?").run(goal, user.id);
  }
  revalidatePath("/points");
}
