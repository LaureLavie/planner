"use client";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Moon } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { Sidebar } from "./Sidebar";
import { AUTH_ROUTES, normalizePath } from "@/lib/auth";

/**
 * Garde de l'application :
 *  - non connectée → seules les pages de connexion / inscription / mot de passe sont visibles ;
 *  - connectée → le planner s'affiche (et les pages de connexion renvoient vers l'agenda).
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const path = normalizePath(usePathname() ?? "/");
  const onAuthRoute = AUTH_ROUTES.includes(path);

  useEffect(() => {
    if (status === "anon" && !onAuthRoute) router.replace("/connexion/");
    if (status === "authed" && onAuthRoute && path !== "/reinitialiser-mot-de-passe") router.replace("/");
  }, [status, onAuthRoute, path, router]);

  if (status === "misconfigured") {
    return (
      <Centered>
        <h1 className="font-display text-headline-lg text-on-surface">Connexion non configurée</h1>
        <p className="text-body-md text-on-surface-variant">
          Il manque l&apos;adresse du service de connexion. Ajoute <code className="font-mono text-mono-md">NEXT_PUBLIC_NEON_AUTH_URL</code> dans ton fichier <code className="font-mono text-mono-md">.env.local</code>{" "}
          (en local) ou dans les variables GitHub Actions (en ligne), puis relance.
        </p>
      </Centered>
    );
  }

  if (status === "loading" || (status === "anon" && !onAuthRoute) || (status === "authed" && onAuthRoute && path !== "/reinitialiser-mot-de-passe")) {
    return (
      <Centered>
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary">
          <Moon size={22} aria-hidden="true" />
        </span>
        <p className="font-display text-headline-md text-on-surface-variant" role="status">
          Ouverture du carnet…
        </p>
      </Centered>
    );
  }

  if (onAuthRoute) {
    return <main className="page-enter flex min-h-screen items-center justify-center p-gutter-md">{children}</main>;
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 p-gutter-md lg:p-gutter-xl">
        <div className="page-enter mx-auto flex max-w-[1200px] flex-col gap-gutter-lg">{children}</div>
      </main>
    </div>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <main className="flex min-h-screen flex-col items-center justify-center gap-gutter-md p-gutter-lg text-center">{children}</main>;
}
