"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus, Wallet, X } from "lucide-react";
import { MoonIcon } from "./MoonIcon";
import { SafeImg } from "./SafeImg";
import { Card, Mono, Pill, Plate } from "./ui";
import { IMAGES, fmtFull, fmtShort, weekToSlug } from "@/lib/planner";
import { EventDialog } from "./KeyDatesView";
import { agendaEvents, eventsOn, eventLabel } from "@/lib/events";
import { usePlanner, type MonthLists } from "@/lib/store";
import type { KeyDate, Month } from "@/lib/types";

const addBtn = "rounded-full p-gutter-xs text-on-surface-variant hover:bg-surface-container hover:text-on-surface";
const rm = "shrink-0 text-on-surface-variant hover:text-error";
const addLink = "self-start font-sans text-label-lg text-primary hover:underline";
const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export function MonthView({ month: m, weeks }: { month: Month; weeks: { occurrence_id: string; label: string; plage: string }[] }) {
  const [tab, setTab] = useState<"calendar" | "cover">("calendar");
  const { state, update } = usePlanner();
  const [dlg, setDlg] = useState<Partial<KeyDate> | null>(null);
  // Anciennes zones de texte (objectifs une par ligne, notes) reprises dans les nouvelles listes à la première modification.
  const legacy = (s: typeof state): MonthLists => ({
    goals: (s.monthGoals[m.ym] ?? "").split("\n").map((t) => t.trim()).filter(Boolean).map((text) => ({ text, done: false })),
    notes: (s.monthNotes[m.ym] ?? "").trim() ? [s.monthNotes[m.ym]] : [],
  });
  const ml = state.monthLists[m.ym] ?? legacy(state);
  const setML = (fn: (l: MonthLists) => void) =>
    update((s) => {
      const cur = s.monthLists[m.ym] ?? legacy(s);
      fn(cur);
      s.monthLists[m.ym] = cur;
    });
  const img = IMAGES.month(m.index);
  const phases = m.month_page.phases_lune;
  const cp = m.cover_page;
  const agenda = agendaEvents(state.events, state.projectList);
  const monthEvents = m.month_page.grille
    .flatMap((row) => row.cells)
    .filter((c) => c.dans_mois)
    .flatMap((c) => eventsOn(agenda, c.date).map((e) => ({ e, date: c.date })));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div
          role="tablist"
          aria-label="Vue du mois"
          className="inline-flex items-center gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-gutter-xs"
        >
          {(
            [
              ["calendar", "Grille & Objectifs"],
              ["cover", `MoodBoard`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`rounded-cell px-gutter-md py-gutter-xs font-sans text-label-lg transition-colors duration-150 ${
                tab === key ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-gutter-xs">
          <Link
            href={`/mois/${m.slug}/budget/`}
            className="inline-flex items-center gap-gutter-xs rounded-full bg-primary px-gutter-md py-gutter-xs font-sans text-label-lg text-on-primary transition-colors duration-150 hover:bg-primary-container"
          >
            <Wallet size={14} aria-hidden="true" /> Budget du mois
          </Link>
          {weeks.map((w) => (
            <Link
              key={w.occurrence_id}
              href={`/semaine/${weekToSlug(w.occurrence_id)}/`}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-lowest px-gutter-md py-gutter-xs transition-colors duration-150 hover:bg-primary hover:text-on-primary"
            >
              <Mono>{w.label}</Mono>
              <span className="font-sans text-label-sm">
                {w.plage.slice(0, 5)}–{w.plage.slice(13, 18)}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {tab === "cover" ? (
        <div className="grid items-start gap-gutter-xl lg:grid-cols-12">
          <Plate src={img} alt={`Garde ${m.nom}`} className="lg:col-span-5" />
          <div className="flex flex-col gap-gutter-lg lg:col-span-7">
            <Card className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <Pill tone="tertiary">{cp.lune_traditionnelle}</Pill>
                <Mono className="text-on-surface-variant">
                  {m.nb_jours} jours ({m.jours_ouvres} ouvrés)
                </Mono>
              </div>
              <h3 className="font-display text-display-md text-on-surface">{cp.theme}</h3>
              <p className="text-body-lg text-on-surface-variant text-pretty">{cp.energie}</p>
              <blockquote className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant bg-surface-low p-gutter-md">
                <p className="font-display text-headline-md text-on-surface">« {cp.citation.text} »</p>
                <footer className="text-body-sm text-on-surface-variant">
                  — {cp.citation.auteur} ({cp.citation.source})
                </footer>
              </blockquote>
            </Card>
            <Card className="flex flex-col gap-gutter-sm">
              <h4 className="font-sans text-title-md text-on-surface">Intentions</h4>
              <div className="flex flex-wrap gap-gutter-sm">
                {cp.palette.map((c) => (
                  <div key={c.hex} className="flex items-center gap-gutter-xs">
                    <span className="h-6 w-6 rounded-full border border-outline-variant" style={{ background: c.hex }} />
                    <span className="text-body-sm text-on-surface-variant">{c.nom}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="flex flex-col gap-gutter-sm">
              <h4 className="font-sans text-title-md text-on-surface">Pleine lune du mois</h4>
              <p className="tabular text-body-md text-on-surface-variant">
                {cp.pleine_lune.jour} {fmtFull(cp.pleine_lune.date)} à {cp.pleine_lune.heure_locale} (heure de Paris)
              </p>
            </Card>
          </div>
        </div>
      ) : (
        <div className="grid items-start gap-gutter-lg lg:grid-cols-12">
          <div className="flex flex-col gap-gutter-sm lg:col-span-8">
            <div className="grid grid-cols-8 gap-gutter-xs pb-gutter-xs text-center">
              {["ISO", ...DAYS].map((d) => (
                <span key={d} className="font-sans text-label-sm text-on-surface-variant">
                  {d}
                </span>
              ))}
            </div>
            <div className="flex flex-col gap-gutter-xs">
              {m.month_page.grille.map((row) => (
                <div key={row.occurrence_id} className="grid grid-cols-8 items-stretch gap-gutter-xs">
                  <Link
                    href={`/semaine/${weekToSlug(row.occurrence_id)}/`}
                    className="flex flex-col items-center justify-center rounded-cell border border-outline-variant bg-surface-low px-gutter-xs py-gutter-sm transition-colors duration-150 hover:bg-primary hover:text-on-primary"
                  >
                    <Mono>{row.label}</Mono>
                    {row.chevauchement && <span className="font-sans text-label-sm opacity-75">chev.</span>}
                  </Link>
                  {row.cells.map((cell) => {
                    const holiday = cell.marques.includes("ferie");
                    const pont = cell.marques.includes("pont");
                    const moon = phases.find((p) => p.date === cell.date);
                    const tasks = state.dayTasks[cell.date] ?? [];
                    const evs = cell.dans_mois ? eventsOn(agenda, cell.date) : [];
                    const done = tasks.filter((t) => t.done).length;
                    const bg = !cell.dans_mois
                      ? "bg-surface-container text-on-surface-variant opacity-55"
                      : holiday
                        ? "bg-secondary-container text-on-secondary-container"
                        : "bg-surface-lowest text-on-surface";
                    return (
                      <Link
                        key={cell.date}
                        href={`/semaine/${weekToSlug(row.occurrence_id)}/`}
                        className={`flex min-h-20 flex-col justify-between gap-gutter-xs rounded-cell border border-outline-variant p-gutter-xs transition-colors duration-150 hover:border-primary ${bg}`}
                      >
                        <div className="flex items-center justify-between gap-gutter-xs">
                          <Mono>{cell.jour_du_mois}</Mono>
                          {moon && (
                            <span className="text-tertiary" title={`${moon.label} (${moon.heure_locale})`}>
                              <MoonIcon type={moon.type} size={16} />
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-gutter-xs">
                          {holiday && <span className="font-sans text-label-sm">Férié</span>}
                          {pont && <span className="font-sans text-label-sm text-tertiary">Pont</span>}
                          {evs.length > 0 && (
                            <span className="max-w-full truncate font-sans text-label-sm text-secondary" title={evs.map(eventLabel).join(" · ")}>
                              ● {evs[0].title}
                              {evs.length > 1 ? ` +${evs.length - 1}` : ""}
                            </span>
                          )}
                          {tasks.length > 0 && (
                            <Mono className="text-primary">
                              {done}/{tasks.length}
                            </Mono>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md lg:col-span-4">
            <div className="flex items-center gap-gutter-md rounded-md border border-outline-variant bg-surface-lowest p-gutter-sm">
              <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-cell bg-gradient-to-br from-sage-soft to-gold-soft">
                <SafeImg src={img} alt={m.nom} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-display text-headline-md text-on-surface">{cp.mot_cle}</span>
                <span className="text-body-sm text-on-surface-variant">{cp.lune_traditionnelle}</span>
              </div>
            </div>

            <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
              <h4 className="font-sans text-title-md text-on-surface">Phases de la lune</h4>
              {phases.map((p) => (
                <div key={p.date + p.type} className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant py-gutter-xs last:border-b-0">
                  <span className="flex items-center gap-gutter-sm text-body-md text-on-surface">
                    <span className="text-tertiary">
                      <MoonIcon type={p.type} size={20} />
                    </span>
                    {p.label}
                  </span>
                  <Mono className="text-on-surface-variant">
                    {p.jour.slice(0, 3)}. {fmtShort(p.date)} · {p.heure_locale}
                  </Mono>
                </div>
              ))}
            </Card>

            <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
              <h4 className="font-sans text-title-md text-on-surface">Rappels & dates clés</h4>
              {m.month_page.rappels_dates_cles.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant">Aucun jour férié ou événement majeur ce mois-ci.</p>
              ) : (
                m.month_page.rappels_dates_cles.map((r) => (
                  <div key={r.date} className="flex items-start justify-between gap-gutter-sm border-b border-outline-variant py-gutter-xs last:border-b-0">
                    <Mono className="shrink-0 text-secondary">{r.date_fr.slice(0, 5)}</Mono>
                    <span className="text-right text-body-sm text-on-surface">{r.items.map((i) => i.label).join(" · ")}</span>
                  </div>
                ))
              )}
            </Card>

            <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
              <div className="flex items-center justify-between">
                <h4 className="font-sans text-title-md text-on-surface">Mes dates clés</h4>
                <button type="button" data-no-print aria-label="Ajouter une date clé" onClick={() => setDlg({ date: m.debut })} className={addBtn}><Plus size={16} /></button>
              </div>
              {monthEvents.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant">Aucun anniversaire ni rendez-vous ce mois-ci.</p>
              ) : (
                monthEvents.map(({ e, date }) => {
                  const cls = "flex items-start justify-between gap-gutter-sm border-b border-outline-variant py-gutter-xs last:border-b-0";
                  const row = (
                    <>
                      <Mono className="shrink-0 text-secondary">{fmtShort(date)}</Mono>
                      <span className="text-right text-body-sm text-on-surface">{eventLabel(e)}</span>
                    </>
                  );
                  return e.id.startsWith("pj-") || e.id.startsWith("ps-") ? (
                    <div key={e.id + date} className={cls}>{row}</div>
                  ) : (
                    <button key={e.id + date} type="button" aria-label={`Modifier ${e.title}`} onClick={() => setDlg(e)} className={`${cls} w-full text-left hover:bg-surface-container`}>{row}</button>
                  );
                })
              )}
            </Card>

            <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
              <h4 className="font-sans text-title-md text-on-surface">Objectifs du mois</h4>
              {ml.goals.map((g, i) => (
                <div key={i} className="flex items-center gap-gutter-xs">
                  <input type="checkbox" aria-label={`Objectif ${i + 1} atteint`} checked={g.done} onChange={() => setML((l) => void (l.goals[i].done = !l.goals[i].done))} />
                  <input type="text" aria-label={`Objectif ${i + 1}`} placeholder={`Une intention pour ${m.nom}…`} value={g.text} className={g.done ? "line-through opacity-60" : ""} onChange={(e) => setML((l) => void (l.goals[i].text = e.target.value))} />
                  <button type="button" aria-label={`Supprimer l'objectif ${i + 1}`} onClick={() => setML((l) => void l.goals.splice(i, 1))} className={rm}><X size={14} /></button>
                </div>
              ))}
              <button type="button" onClick={() => setML((l) => void l.goals.push({ text: "", done: false }))} className={addLink}>+ Ajouter un objectif</button>
            </Card>

            <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
              <h4 className="font-sans text-title-md text-on-surface">Notes</h4>
              {ml.notes.map((n, i) => (
                <div key={i} className="flex items-start gap-gutter-xs">
                  <textarea aria-label={`Note ${i + 1}`} rows={2} placeholder="Idées, rendez-vous, lectures…" value={n} onChange={(e) => setML((l) => void (l.notes[i] = e.target.value))} />
                  <button type="button" aria-label={`Supprimer la note ${i + 1}`} onClick={() => setML((l) => void l.notes.splice(i, 1))} className={`${rm} mt-gutter-xs`}><X size={14} /></button>
                </div>
              ))}
              <button type="button" onClick={() => setML((l) => void l.notes.push(""))} className={addLink}>+ Ajouter une note</button>
            </Card>
          </div>
        </div>
      )}
      {dlg && <EventDialog key={dlg.id ?? "new"} initial={dlg} onClose={() => setDlg(null)} />}
    </>
  );
}
