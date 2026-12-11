import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="shell">
      <header className="topbar">
        <Link href="/dashboard" className="brand">
          Card Benefits
        </Link>
        <nav className="nav">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/cards">Track usage</Link>
          <Link href="/points">Points advice</Link>
          <Link href="/settings">Profile &amp; cards</Link>
        </nav>
        <small className="muted">{user.name || user.email}</small>
        <form action={logout}>
          <button className="link">Log out</button>
        </form>
      </header>
      {children}
    </div>
  );
}
