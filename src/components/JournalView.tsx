"use client";
import { ArrowLeft, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Card } from "./ui";
import { usePlanner, type JournalEntry } from "@/lib/store";

const MOODS = [
  { key: "radieux", emoji: "🌕", label: "Radieux" },
  { key: "serein", emoji: "🌤️", label: "Serein" },
  { key: "pensif", emoji: "🌙", label: "Pensif" },
  { key: "fatigue", emoji: "🌫️", label: "Fatigué" },
  { key: "orageux", emoji: "⛈️", label: "Orageux" },
];
const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

const btn = "inline-flex items-center justify-center gap-gutter-xs rounded-cell px-gutter-md py-gutter-sm font-sans text-label-lg";
const primary = `${btn} bg-primary text-on-primary hover:bg-primary-container`;
const ghost = `${btn} border border-outline-variant text-on-surface hover:bg-surface-container`;
const iconBtn = "rounded-full p-gutter-xs text-on-surface-variant hover:bg-surface-container hover:text-on-surface";
const lab = "font-sans text-label-sm text-on-surface-variant";
const clamp2027 = (iso: string) => (iso.startsWith("2027") ? iso : "2027-01-04");
const longFr = (iso: string) => new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
const filled = (e: JournalEntry) => (e.gratitudes ?? []).filter((g) => g.trim()).length;
const isEmpty = (e: JournalEntry) => !e.mood && !e.intention?.trim() && !filled(e) && !e.victoire?.trim() && !e.lecon?.trim() && !e.tomorrow?.trim();

