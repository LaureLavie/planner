"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LOGIN_REQUIRED } from "@/lib/store";

/** Fenêtre affichée quand une personne non connectée essaie d'ajouter, modifier ou supprimer. */
export function LoginPrompt() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(LOGIN_REQUIRED, show);
    return () => window.removeEventListener(LOGIN_REQUIRED, show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!open) return null;
  const btn = "rounded-cell px-gutter-md py-gutter-sm font-sans text-label-lg";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-gutter-md" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby="lp-title" className="flex w-full max-w-md flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-lowest p-gutter-lg shadow-xl">
        <h2 id="lp-title" className="font-display text-headline-md text-on-surface">Connecte-toi pour modifier</h2>
        <p className="text-body-md text-on-surface-variant">
          Tu consultes le planner en lecture seule. Pour ajouter, modifier ou supprimer des données, connecte-toi avec ton compte, ou crées-en un en quelques instants.
        </p>
        <div className="flex flex-wrap gap-gutter-sm">
          <Link href="/connexion/" className={`${btn} bg-primary text-on-primary hover:bg-primary-container`}>Se connecter</Link>
          <Link href="/inscription/" className={`${btn} border border-outline-variant text-on-surface hover:bg-surface-container`}>Créer un compte</Link>
          <button type="button" onClick={() => setOpen(false)} className={`${btn} ml-auto text-on-surface-variant hover:bg-surface-container`}>Plus tard</button>
        </div>
      </div>
    </div>
  );
}
