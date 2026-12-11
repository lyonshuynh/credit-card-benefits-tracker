import Link from "next/link";
import { redirect } from "next/navigation";
import { signup } from "@/app/actions";
import { getUser, signupAllowed } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export default async function SignupPage() {
  if (await getUser()) redirect("/dashboard");
  return (
    <main className="auth panel">
      <h1>Create account</h1>
      {signupAllowed() ? (
        <AuthForm action={signup} mode="signup" />
      ) : (
        <p>Sign-ups are disabled on this site.</p>
      )}
      <p style={{ marginTop: 16 }}>
        <small>
          Have an account? <Link href="/login">Log in</Link>
        </small>
      </p>
    </main>
  );
}
