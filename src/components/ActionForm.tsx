"use client";

import { useActionState } from "react";
import { useData } from "./DataProvider";
import type { FormState } from "@/lib/mutations";
import type { Repo } from "@/lib/repo/types";

/** Runs a mutation with the form's data, reloads user data on success, and shows the result. */
export function ActionForm({
  mutate,
  children,
  className,
  submitLabel,
  submitClass = "primary",
  showOk = true,
  onDone,
}: {
  mutate: (repo: Repo, f: FormData) => Promise<FormState>;
  children?: React.ReactNode;
  className?: string;
  submitLabel: string;
  submitClass?: string;
  showOk?: boolean;
  onDone?: () => void;
}) {
  const { repo, reload } = useData();
  const [state, formAction, pending] = useActionState(async (_: FormState, f: FormData) => {
    const res = await mutate(repo, f);
    if (!res?.error) {
      await reload();
      onDone?.();
    }
    return res;
  }, undefined);
  return (
    <form action={formAction} className={className}>
      {state?.error && <div className="alert err">{state.error}</div>}
      {showOk && state?.ok && <div className="alert ok">{state.ok}</div>}
      {children}
      <button className={submitClass} disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
