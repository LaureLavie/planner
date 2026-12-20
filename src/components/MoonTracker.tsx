"use client";
import { useEffect, useState } from "react";
import { MoonIcon } from "./MoonIcon";
import { Card, Mono, Pill } from "./ui";
import { fmtFull } from "@/lib/planner";
import { usePlanner } from "@/lib/store";
import type { MoonPhase, MoonType } from "@/lib/types";

type Phase = MoonPhase & { ym: string; mois: string };
interface FullMoon {
  ym: string;
  nom: string;
  saison: string;
  traditionnelle: string;
  motCle: string;
  date: string;
  jour: string;
  heure: string;
}

const SEASONS = ["Tous", "Hiver", "Printemps", "Été", "Automne"] as const;
const TYPES: { key: "all" | MoonType; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "new", label: "Nouvelle lune" },
  { key: "first_quarter", label: "Premier quartier" },
  { key: "full", label: "Pleine lune" },
  { key: "last_quarter", label: "Dernier quartier" },
];

export function MoonTracker({ fullMoons, phases, eclipses }: { fullMoons: FullMoon[]; phases: Phase[]; eclipses: { date: string; type: string; visibilite_france: string }[] }) {
  const { state, update } = usePlanner();
  const [season, setSeason] = useState<(typeof SEASONS)[number]>("Tous");
  const [type, setType] = useState<"all" | MoonType>("all");
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);

  const next = today ? phases.find((p) => p.date >= today) : undefined;
  const shownMoons = fullMoons.filter((m) => season === "Tous" || m.saison === season);
  const shownPhases = phases.filter((p) => type === "all" || p.type === type);

  return (
    <>
      <Card className="flex flex-col items-center gap-gutter-sm text-center">
        <span className="text-tertiary">
          <MoonIcon type="full" size={56} />
        </span>
        {next ? (
          <>
            <h2 className="font-display text-headline-lg text-on-surface">Prochaine phase : {next.label}</h2>
            <p className="tabular text-body-md text-on-surface-variant">
              {next.jour} {fmtFull(next.date)} à {next.heure_locale} (Paris)
            </p>
          </>
        ) : (
          <h2 className="font-display text-headline-lg text-on-surface">Au fil de la lune</h2>
        )}
        <p className="text-body-sm text-on-surface-variant">12 pleines lunes, 4 phases par mois, une éclipse solaire le 2 août.</p>
      </Card>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h2 className="font-display text-headline-lg text-on-surface">Les 12 pleines lunes & rituels</h2>
          <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Filtrer par saison">
            {SEASONS.map((s) => (
              <FilterPill key={s} active={season === s} onClick={() => setSeason(s)}>
                {s}
              </FilterPill>
            ))}
          </div>
        </div>
        <div className="grid gap-gutter-md md:grid-cols-2 lg:grid-cols-3">
          {shownMoons.map((m) => (
            <Card key={m.ym} className="flex flex-col gap-gutter-sm !p-gutter-md">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-headline-md text-on-surface">{m.traditionnelle}</h3>
                <Pill tone="tertiary">{m.saison}</Pill>
              </div>
              <Mono className="text-on-surface-variant">
                {m.jour} {fmtFull(m.date)} · {m.heure}
              </Mono>
              <label htmlFor={`intent-${m.ym}`} className="font-sans text-label-sm text-on-surface-variant">
                Intention de {m.nom.toLowerCase()} — {m.motCle}
              </label>
              <textarea
                id={`intent-${m.ym}`}
                rows={2}
                placeholder="Ce que je dépose, ce que j'invite…"
                value={state.moonIntentions[m.ym] ?? ""}
                onChange={(e) => update((s) => void (s.moonIntentions[m.ym] = e.target.value))}
              />
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h2 className="font-display text-headline-lg text-on-surface">Calendrier complet des phases</h2>
          <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Filtrer par phase">
            {TYPES.map((t) => (
              <FilterPill key={t.key} active={type === t.key} onClick={() => setType(t.key)}>
                {t.label}
              </FilterPill>
            ))}
          </div>
        </div>
        <Card className="!p-gutter-md">
          <ul>
            {shownPhases.map((p) => (
              <li key={p.date + p.type} className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant py-gutter-sm last:border-b-0">
                <span className="flex items-center gap-gutter-sm text-body-md text-on-surface">
                  <span className="text-tertiary">
                    <MoonIcon type={p.type} size={20} />
                  </span>
                  {p.label}
                </span>
                <Mono className="text-on-surface-variant">
                  {p.jour.slice(0, 3)}. {fmtFull(p.date).slice(0, 5)} · {p.heure_locale}
                </Mono>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {eclipses.map((e) => (
        <Card key={e.date} tone="low" className="flex flex-col gap-gutter-xs">
          <h3 className="font-display text-headline-md text-on-surface">Éclipse totale de Soleil · {fmtFull(e.date).slice(0, 5)}</h3>
          <p className="text-body-sm text-on-surface-variant">Visibilité en France : {e.visibilite_france}. Ne jamais observer le Soleil sans lunettes certifiées.</p>
        </Card>
      ))}
    </>
  );
}

function FilterPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-gutter-md py-gutter-xs font-sans text-label-sm transition-colors duration-150 ${
        active ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-container"
      }`}
    >
      {children}
    </button>
  );
}
