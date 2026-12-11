import { createClient, type SupabaseClient, type Session } from "@supabase/supabase-js";
import type { Goal } from "../catalog/types";
import type { AuthResult, CardRow, CustomBenefitRow, Repo, SessionInfo, SettingRow, UsageRow, UserData } from "./types";

const toSession = (s: Session | null): SessionInfo | null =>
  s?.user ? { userId: s.user.id, email: s.user.email ?? "" } : null;

function check<T extends { error: { message: string } | null }>(res: T): T {
  if (res.error) throw new Error(res.error.message);
  return res;
}

export function supabaseRepo(url: string, anonKey: string): Repo {
  const sb: SupabaseClient = createClient(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });

  const uid = async () => {
    const { data } = await sb.auth.getSession();
    if (!data.session) throw new Error("Not signed in");
    return data.session.user.id;
  };

  return {
    async getSession() {
      const { data } = await sb.auth.getSession();
      return toSession(data.session);
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((_e, s) => cb(toSession(s)));
      return () => data.subscription.unsubscribe();
    },
    async signIn(email, password): Promise<AuthResult> {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      return error ? { error: error.message } : {};
    },
    async signUp(email, password, name): Promise<AuthResult> {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: {
          data: { name },
          emailRedirectTo: typeof window !== "undefined" ? window.location.origin + (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/login/" : undefined,
        },
      });
      if (error) return { error: error.message };
      if (!data.session) return { needsConfirmation: true };
      await sb.from("profiles").upsert({ user_id: data.session.user.id, name });
      return {};
    },
    async signInWithGoogle(): Promise<AuthResult> {
      const { error } = await sb.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/dashboard/" },
      });
      return error ? { error: error.message } : {};
    },
    async signOut() {
      await sb.auth.signOut();
    },
    async changePassword(password): Promise<AuthResult> {
      const { error } = await sb.auth.updateUser({ password });
      return error ? { error: error.message } : {};
    },

    async loadAll(): Promise<UserData> {
      const { data: auth } = await sb.auth.getUser();
      const [profile, cards, settings, customs, usage, programs] = await Promise.all([
        sb.from("profiles").select("name, goal").maybeSingle(),
        sb.from("user_cards").select("*").order("id"),
        sb.from("benefit_settings").select("user_card_id, benefit_key, included, amount_override, reset_mmdd"),
        sb.from("custom_benefits").select("user_card_id, benefit_key, name, amount, frequency, category, description"),
        sb.from("benefit_usage").select("user_card_id, benefit_key, year, period, amount"),
        sb.from("program_settings").select("program_id, cpp"),
      ]).then((rs) => rs.map(check));
      const p = profile.data as { name: string; goal: Goal } | null;
      const num = (v: unknown) => (v == null ? null : Number(v));
      return {
        profile: {
          name: p?.name || (auth.user?.user_metadata?.name as string | undefined) || "",
          goal: p?.goal ?? "economy_travel",
        },
        cards: ((cards.data ?? []) as (CardRow & { user_id?: string; created_at?: string })[]).map(({ user_id: _u, created_at: _c, ...c }) => ({
          ...c,
          anniversary_mmdd: c.anniversary_mmdd ?? null,
          image_data: c.image_data ?? null,
          id: Number(c.id),
          fee_override: num(c.fee_override),
          points_balance: Number(c.points_balance),
        })),
        settings: ((settings.data ?? []) as SettingRow[]).map((s) => ({
          ...s,
          user_card_id: Number(s.user_card_id),
          amount_override: num(s.amount_override),
        })),
        customBenefits: ((customs.data ?? []) as CustomBenefitRow[]).map((c) => ({
          ...c,
          user_card_id: Number(c.user_card_id),
          amount: Number(c.amount),
        })),
        usage: ((usage.data ?? []) as UsageRow[]).map((u) => ({
          ...u,
          user_card_id: Number(u.user_card_id),
          amount: Number(u.amount),
        })),
        programSettings: ((programs.data ?? []) as { program_id: string; cpp: unknown }[]).map((r) => ({
          program_id: r.program_id,
          cpp: num(r.cpp),
        })),
      };
    },

    async updateProfile(p) {
      check(await sb.from("profiles").upsert({ user_id: await uid(), name: p.name, goal: p.goal }));
    },

    async insertCard(row) {
      check(await sb.from("user_cards").insert(row));
    },
    async updateCard(id, patch) {
      check(await sb.from("user_cards").update(patch).eq("id", id));
    },
    async deleteCard(id) {
      check(await sb.from("user_cards").delete().eq("id", id));
    },

    async upsertSetting(row) {
      check(await sb.from("benefit_settings").upsert(row, { onConflict: "user_card_id,benefit_key" }));
    },
    async insertCustomBenefit(row) {
      check(await sb.from("custom_benefits").insert(row));
    },
    async deleteCustomBenefit(userCardId, key) {
      for (const table of ["benefit_usage", "benefit_settings", "custom_benefits"]) {
        check(await sb.from(table).delete().eq("user_card_id", userCardId).eq("benefit_key", key));
      }
    },

    async setUsage(row) {
      if (row.amount <= 0) {
        check(
          await sb
            .from("benefit_usage")
            .delete()
            .eq("user_card_id", row.user_card_id)
            .eq("benefit_key", row.benefit_key)
            .eq("year", row.year)
            .eq("period", row.period),
        );
      } else {
        check(
          await sb
            .from("benefit_usage")
            .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: "user_card_id,benefit_key,year,period" }),
        );
      }
    },
    async setProgramCpp(programId, cpp) {
      check(await sb.from("program_settings").upsert({ user_id: await uid(), program_id: programId, cpp }, { onConflict: "user_id,program_id" }));
    },
  };
}
