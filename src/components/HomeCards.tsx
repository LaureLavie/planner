"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SafeImg } from "./SafeImg";
import { months } from "@/lib/planner";

/** Les 4 grandes pages du planner, chacune avec son illustration et son bouton. */
export function HomeCards() {
  const [month, setMonth] = useState(months[0].slug);
  // Le mois courant n'est connu que côté navigateur (comme dans le menu) : janvier avant 2027.
  useEffect(() => {
    const now = new Date();
    if (now.getFullYear() === 2027) setMonth(months[now.getMonth()].slug);
  }, []);

  const cards = [
    { title: "Suivi des cycles menstruels", text: "Date tes règles et observe leur coïncidence avec les phases de la lune.", cta: "Ouvrir le suivi", href: "/cycles-menstruels/", img: "/images/accueil-cycle-lune.jpg" },
    { title: "Journal & Gratitude", text: "Ton journal du jour et tes gratitudes, au fil des semaines.", cta: "Écrire au journal", href: "/journal/", img: "/images/accueil-journal.jpg" },
    { title: "Année", text: "La vue d'ensemble de ton année 2027, des mois aux semaines.", cta: "Voir mon année", href: "/annee/", img: "/images/accueil-agenda.jpg" },
    { title: "Budget du mois", text: "Revenus, dépenses variables, charges fixes et crédits du mois.", cta: "Gérer mon budget", href: `/mois/${month}/budget/`, img: "/images/accueil-budget.jpg" },
  ];

  return (
    <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => (
        <article key={c.title} className="group flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest">
          <Link href={c.href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[3/4] overflow-hidden bg-gradient-to-br from-sage-soft via-gold-soft to-secondary-container">
            <SafeImg src={c.img} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/85 via-primary/40 to-transparent px-gutter-md pb-gutter-md pt-gutter-xl">
              <span className="font-display text-headline-md text-on-primary">{c.title}</span>
            </span>
          </Link>
          <div className="flex flex-1 flex-col gap-gutter-md p-gutter-md">
            <p className="text-body-sm text-on-surface-variant text-pretty">{c.text}</p>
            <Link href={c.href} className="mt-auto inline-flex items-center justify-center gap-gutter-xs rounded-cell bg-primary px-gutter-md py-gutter-sm font-sans text-label-lg text-on-primary hover:bg-primary-container">
              {c.cta}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
