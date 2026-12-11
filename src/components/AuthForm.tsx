"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { getRepo } from "@/lib/repo";

type State = { error?: string; info?: string } | undefined;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(async (_: State, f: FormData): Promise<State> => {
    const email = String(f.get("email") ?? "").trim().toLowerCase();
    const password = String(f.get("password") ?? "");
    try {
      const repo = getRepo();
      if (mode === "signup") {
        if (password.length < 10) return { error: "Use at least 10 characters for the password." };
        const r = await repo.signUp(email, password, String(f.get("name") ?? "").trim());
        if (r.error) return { error: r.error };
        if (r.needsConfirmation) return { info: "Check your email to confirm your account, then log in." };
        router.replace("/settings/?welcome=1");
      } else {
        const r = await repo.signIn(email, password);
        if (r.error) return { error: r.error };
        router.replace("/dashboard/");
      }
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, undefined);

  const [googleError, setGoogleError] = useState<string | null>(null);
  const [googlePending, setGooglePending] = useState(false);
  const google = async () => {
    setGooglePending(true);
    setGoogleError(null);
    try {
      const r = await getRepo().signInWithGoogle();
      if (r.error) setGoogleError(r.error);
    } catch (e) {
      setGoogleError((e as Error).message);
    }
    setGooglePending(false);
  };

  return (
    <>
      {googleError && <div className="alert err">{googleError}</div>}
      <button type="button" onClick={google} disabled={googlePending} style={{ width: "100%" }}>
        {googlePending ? "Redirecting…" : "Continue with Google"}
      </button>
      <div className="divider">
        <span>or use email</span>
      </div>
    <form action={formAction}>
      {state?.error && <div className="alert err">{state.error}</div>}
      {state?.info && <div className="alert ok">{state.info}</div>}
      {mode === "signup" && (
        <label>
          Name
          <input name="name" autoComplete="name" />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          minLength={mode === "signup" ? 10 : undefined}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />
      </label>
      <button className="primary" disabled={pending} style={{ width: "100%" }}>
        {pending ? "…" : mode === "login" ? "Log in" : "Create account"}
      </button>
    </form>
    </>
  );
}
