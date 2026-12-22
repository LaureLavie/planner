"use client";
import Link from "next/link";
import { useState } from "react";
import { X, Plus } from "lucide-react";
import { MoonIcon } from "./MoonIcon";
import { Card, Mono, Pill } from "./ui";
import { agendaEvents, eventLabel, eventsOn } from "@/lib/events";
import { usePlanner } from "@/lib/store";
import type { Quote, Week } from "@/lib/types";

const EMPTY = { priorities: ["", "", ""], goals: "", notes: "" };

export function WeekView({ week: w, quote, monthSlug, monthName }: { week: Week; quote: Quote | null; monthSlug: string; monthName: string }) {
  const { state, update } = usePlanner();
  const shown = quote ? (state.quoteEdits[quote.id] === undefined ? quote : state.quoteEdits[quote.id]) : null; // citation modifiée ou retirée dans Notes
  const wd = state.weekData[w.occurrence_id] ?? EMPTY;
  const grat = state.gratitude[w.occurrence_id] ?? ["", "", ""];

  const setWeek = (fn: (d: typeof EMPTY) => void) =>
    update((s) => {
      const cur = s.weekData[w.occurrence_id] ?? structuredClone(EMPTY);
      fn(cur);
      s.weekData[w.occurrence_id] = cur;
    });

  return (
    <>
      <div className="grid items-stretch gap-gutter-lg lg:grid-cols-12">
        <Card className="flex flex-col justify-between gap-gutter-sm lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="rounded-full bg-primary px-gutter-sm py-gutter-xs font-mono text-mono-md tabular text-on-primary">{w.label}</span>
              <span className="tabular font-sans text-title-md text-on-surface">{w.plage}</span>
            </div>
            <span className="flex items-center gap-gutter-sm">
              <span className="font-sans text-label-sm text-on-surface-variant">
                {w.chevauchement ? `Semaine chevauchante · ${w.role_occurrence}` : "Semaine complète"}
              </span>
              <Link href={`/mois/${monthSlug}/`} className="font-sans text-label-sm text-primary underline-offset-2 hover:underline">
                ← {monthName}
              </Link>
            </span>
          </div>
          {shown && (
            <blockquote className="flex flex-col gap-gutter-xs border-t border-outline-variant pt-gutter-sm">
              <p className="font-display text-headline-md text-on-surface">« {shown.text} »</p>
              <footer className="text-body-sm text-on-surface-variant">— {shown.auteur}</footer>
            </blockquote>
          )}
        </Card>

        <Card tone="low" className="flex flex-col gap-gutter-sm lg:col-span-4">
          <h3 className="font-sans text-title-md text-on-surface">Top 3 priorités</h3>
          {[0, 1, 2].map((i) => (
            <input
              key={i}
              type="text"
              aria-label={`Priorité ${i + 1}`}
              placeholder={`Priorité ${i + 1}…`}
              value={wd.priorities[i] ?? ""}
              onChange={(e) => setWeek((d) => void (d.priorities[i] = e.target.value))}
            />
          ))}
        </Card>
      </div>

      <div className="grid items-stretch gap-gutter-md md:grid-cols-2 lg:grid-cols-4">
        {w.days.map((day) => (
          <DayCard key={day.date} day={day} />
        ))}

        <Card tone="low" className="flex flex-col gap-gutter-sm !p-gutter-md">
          <h4 className="font-sans text-title-md text-on-surface">Bilan & Gratitude</h4>
          <label htmlFor="week-goals" className="font-sans text-label-sm text-on-surface-variant">
            Objectifs de la semaine
          </label>
          <textarea id="week-goals" rows={2} placeholder="Cap de la semaine…" value={wd.goals} onChange={(e) => setWeek((d) => void (d.goals = e.target.value))} />
          <label htmlFor="week-notes" className="font-sans text-label-sm text-on-surface-variant">
            Notes libres
          </label>
          <textarea id="week-notes" rows={2} placeholder="Pensées, idées…" value={wd.notes} onChange={(e) => setWeek((d) => void (d.notes = e.target.value))} />
          <span className="font-sans text-label-sm text-on-surface-variant">3 gratitudes</span>
          {[0, 1, 2].map((i) => (
            <input
              key={i}
              type="text"
              aria-label={`Gratitude ${i + 1}`}
              placeholder={`Gratitude ${i + 1}…`}
              value={grat[i] ?? ""}
              onChange={(e) =>
                update((s) => {
                  const g = s.gratitude[w.occurrence_id] ?? ["", "", ""];
                  g[i] = e.target.value;
                  s.gratitude[w.occurrence_id] = g;
                })
              }
            />
          ))}
        </Card>
      </div>
    </>
  );
}

