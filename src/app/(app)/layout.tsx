"use client";

import Link from "next/link";
import { DataProvider, useData } from "@/components/DataProvider";

function TopBar() {
  const { repo, session, data } = useData();
  return (
    <header className="topbar">
      <Link href="/dashboard/" className="brand">
        Card Benefits
      </Link>
      <nav className="nav">
        <Link href="/dashboard/">Dashboard</Link>
        <Link href="/cards/">Track usage</Link>
        <Link href="/perks/">Travel perks</Link>
        <Link href="/points/">Points advice</Link>
        <Link href="/settings/">Profile &amp; cards</Link>
      </nav>
      <small className="muted">{data.profile.name || session.email}</small>
      <button className="link" onClick={() => repo.signOut()}>
        Log out
      </button>
    </header>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <DataProvider>
        <TopBar />
        {children}
      </DataProvider>
    </div>
  );
}
