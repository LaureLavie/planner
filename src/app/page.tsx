import Link from "next/link";
import { MoonIcon } from "@/components/MoonIcon";
import { Card, Mono, PageTitle, Pill, Plate } from "@/components/ui";
import { IMAGES, fmtDateTimeParis, fmtFull, months, planner } from "@/lib/planner";

export default function YearPage() {
  const { year_overview: yo, cover } = planner;
  return (
    <>
      <PageTitle title="Vue annuelle 2027" kicker="Page 2 · Carnet" badge="2027" />

      <section className="grid items-center gap-gutter-xl lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-7">
          <h2 className="font-display text-display-lg text-primary">{cover.titre}</h2>
          <p className="font-display text-headline-md text-on-surface-variant">{cover.sous_titre}</p>
          <div className="flex flex-wrap gap-gutter-xs">
            {cover.mentions.slice(0, 3).map((m) => (
              <Pill key={m}>{m}</Pill>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-gutter-md lg:col-span-5">
          <KPI label="Pages" value={planner.meta.counts.pages_total} />
          <KPI label="Semaines ISO" value={planner.meta.counts.semaines_iso_uniques} />
          <KPI label="Jours fériés" value={yo.feries.length} />
          <KPI label="Pleines lunes" value={months.length} />
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-display text-headline-lg text-on-surface">Les 4 saisons</h2>
        <div className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {yo.saisons.map((s) => (
            <Card key={s.nom} className="flex flex-col gap-gutter-sm !p-gutter-sm">
              <Plate src={IMAGES.seasons[s.nom]} alt={`Aquarelle — ${s.nom}`} aspect="aspect-[4/5]" />
              <div className="flex flex-col gap-gutter-xs px-gutter-xs pb-gutter-xs">
                <h3 className="font-display text-headline-md text-on-surface">{s.nom}</h3>
                <p className="text-body-sm text-on-surface-variant">{s.ambiance}</p>
                <Mono className="text-on-surface-variant">{s.palette}</Mono>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-display text-headline-lg text-on-surface">Calendrier des 12 mois</h2>
        <div className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {months.map((m) => (
            <Link
              key={m.slug}
              href={`/mois/${m.slug}/`}
              className="group flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface-lowest p-gutter-md transition-colors duration-150 hover:border-primary"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-headline-md text-on-surface">{m.nom}</h3>
                <Pill tone="tertiary">{m.saison_visuelle}</Pill>
              </div>
              <p className="text-body-sm text-on-surface-variant">
                {m.cover_page.lune_traditionnelle} · <span className="text-on-surface">{m.cover_page.mot_cle}</span>
              </p>
              <div className="flex items-center justify-between border-t border-outline-variant pt-gutter-sm">
                <span className="flex items-center gap-gutter-xs text-tertiary">
                  <MoonIcon type="full" />
                  <Mono className="text-on-surface-variant">
                    {m.cover_page.pleine_lune.jour.slice(0, 3)}. {fmtFull(m.cover_page.pleine_lune.date).slice(0, 5)}
                  </Mono>
                </span>
                <Mono className="text-on-surface-variant">
                  {m.nb_jours} j · {m.jours_ouvres} ouvrés
                </Mono>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-gutter-lg lg:grid-cols-2">
        <Card className="flex flex-col gap-gutter-sm">
          <h2 className="font-display text-headline-md text-on-surface">Jours fériés 2027 (France métropolitaine)</h2>
          <ul className="flex flex-col">
            {yo.feries.map((f) => (
              <li key={f.date} className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant py-gutter-sm last:border-b-0">
                <div>
                  <span className="text-body-md text-on-surface">{f.nom}</span>
                  <span className="block text-body-sm text-on-surface-variant">{f.jour}</span>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  {f.tombe_le_weekend && <Pill tone="secondary">week-end</Pill>}
                  <Mono className="text-secondary">{fmtFull(f.date).slice(0, 5)}</Mono>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-body-sm text-on-surface-variant">
            Alsace-Moselle (info) : {yo.feries_locaux_alsace_moselle.map((f) => `${f.nom} ${fmtFull(f.date).slice(0, 5)}`).join(" · ")}
          </p>
        </Card>

        <Card className="flex flex-col gap-gutter-sm">
          <h2 className="font-display text-headline-md text-on-surface">Repères astronomiques & heures</h2>
          <ul className="flex flex-col">
            {yo.saisons_astronomiques.map((s) => (
              <li key={s.id} className="flex flex-col gap-gutter-xs border-b border-outline-variant py-gutter-sm">
                <span className="text-body-md text-on-surface">{s.label}</span>
                <Mono className="text-on-surface-variant">{fmtDateTimeParis(s.datetime_paris)} (Paris)</Mono>
              </li>
            ))}
            {yo.changements_heure.map((c) => (
              <li key={c.date} className="flex flex-col gap-gutter-xs border-b border-outline-variant py-gutter-sm">
                <span className="text-body-md text-on-surface">
                  {c.type === "heure_ete" ? "Passage à l'heure d'été" : "Passage à l'heure d'hiver"} · {fmtFull(c.date).slice(0, 5)}
                </span>
                <Mono className="text-on-surface-variant">{c.detail}</Mono>
              </li>
            ))}
            {yo.eclipses.map((e) => (
              <li key={e.date} className="flex flex-col gap-gutter-xs py-gutter-sm">
                <span className="text-body-md text-on-surface">Éclipse totale de Soleil · {fmtFull(e.date).slice(0, 5)}</span>
                <Mono className="text-on-surface-variant">Visibilité en France : {e.visibilite_france}</Mono>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </>
  );
}

function KPI({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant bg-surface-lowest p-gutter-md">
      <span className="font-sans text-label-sm text-on-surface-variant">{label}</span>
      <span className="font-mono text-headline-md tabular text-primary">{value}</span>
    </div>
  );
}
