"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Ancienne adresse de l'accueil : renvoie vers la nouvelle (les favoris restent valables). */
export default function OldCoverPage() {
  const router = useRouter();
  useEffect(() => router.replace("/"), [router]);
  return null;
}
