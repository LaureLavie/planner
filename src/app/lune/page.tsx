import type { Metadata } from "next";
import { MoonTracker } from "@/components/MoonTracker";
import { PageTitle } from "@/components/ui";
import { allPhases, months, planner } from "@/lib/planner";

export const metadata: Metadata = { title: "Phases lunaires" };

export default function MoonPage() {
  const fullMoons = months.map((m) => ({
    ym: m.ym,
    nom: m.nom,
    saison: m.saison_visuelle,
    traditionnelle: m.cover_page.lune_traditionnelle,
    motCle: m.cover_page.mot_cle,
    date: m.cover_page.pleine_lune.date,
    jour: m.cover_page.pleine_lune.jour,
    heure: m.cover_page.pleine_lune.heure_locale,
  }));
  return (
    <>
      <PageTitle title="Suivi des phases lunaires" kicker="Heure de Paris" badge="2027" />
      <MoonTracker fullMoons={fullMoons} phases={allPhases} eclipses={planner.year_overview.eclipses} />
    </>
  );
}
