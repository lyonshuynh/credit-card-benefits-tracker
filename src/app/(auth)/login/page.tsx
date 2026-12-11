"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getRepo } from "@/lib/repo";
import { AuthForm } from "@/components/AuthForm";

export default function Page() {
  const router = useRouter();
  const [configError, setConfigError] = useState<string | null>(null);
  useEffect(() => {
    try {
      getRepo()
        .getSession()
        .then((s) => s && router.replace("/dashboard/"));
    } catch (e) {
      setConfigError((e as Error).message);
    }
  }, [router]);
  return (
    <main className="auth panel">
      <h1>Card Benefits Tracker</h1>
      <p className="muted">Log in to see what your cards are worth this year.</p>
      {configError ? <div className="alert err">{configError}</div> : <AuthForm mode="login" />}
      <p style={{ marginTop: 16 }}>
        <small>
          No account? <Link href="/signup/">Create one</Link>
        </small>
      </p>
    </main>
  );
}
