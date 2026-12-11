import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions";
import { getUser, signupAllowed } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export default async function LoginPage() {
  if (await getUser()) redirect("/dashboard");
  return (
    <main className="auth panel">
      <h1>Card Benefits Tracker</h1>
      <p className="muted">Log in to see what your cards are worth this year.</p>
      <AuthForm action={login} mode="login" />
      {signupAllowed() && (
        <p style={{ marginTop: 16 }}>
          <small>
            No account? <Link href="/signup">Create one</Link>
          </small>
        </p>
      )}
    </main>
  );
}
