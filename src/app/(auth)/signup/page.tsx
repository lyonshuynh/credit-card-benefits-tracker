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
      <h1>Create account</h1>
      
      {configError ? <div className="alert err">{configError}</div> : <AuthForm mode="signup" />}
      <p style={{ marginTop: 16 }}>
        <small>
          Have an account? <Link href="/login/">Log in</Link>
        </small>
      </p>
    </main>
  );
}
