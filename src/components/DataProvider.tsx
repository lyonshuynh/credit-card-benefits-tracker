"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getRepo } from "@/lib/repo";
import type { Repo, SessionInfo, UserData } from "@/lib/repo/types";

interface Ctx {
  repo: Repo;
  session: SessionInfo;
  data: UserData;
  reload: () => Promise<void>;
}

const DataContext = createContext<Ctx | null>(null);

export function useData(): Ctx {
  const c = useContext(DataContext);
  if (!c) throw new Error("useData must be used inside DataProvider");
  return c;
}

/** Loads the signed-in user's data; sends signed-out visitors to /login. */
export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<
    { status: "loading" } | { status: "error"; message: string } | { status: "ready"; session: SessionInfo; data: UserData }
  >({ status: "loading" });
  const [repo, setRepo] = useState<Repo | null>(null);

  const load = useCallback(async (r: Repo) => {
    const session = await r.getSession();
    if (!session) {
      window.location.replace(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/login/`);
      return;
    }
    const data = await r.loadAll();
    setState({ status: "ready", session, data });
  }, []);

  useEffect(() => {
    let r: Repo;
    try {
      r = getRepo();
    } catch (e) {
      setState({ status: "error", message: (e as Error).message });
      return;
    }
    setRepo(r);
    load(r).catch((e) => setState({ status: "error", message: (e as Error).message }));
    return r.onAuthChange((s) => {
      if (!s) window.location.replace(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/login/`);
    });
  }, [load]);

  const reload = useCallback(async () => {
    if (repo) await load(repo);
  }, [repo, load]);

  if (state.status === "loading") return <p className="muted">Loading…</p>;
  if (state.status === "error")
    return (
      <div className="alert err">
        Couldn’t load your data: {state.message}{" "}
        <button className="link" onClick={() => location.reload()}>
          Retry
        </button>
      </div>
    );
  return (
    <DataContext.Provider value={{ repo: repo!, session: state.session, data: state.data, reload }}>
      {children}
    </DataContext.Provider>
  );
}
