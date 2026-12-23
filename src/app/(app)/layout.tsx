"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DataProvider, useData } from "@/components/DataProvider";

const NAV = [
  { href: "/dashboard/", label: "Overview" },
  { href: "/guide/", label: "Which card" },
  { href: "/cards/", label: "Track usage", also: ["/card/"] },
  { href: "/perks/", label: "Travel perks" },
  { href: "/points/", label: "Points" },
];

function TopBar() {
  const { repo, session, data } = useData();
  const path = usePathname() ?? "";
  const active = (n: (typeof NAV)[number]) =>
    [n.href, ...(n.also ?? [])].some((h) => path.replace(/\/?$/, "/").endsWith(h));
  return (
    <header className="topbar">
      <Link href="/dashboard/" className="brand">
        Card Benefits
      </Link>
      <nav className="nav">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={active(n) ? "active" : ""}>
            {n.label}
          </Link>
        ))}
      </nav>
      <Link href="/settings/" className={`quiet${path.includes("/settings") ? " active" : ""}`}>
        {data.profile.name || session.email}
      </Link>
      <button className="link quiet" onClick={() => repo.signOut()}>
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