export function JournalView({ quoteByDate, quotes }: { quoteByDate: Record<string, string>; quotes: Record<string, { text: string; auteur: string }> }) {
  const { state, update } = usePlanner();
  const [openDate, setOpenDate] = useState<string | null>(null);
  const [pick, setPick] = useState("2027-01-04");
  const [month, setMonth] = useState("");
  useEffect(() => setPick(clamp2027(new Date().toISOString().slice(0, 10))), []);

  const entry = openDate ? state.journal[openDate] : undefined;
  const open = (d: string) => {
    update((s) => void (s.journal[d] ??= { gratitudes: ["", "", ""] }));
    setOpenDate(d);
  };
  const close = () => {
    const d = openDate;
    if (d && entry && isEmpty(entry)) update((s) => void delete s.journal[d]); // une page restée vide n'est pas conservée
    setOpenDate(null);
  };
  const remove = (d: string) => update((s) => void delete s.journal[d]);
  const set = (fn: (e: JournalEntry) => void) => update((s) => fn(s.journal[openDate!]));

  if (openDate && entry) {
    const grat = entry.gratitudes ?? [];
    const id = quoteByDate[openDate];
    const q = id ? (state.quoteEdits[id] === undefined ? quotes[id] : state.quoteEdits[id]) : null;
    return (
      <div className="flex flex-col gap-gutter-lg">
        <button type="button" onClick={close} className={`${ghost} self-start`}><ArrowLeft size={16} /> Mes pages</button>
        <div className="grid items-start gap-gutter-lg lg:grid-cols-12">
          <Card className="flex flex-col gap-gutter-md lg:col-span-8">
            <h2 className="font-display text-headline-lg capitalize text-on-surface">{longFr(openDate)}</h2>

            <fieldset className="flex flex-col gap-gutter-sm">
              <legend className="mb-gutter-xs font-sans text-label-lg text-on-surface">Météo intérieure</legend>
              <div className="flex flex-wrap gap-gutter-sm">
                {MOODS.map((m) => (
                  <button key={m.key} type="button" aria-pressed={entry.mood === m.key} onClick={() => set((e) => void (e.mood = e.mood === m.key ? undefined : m.key))}
                    className={`flex items-center gap-gutter-xs rounded-full border px-gutter-md py-gutter-xs font-sans text-label-lg transition-colors duration-150 ${entry.mood === m.key ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-container"}`}>
                    <span aria-hidden="true">{m.emoji}</span>{m.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <Field id="j-intention" label="Intention du jour">
              <input id="j-intention" type="text" value={entry.intention ?? ""} placeholder="Aujourd'hui, je choisis…" onChange={(e) => set((x) => void (x.intention = e.target.value))} />
            </Field>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-sans text-label-lg text-on-surface">Gratitudes ({filled(entry)})</span>
              {grat.map((g, i) => (
                <div key={i} className="flex items-center gap-gutter-xs">
                  <input type="text" aria-label={`Gratitude ${i + 1}`} placeholder={`Gratitude ${i + 1}…`} value={g} onChange={(e) => set((x) => void (x.gratitudes![i] = e.target.value))} />
                  <button type="button" aria-label={`Retirer la gratitude ${i + 1}`} onClick={() => set((x) => void x.gratitudes!.splice(i, 1))} className={`${iconBtn} hover:text-error`}><X size={16} /></button>
                </div>
              ))}
              <button type="button" onClick={() => set((x) => void (x.gratitudes = [...(x.gratitudes ?? []), ""]))} className={`${ghost} self-start`}><Plus size={16} /> Ajouter une gratitude</button>
            </div>

            <div className="grid gap-gutter-md md:grid-cols-2">
              <Field id="j-victoire" label="Bilan du soir — une victoire">
                <textarea id="j-victoire" rows={3} value={entry.victoire ?? ""} onChange={(e) => set((x) => void (x.victoire = e.target.value))} />
              </Field>
              <Field id="j-lecon" label="Bilan du soir — une leçon">
                <textarea id="j-lecon" rows={3} value={entry.lecon ?? ""} onChange={(e) => set((x) => void (x.lecon = e.target.value))} />
              </Field>
            </div>
            <Field id="j-tomorrow" label="Pour demain">
              <textarea id="j-tomorrow" rows={2} value={entry.tomorrow ?? ""} onChange={(e) => set((x) => void (x.tomorrow = e.target.value))} />
            </Field>

            <div className="flex flex-wrap gap-gutter-sm border-t border-outline-variant pt-gutter-md">
              <button type="button" onClick={close} className={primary}>Terminé</button>
              <button type="button" onClick={() => window.confirm("Supprimer cette page du journal ?") && (remove(openDate), setOpenDate(null))} className={ghost}><Trash2 size={16} /> Supprimer cette page</button>
            </div>
          </Card>

          <div className="flex flex-col gap-gutter-md lg:col-span-4">
            {q && (
              <Card tone="low" className="flex flex-col gap-gutter-sm">
                <h3 className="font-sans text-title-md text-on-surface">Citation de la semaine</h3>
                <p className="font-display text-headline-md text-on-surface">« {q.text} »</p>
                <p className="text-body-sm text-on-surface-variant">— {q.auteur}</p>
              </Card>
            )}
            <p className="text-body-sm text-on-surface-variant">Tout s'enregistre au fil de la frappe. « Sauvegarder » dans le menu confirme l'envoi dans ton compte.</p>
          </div>
        </div>
      </div>
    );
  }

  const dates = Object.keys(state.journal).filter((d) => !month || d.slice(5, 7) === month).sort().reverse();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <Card className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-wrap items-end gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="journal-date" className={lab}>Jour</label>
            <input id="journal-date" type="date" min="2027-01-01" max="2027-12-31" value={pick} onChange={(e) => e.target.value && setPick(e.target.value)} />
          </div>
          <button type="button" onClick={() => open(pick)} className={primary}><Plus size={16} /> {state.journal[pick] ? "Ouvrir cette page" : "Nouvelle page"}</button>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <label htmlFor="journal-month" className={lab}>Afficher</label>
          <select id="journal-month" value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="">Tous les mois</option>
            {MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>)}
          </select>
        </div>
      </Card>

      <div className="grid gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
        {dates.map((d) => {
          const e = state.journal[d];
          const mood = MOODS.find((m) => m.key === e.mood);
          const n = filled(e);
          return (
            <Card key={d} className="flex flex-col gap-gutter-sm">
              <button type="button" onClick={() => setOpenDate(d)} className="flex flex-col gap-gutter-xs text-left">
                <h3 className="font-display text-title-md capitalize text-on-surface">{mood && <span aria-hidden="true">{mood.emoji} </span>}{longFr(d)}</h3>
                {e.intention && <p className="text-body-sm italic text-on-surface">« {e.intention} »</p>}
                {n > 0 && <p className={lab}>{n} gratitude{n > 1 ? "s" : ""} · {(e.gratitudes ?? []).find((g) => g.trim())}</p>}
                {e.victoire && <p className="line-clamp-2 text-body-sm text-on-surface-variant">{e.victoire}</p>}
                {isEmpty(e) && <p className={lab}>Page vide</p>}
              </button>
              <div className="mt-auto flex justify-end gap-gutter-xs">
                <button type="button" aria-label="Modifier cette page" onClick={() => setOpenDate(d)} className={iconBtn}><Pencil size={16} /></button>
                <button type="button" aria-label="Supprimer cette page" onClick={() => window.confirm("Supprimer cette page du journal ?") && remove(d)} className={`${iconBtn} hover:text-error`}><Trash2 size={16} /></button>
              </div>
            </Card>
          );
        })}
      </div>
      {!dates.length && <p className="text-body-md text-on-surface-variant">{month ? "Aucune page ce mois-ci." : "Aucune page pour l'instant : choisis un jour et ajoute ta première page."}</p>}
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="font-sans text-label-lg text-on-surface">{label}</label>
      {children}
    </div>
  );
}
