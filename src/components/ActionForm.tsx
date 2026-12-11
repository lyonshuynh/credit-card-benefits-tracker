"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/actions";

/** Wraps a server action that returns FormState and shows its error/ok message. */
export function ActionForm({
  action,
  children,
  className,
  submitLabel,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className={className}>
      {state?.error && <div className="alert err">{state.error}</div>}
      {state?.ok && <div className="alert ok">{state.ok}</div>}
      {children}
      <button className="primary" disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
