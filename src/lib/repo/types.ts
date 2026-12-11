import type { BenefitCategory, Frequency, Goal } from "../catalog/types";

export interface CardRow {
  id: number;
  card_id: string;
  nickname: string;
  custom_name: string | null;
  fee_override: number | null;
  program_override: string | null;
  points_balance: number;
  /** First day of the card's anniversary benefit year, "MM-DD". */
  anniversary_mmdd: string | null;
  /** Small JPEG data URL of the user's own photo of the card, if they added one. */
  image_data?: string | null;
}

export interface SettingRow {
  user_card_id: number;
  benefit_key: string;
  included: boolean | null;
  amount_override: number | null;
  /** Per-benefit reset date override, "MM-DD" ("01-01" = calendar year). */
  reset_mmdd: string | null;
}

export interface CustomBenefitRow {
  user_card_id: number;
  benefit_key: string;
  name: string;
  amount: number;
  frequency: Frequency;
  category: BenefitCategory;
  description: string | null;
}

export interface UsageRow {
  user_card_id: number;
  benefit_key: string;
  year: number;
  period: number;
  amount: number;
}

export interface ProgramSettingRow {
  program_id: string;
  cpp: number | null;
}

export interface Profile {
  name: string;
  goal: Goal;
}

export interface SessionInfo {
  userId: string;
  email: string;
}

export interface AuthResult {
  error?: string;
  /** Sign-up succeeded but the user must confirm their email before logging in. */
  needsConfirmation?: boolean;
}

/** Everything the app reads for one user. */
export interface UserData {
  profile: Profile;
  cards: CardRow[];
  settings: SettingRow[];
  customBenefits: CustomBenefitRow[];
  usage: UsageRow[];
  programSettings: ProgramSettingRow[];
}

/** Storage + auth backend. Supabase in production; an in-memory version for tests. */
export interface Repo {
  getSession(): Promise<SessionInfo | null>;
  onAuthChange(cb: (s: SessionInfo | null) => void): () => void;
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(email: string, password: string, name: string): Promise<AuthResult>;
  /** Redirects to Google; on success the browser comes back signed in. */
  signInWithGoogle(): Promise<AuthResult>;
  signOut(): Promise<void>;
  changePassword(password: string): Promise<AuthResult>;

  loadAll(): Promise<UserData>;
  updateProfile(p: Profile): Promise<void>;

  insertCard(row: Omit<CardRow, "id">): Promise<void>;
  updateCard(id: number, patch: Partial<Omit<CardRow, "id">>): Promise<void>;
  deleteCard(id: number): Promise<void>;

  upsertSetting(row: SettingRow): Promise<void>;
  insertCustomBenefit(row: CustomBenefitRow): Promise<void>;
  deleteCustomBenefit(userCardId: number, benefitKey: string): Promise<void>;

  setUsage(row: UsageRow): Promise<void>;
  setProgramCpp(programId: string, cpp: number | null): Promise<void>;
}
