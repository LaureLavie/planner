import type { Metadata } from "next";
import { Card, Mono, PageTitle, Pill } from "@/components/ui";
import { fmtFull, months } from "@/lib/planner";

export const metadata: Metadata = { title: "Analyse des cycles lunaires" };

export default function AnalysePage() {
  const ouvres = months.reduce((s, m) => s + m.jours_ouvres, 0);
  const jours = months.reduce((s, m) => s + m.nb_jours, 0);
  const feries = months.reduce((s, m) => s + m.feries.length, 0);
  const maxDays = Math.max(...months.map((m) => m.nb_jours));
  const saisons = ["Hiver", "Printemps", "Été", "Automne"].map((nom) => {
    const ms = months.filter((m) => m.saison_visuelle === nom);
    return { nom, mois: ms.map((m) => m.nom), jours: ms.reduce((s, m) => s + m.nb_jours, 0), ouvres: ms.reduce((s, m) => s + m.jours_ouvres, 0) };
  });

  return (
    <>
      <PageTitle title="Analyse des cycles" kicker="Rythme de l'année" badge="2027" />

      <div className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Jours", jours],
          ["Jours ouvrés", ouvres],
          ["Jours fériés", feries],
          ["Pleines lunes", 12],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant bg-surface-lowest p-gutter-md">
            <span className="font-sans text-label-sm text-on-surface-variant">{label}</span>
            <span className="font-mono text-headline-md tabular text-primary">{value}</span>
          </div>
        ))}
      </div>

      <Card className="flex flex-col gap-gutter-md">
        <h2 className="font-display text-headline-md text-on-surface">Jours ouvrés & rythme mensuel</h2>
        <div className="flex flex-col gap-gutter-sm">
          {months.map((m) => (
            <div key={m.slug} className="grid grid-cols-[88px_1fr_88px] items-center gap-gutter-sm">
              <span className="font-sans text-body-sm text-on-surface">{m.nom}</span>
              <div className="relative h-3 overflow-hidden rounded-full bg-surface-container" role="img" aria-label={`${m.jours_ouvres} jours ouvrés sur ${m.nb_jours}`}>
                <div className="absolute inset-y-0 left-0 rounded-full bg-sage-soft" style={{ width: `${(m.nb_jours / maxDays) * 100}%` }} />
                <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${(m.jours_ouvres / maxDays) * 100}%` }} />
              </div>
              <Mono className="text-right text-on-surface-variant">
                {m.jours_ouvres}/{m.nb_jours}
              </Mono>
            </div>
          ))}
        </div>
      </Card>

      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-display text-headline-lg text-on-surface">Répartition saisonnière</h2>
        <div className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {saisons.map((s) => (
            <Card key={s.nom} className="flex flex-col gap-gutter-xs !p-gutter-md">
              <h3 className="font-display text-headline-md text-on-surface">{s.nom}</h3>
              <p className="text-body-sm text-on-surface-variant">{s.mois.join(" · ")}</p>
              <Mono className="text-on-surface">
                {s.jours} j · {s.ouvres} ouvrés
              </Mono>
            </Card>
          ))}
        </div>
      </section>

      <Card className="flex flex-col gap-gutter-sm overflow-x-auto">
        <h2 className="font-display text-headline-md text-on-surface">Synthèse des 12 mois</h2>
        <table className="w-full min-w-[560px] text-left">
          <thead>
            <tr className="border-b border-outline-variant font-sans text-label-sm text-on-surface-variant">
              <th className="py-gutter-sm">Mois</th>
              <th>Saison</th>
              <th className="text-right">Jours</th>
              <th className="text-right">Ouvrés</th>
              <th className="text-right">Fériés</th>
              <th className="text-right">Pleine lune</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.slug} className="border-b border-outline-variant last:border-b-0">
                <td className="py-gutter-sm text-body-md text-on-surface">{m.nom}</td>
                <td>
                  <Pill tone="tertiary">{m.saison_visuelle}</Pill>
                </td>
                <td className="text-right"><Mono>{m.nb_jours}</Mono></td>
                <td className="text-right"><Mono>{m.jours_ouvres}</Mono></td>
                <td className="text-right"><Mono>{m.feries.length}</Mono></td>
                <td className="text-right"><Mono>{fmtFull(m.cover_page.pleine_lune.date).slice(0, 5)}</Mono></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
