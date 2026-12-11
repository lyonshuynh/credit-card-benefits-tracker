"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/actions";

export function AuthForm({
  action,
  mode,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  mode: "login" | "signup";
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction}>
      {state?.error && <div className="alert err">{state.error}</div>}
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
  );
}
