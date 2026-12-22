"use client";
import { Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SafeImg } from "./SafeImg";
import { Mono, Pill } from "./ui";
import { KIND_LABEL, agendaEvents } from "@/lib/events";
import { IMAGES, months } from "@/lib/planner";
import { uid, usePlanner } from "@/lib/store";
import type { EventKind, KeyDate } from "@/lib/types";

const TONE: Record<EventKind, "tertiary" | "secondary" | "primary"> = { anniversaire: "tertiary", "rendez-vous": "primary", rappel: "secondary" };
const btn = "inline-flex items-center justify-center gap-gutter-xs rounded-cell px-gutter-md py-gutter-sm font-sans text-label-lg";
const primary = `${btn} bg-primary text-on-primary hover:bg-primary-container`;
const ghost = `${btn} border border-outline-variant text-on-surface hover:bg-surface-container`;
const iconBtn = "rounded-full p-gutter-xs text-on-surface-variant hover:bg-surface-container hover:text-on-surface";
const lab = "font-sans text-label-sm text-on-surface-variant";
const isProject = (e: KeyDate) => e.id.startsWith("pj-") || e.id.startsWith("ps-"); // dates venues des projets : lecture seule ici

export function KeyDatesView() {
  const { state } = usePlanner();
  const [filter, setFilter] = useState<"all" | EventKind>("all");
  const [dlg, setDlg] = useState<Partial<KeyDate> | null>(null);
  const list = agendaEvents(state.events, state.projectList)
    .filter((e) => filter === "all" || e.kind === filter)
    .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")));

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Filtrer par type">
          {([["all", "Tout"], ["anniversaire", "Anniversaires"], ["rendez-vous", "Rendez-vous"], ["rappel", "Rappels"]] as const).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}
              className={`rounded-full px-gutter-md py-gutter-xs font-sans text-label-sm transition-colors duration-150 ${filter === k ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-container"}`}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setDlg({})} className={primary}><Plus size={16} /> Nouvel événement</button>
      </div>

      <div className="grid gap-gutter-lg lg:grid-cols-2 2xl:grid-cols-3">
        {months.map((m) => {
          const hex = m.cover_page.palette[0]?.hex ?? "#9DB9E0";
          const items = list.filter((e) => Number(e.date.slice(5, 7)) === m.index);
          return (
            <article key={m.slug} style={{ borderTopColor: hex }} className="grid grid-cols-[6.5rem_1fr] gap-gutter-md overflow-hidden rounded-lg border border-t-4 border-outline-variant bg-surface-lowest p-gutter-sm sm:grid-cols-[8rem_1fr]">
              <Link href={`/mois/${m.slug}/`} aria-label={`Ouvrir ${m.nom}`} className="relative block aspect-[2/3] self-start overflow-hidden rounded-md bg-gradient-to-br from-sage-soft via-gold-soft to-secondary-container">
                <SafeImg src={IMAGES.month(m.index)} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-col gap-gutter-xs">
                <header className="flex items-center justify-between gap-gutter-xs">
                  <Link href={`/mois/${m.slug}/`} className="font-display text-headline-md text-on-surface hover:underline">{m.nom}</Link>
                  <button type="button" aria-label={`Ajouter un événement en ${m.nom}`} onClick={() => setDlg({ date: `${m.ym}-01` })} className={iconBtn}><Plus size={18} /></button>
                </header>
                {items.length === 0 && <p className={lab}>Rien de prévu ce mois-ci.</p>}
                {items.map((e) => {
                  const body = (
                    <>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-mono-sm text-on-surface tabular" style={{ backgroundColor: `${hex}55` }}>{e.date.slice(8, 10)}</span>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-body-md text-on-surface">{e.title}</span>
                        <span className="flex flex-wrap items-center gap-gutter-xs">
                          {e.time && <Mono className="text-on-surface-variant">{e.time}</Mono>}
                          <Pill tone={TONE[e.kind]}>{isProject(e) ? "Projet" : KIND_LABEL[e.kind]}</Pill>
                          {e.yearly && <Pill>chaque année</Pill>}
                        </span>
                      </span>
                    </>
                  );
                  return isProject(e) ? (
                    <div key={e.id} className="flex items-center gap-gutter-sm rounded-cell p-gutter-xs">{body}</div>
                  ) : (
                    <button key={e.id} type="button" aria-label={`Modifier ${e.title}`} onClick={() => setDlg(e)} className="flex items-center gap-gutter-sm rounded-cell p-gutter-xs text-left hover:bg-surface-container">{body}</button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
      {dlg && <EventDialog key={dlg.id ?? "new"} initial={dlg} onClose={() => setDlg(null)} />}
    </div>
  );
}

export function EventDialog({ initial, onClose }: { initial: Partial<KeyDate>; onClose: () => void }) {
  const { update } = usePlanner();
  const [kind, setKind] = useState<EventKind>(initial.kind ?? "anniversaire");
  const [title, setTitle] = useState(initial.title ?? "");
  const [date, setDate] = useState(initial.date ?? "2027-01-01");
  const [time, setTime] = useState(initial.time ?? "");
  const [yearly, setYearly] = useState(initial.yearly ?? true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t || !date) return;
    update((s) => {
      const v = { date, title: t, kind, time: time || undefined, yearly };
      const ex = initial.id ? s.events.find((x) => x.id === initial.id) : undefined;
      if (ex) Object.assign(ex, v);
      else s.events.push({ id: uid(), ...v });
    });
    onClose();
  };
  const remove = () => {
    if (!window.confirm("Supprimer cet événement ?")) return;
    update((s) => void (s.events = s.events.filter((x) => x.id !== initial.id)));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-gutter-md" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form role="dialog" aria-modal="true" aria-labelledby="ev-heading" onSubmit={save} className="flex max-h-full w-full max-w-lg flex-col gap-gutter-md overflow-y-auto rounded-lg border border-outline-variant bg-surface-lowest p-gutter-lg shadow-xl">
        <div className="flex items-center justify-between">
          <h2 id="ev-heading" className="font-display text-headline-md text-on-surface">{initial.id ? "Modifier l'événement" : "Nouvel événement"}</h2>
          <button type="button" aria-label="Fermer" onClick={onClose} className={iconBtn}><X size={18} /></button>
        </div>
        <div className="grid gap-gutter-sm sm:grid-cols-2">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="ev-kind" className={lab}>Type</label>
            <select id="ev-kind" value={kind} onChange={(e) => { const k = e.target.value as EventKind; setKind(k); if (!initial.id) setYearly(k === "anniversaire"); }}>
              {(Object.keys(KIND_LABEL) as EventKind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="ev-title" className={lab}>Titre</label>
            <input id="ev-title" type="text" required autoFocus placeholder="Anniversaire de Maman, dentiste…" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="ev-date" className={lab}>Date (2027)</label>
            <input id="ev-date" type="date" required min="2027-01-01" max="2027-12-31" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="ev-time" className={lab}>Heure (facultatif)</label>
            <input id="ev-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <label className="flex cursor-pointer items-center gap-gutter-sm font-sans text-label-lg text-on-surface sm:col-span-2">
            <input type="checkbox" checked={yearly} onChange={(e) => setYearly(e.target.checked)} /> Se répète chaque année (même jour et même mois)
          </label>
        </div>
        <div className="flex flex-wrap gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          <button type="submit" className={primary}>Enregistrer</button>
          <button type="button" onClick={onClose} className={ghost}>Annuler</button>
          {initial.id && <button type="button" onClick={remove} className={`${ghost} ml-auto`}><Trash2 size={16} /> Supprimer</button>}
        </div>
      </form>
    </div>
  );
}
