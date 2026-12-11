"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRepo } from "@/lib/repo";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    try {
      getRepo()
        .getSession()
        .then((s) => router.replace(s ? "/dashboard/" : "/login/"));
    } catch {
      router.replace("/login/");
    }
  }, [router]);
  return <p className="shell muted">Loading…</p>;
}
