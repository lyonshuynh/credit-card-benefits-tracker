import { memoryRepo } from "./memory";
import { supabaseRepo } from "./supabase";
import type { Repo } from "./types";

let repo: Repo | null = null;

export class ConfigError extends Error {}

export function getRepo(): Repo {
  if (repo) return repo;
  if (process.env.NEXT_PUBLIC_DEMO === "1") {
    repo = memoryRepo();
  } else {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new ConfigError(
        "Supabase isn't configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see README).",
      );
    }
    repo = supabaseRepo(url, key);
  }
  return repo;
}
