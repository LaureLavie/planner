"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth";
import { setStorageUser } from "@/lib/store";

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
}
type Status = "loading" | "authed" | "anon" | "misconfigured";

interface AuthContextValue {
  status: Status;
  user: AuthUser | null;
  /** Relit la session auprès de Neon Auth (à appeler après une connexion ou une inscription). */
  refresh: () => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(authClient ? "loading" : "misconfigured");
  const [user, setUser] = useState<AuthUser | null>(null);

  const refresh = useCallback(async () => {
    if (!authClient) return false;
    try {
      const res = await authClient.getSession();
      const u = res?.data?.user as AuthUser | undefined;
      if (u?.id) {
        setStorageUser(u.id); // charge les données de CE compte avant d'afficher l'appli
        setUser(u);
        setStatus("authed");
        return true;
      }
    } catch {
      /* service injoignable : on considère la personne déconnectée */
    }
    setStorageUser(null);
    setUser(null);
    setStatus("anon");
    return false;
  }, []);

  useEffect(() => {
    void refresh();
    // Resynchronise la session quand on revient sur l'onglet (déconnexion depuis un autre appareil, etc.)
    const onVisible = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  const signOut = useCallback(async () => {
    try {
      await authClient?.signOut();
    } finally {
      setStorageUser(null);
      setUser(null);
      setStatus("anon");
    }
  }, []);

  const value = useMemo(() => ({ status, user, refresh, signOut }), [status, user, refresh, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