function DayCard({ day }: { day: Week["days"][number] }) {
  const { state, update } = usePlanner();
  const [draft, setDraft] = useState("");
  const tasks = state.dayTasks[day.date] ?? [];

  const keyDates = eventsOn(agendaEvents(state.events, state.projectList), day.date);

  const add = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;
    update((s) => void (s.dayTasks[day.date] = [...(s.dayTasks[day.date] ?? []), { text, done: false }]));
    setDraft("");
  };

  return (
    <Card className={`flex flex-col gap-gutter-sm !p-gutter-md ${day.dans_mois_affiche ? "" : "opacity-75"}`}>
      <header className="flex items-center justify-between gap-gutter-xs border-b border-outline-variant pb-gutter-xs">
        <div className="flex items-baseline gap-gutter-xs">
          <h4 className={`font-sans text-title-md ${day.est_weekend ? "text-secondary" : "text-on-surface"}`}>{day.jour}</h4>
          <Mono className="text-on-surface-variant">{day.date_fr.slice(0, 5)}</Mono>
        </div>
        {day.lune && (
          <span
            className="inline-flex items-center rounded-full bg-tertiary-container p-gutter-xs text-on-tertiary-container"
            title={`${day.lune.label} ${day.lune.heure_locale}`}
          >
            <MoonIcon type={day.lune.type} size={16} />
          </span>
        )}
      </header>

      {day.evenements.length > 0 && (
        <div className="flex flex-wrap gap-gutter-xs">
          {day.evenements.map((ev) => (
            <Pill key={ev.label} tone="secondary">
              {ev.label}
            </Pill>
          ))}
        </div>
      )}

      {keyDates.length > 0 && (
        <div className="flex flex-wrap gap-gutter-xs">
          {keyDates.map((ev) => (
            <Pill key={ev.id} tone={ev.kind === "anniversaire" ? "tertiary" : ev.kind === "rendez-vous" ? "primary" : "secondary"}>
              {ev.kind === "anniversaire" ? "🎂 " : ev.kind === "rendez-vous" ? "📅 " : "🔔 "}
              {eventLabel(ev)}
            </Pill>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col">
        {tasks.length === 0 && <p className="text-body-sm italic text-on-surface-variant">Aucune tâche planifiée</p>}
        {tasks.map((t, idx) => (
          <div key={idx} className="flex items-center justify-between gap-gutter-xs border-b border-outline-variant py-gutter-xs last:border-b-0">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-gutter-xs">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => update((s) => void (s.dayTasks[day.date][idx].done = !s.dayTasks[day.date][idx].done))}
              />
              <span className={`text-body-sm text-on-surface ${t.done ? "line-through opacity-60" : ""}`}>{t.text}</span>
            </label>
            <button
              type="button"
              aria-label="Supprimer la tâche"
              onClick={() => update((s) => void s.dayTasks[day.date].splice(idx, 1))}
              className="text-on-surface-variant hover:text-error"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={add} className="flex items-center gap-gutter-xs pt-gutter-xs">
        <input type="text" aria-label={`Ajouter une tâche le ${day.date_fr}`} placeholder="Ajouter…" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => add()} />
        <button
          type="submit"
          aria-label="Ajouter"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-cell bg-primary text-on-primary hover:bg-primary-container"
        >
          <Plus size={16} />
        </button>
      </form>
    </Card>
  );
}
