import type { Repo, SessionInfo, UserData } from "./types";

/**
 * Browser-local backend used for automated tests and local demos (NEXT_PUBLIC_DEMO=1).
 * Not used in the GitHub Pages build. Passwords are not secured here.
 */
interface Store {
  users: { id: string; email: string; password: string }[];
  data: Record<string, UserData>;
  session: string | null;
  nextId: number;
}

const KEY = "ccbt-demo";

function empty(): UserData {
  return {
    profile: { name: "", goal: "economy_travel" },
    cards: [],
    settings: [],
    customBenefits: [],
    usage: [],
    programSettings: [],
  };
}

export function memoryRepo(storage: Pick<Storage, "getItem" | "setItem"> | null = typeof window !== "undefined" ? window.localStorage : null): Repo {
  let mem: Store = { users: [], data: {}, session: null, nextId: 1 };
  const load = (): Store => {
    const raw = storage?.getItem(KEY);
    if (raw) mem = JSON.parse(raw);
    return mem;
  };
  const save = (s: Store) => {
    mem = s;
    storage?.setItem(KEY, JSON.stringify(s));
  };
  const listeners = new Set<(s: SessionInfo | null) => void>();
  const sessionInfo = (s: Store): SessionInfo | null => {
    const u = s.users.find((x) => x.id === s.session);
    return u ? { userId: u.id, email: u.email } : null;
  };
  const emit = () => listeners.forEach((l) => l(sessionInfo(load())));
  const mine = (fn: (d: UserData, s: Store) => void) => {
    const s = load();
    if (!s.session) throw new Error("Not signed in");
    const d = (s.data[s.session] ??= empty());
    fn(d, s);
    save(s);
  };
  const owns = (d: UserData, id: number) => {
    if (!d.cards.some((c) => c.id === id)) throw new Error("card not found");
  };

  return {
    async getSession() {
      return sessionInfo(load());
    },
    onAuthChange(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    async signIn(email, password) {
      const s = load();
      const u = s.users.find((x) => x.email === email.toLowerCase() && x.password === password);
      if (!u) return { error: "Invalid login credentials" };
      save({ ...s, session: u.id });
      emit();
      return {};
    },
    async signUp(email, password, name) {
      const s = load();
      if (s.users.some((x) => x.email === email.toLowerCase())) return { error: "User already registered" };
      const id = `u${s.nextId++}`;
      s.users.push({ id, email: email.toLowerCase(), password });
      s.data[id] = { ...empty(), profile: { name, goal: "economy_travel" } };
      s.session = id;
      save(s);
      emit();
      return {};
    },
    async signInWithGoogle() {
      return { error: "Google sign-in isn't available in demo mode." };
    },
    async signOut() {
      save({ ...load(), session: null });
      emit();
    },
    async changePassword(password) {
      const s = load();
      const u = s.users.find((x) => x.id === s.session);
      if (u) u.password = password;
      save(s);
      return {};
    },
    async loadAll() {
      const s = load();
      if (!s.session) throw new Error("Not signed in");
      return structuredClone(s.data[s.session] ?? empty());
    },
    async updateProfile(p) {
      mine((d) => (d.profile = p));
    },
    async insertCard(row) {
      mine((d, s) => d.cards.push({ ...row, id: s.nextId++ }));
    },
    async updateCard(id, patch) {
      mine((d) => {
        owns(d, id);
        Object.assign(d.cards.find((c) => c.id === id)!, patch);
      });
    },
    async deleteCard(id) {
      mine((d) => {
        d.cards = d.cards.filter((c) => c.id !== id);
        d.settings = d.settings.filter((x) => x.user_card_id !== id);
        d.customBenefits = d.customBenefits.filter((x) => x.user_card_id !== id);
        d.usage = d.usage.filter((x) => x.user_card_id !== id);
      });
    },
    async upsertSetting(row) {
      mine((d) => {
        owns(d, row.user_card_id);
        d.settings = d.settings.filter((x) => !(x.user_card_id === row.user_card_id && x.benefit_key === row.benefit_key));
        d.settings.push(row);
      });
    },
    async insertCustomBenefit(row) {
      mine((d) => {
        owns(d, row.user_card_id);
        d.customBenefits.push(row);
      });
    },
    async deleteCustomBenefit(id, key) {
      mine((d) => {
        const keep = (x: { user_card_id: number; benefit_key: string }) => !(x.user_card_id === id && x.benefit_key === key);
        d.customBenefits = d.customBenefits.filter(keep);
        d.settings = d.settings.filter(keep);
        d.usage = d.usage.filter(keep);
      });
    },
    async setUsage(row) {
      mine((d) => {
        owns(d, row.user_card_id);
        d.usage = d.usage.filter(
          (x) => !(x.user_card_id === row.user_card_id && x.benefit_key === row.benefit_key && x.year === row.year && x.period === row.period),
        );
        if (row.amount > 0) d.usage.push(row);
      });
    },
    async setProgramCpp(programId, cpp) {
      mine((d) => {
        d.programSettings = d.programSettings.filter((x) => x.program_id !== programId);
        d.programSettings.push({ program_id: programId, cpp });
      });
    },
  };
}
