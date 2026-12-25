"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Ancienne adresse : renvoie vers la nouvelle (les favoris et liens déjà partagés restent valables). */
export function Redirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return null;
}
