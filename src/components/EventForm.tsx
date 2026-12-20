"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { KIND_LABEL } from "@/lib/events";
import { uid, usePlanner } from "@/lib/store";
import type { EventKind } from "@/lib/types";

/** Formulaire d'ajout d'une date clé (anniversaire, rendez-vous, rappel). */
export function EventForm({ defaultDate = "2027-01-01" }: { defaultDate?: string }) {
  const { update } = usePlanner();
  const [kind, setKind] = useState<EventKind>("anniversaire");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("");
  const [yearly, setYearly] = useState(true);

  const onKind = (k: EventKind) => {
    setKind(k);
    setYearly(k === "anniversaire");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t || !date) return;
    update((s) => void s.events.push({ id: uid(), date, title: t, kind, time: time || undefined, yearly }));
    setTitle("");
    setTime("");
  };

  return (
    <form onSubmit={submit} className="grid gap-gutter-sm sm:grid-cols-2">
      <div className="flex flex-col gap-gutter-xs">
        <label htmlFor="ev-kind" className="font-sans text-label-sm text-on-surface-variant">
          Type
        </label>
        <select id="ev-kind" value={kind} onChange={(e) => onKind(e.target.value as EventKind)}>
          {(Object.keys(KIND_LABEL) as EventKind[]).map((k) => (
            <option key={k} value={k}>
              {KIND_LABEL[k]}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <label htmlFor="ev-title" className="font-sans text-label-sm text-on-surface-variant">
          Titre
        </label>
        <input id="ev-title" type="text" required placeholder="Anniversaire de Maman, dentiste…" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <label htmlFor="ev-date" className="font-sans text-label-sm text-on-surface-variant">
          Date (2027)
        </label>
        <input id="ev-date" type="date" required min="2027-01-01" max="2027-12-31" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <label htmlFor="ev-time" className="font-sans text-label-sm text-on-surface-variant">
          Heure (facultatif)
        </label>
        <input id="ev-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      <label className="flex cursor-pointer items-center gap-gutter-sm font-sans text-label-lg text-on-surface sm:col-span-2">
        <input type="checkbox" checked={yearly} onChange={(e) => setYearly(e.target.checked)} />
        Se répète chaque année (même jour et même mois)
      </label>
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-gutter-xs rounded-cell bg-primary px-gutter-md py-gutter-sm font-sans text-label-lg text-on-primary hover:bg-primary-container sm:col-span-2"
      >
        <Plus size={16} /> Ajouter au planner
      </button>
    </form>
  );
}
