"use client";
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

const clamp2027 = (iso: string) => (iso.startsWith("2027") ? iso : "2027-01-04");

export function JournalView({ quoteByDate, quotes }: { quoteByDate: Record<string, string>; quotes: Record<string, { text: string; auteur: string }> }) {
  const { state, update } = usePlanner();
  const [date, setDate] = useState("2027-01-04");

  useEffect(() => setDate(clamp2027(new Date().toISOString().slice(0, 10))), []);

  const entry: JournalEntry = state.journal[date] ?? {};
  const grat = entry.gratitudes ?? ["", "", ""];
  const set = (fn: (e: JournalEntry) => void) =>
    update((s) => {
      const e = s.journal[date] ?? {};
      fn(e);
      s.journal[date] = e;
    });

  const q = quotes[quoteByDate[date]];
  const long = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date + "T12:00:00Z"));

  return (
    <div className="grid items-start gap-gutter-lg lg:grid-cols-12">
      <div className="flex flex-col gap-gutter-lg lg:col-span-8">
        <Card className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <label htmlFor="journal-date" className="font-sans text-label-sm text-on-surface-variant">
                Jour
              </label>
              <input id="journal-date" type="date" min="2027-01-01" max="2027-12-31" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
            </div>
            <h2 className="font-display text-headline-lg capitalize text-on-surface">{long}</h2>
          </div>

          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="mb-gutter-xs font-sans text-label-lg text-on-surface">Météo intérieure</legend>
            <div className="flex flex-wrap gap-gutter-sm">
              {MOODS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  aria-pressed={entry.mood === m.key}
                  onClick={() => set((e) => void (e.mood = e.mood === m.key ? undefined : m.key))}
                  className={`flex items-center gap-gutter-xs rounded-full border px-gutter-md py-gutter-xs font-sans text-label-lg transition-colors duration-150 ${
                    entry.mood === m.key ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-container"
                  }`}
                >
                  <span aria-hidden="true">{m.emoji}</span>
                  {m.label}
                </button>
              ))}
            </div>
          </fieldset>

          <Field id="j-intention" label="Intention du jour">
            <input id="j-intention" type="text" value={entry.intention ?? ""} placeholder="Aujourd'hui, je choisis…" onChange={(e) => set((x) => void (x.intention = e.target.value))} />
          </Field>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-sans text-label-lg text-on-surface">3 gratitudes</span>
            {[0, 1, 2].map((i) => (
              <input
                key={i}
                type="text"
                aria-label={`Gratitude ${i + 1}`}
                placeholder={`Gratitude ${i + 1}…`}
                value={grat[i] ?? ""}
                onChange={(e) =>
                  set((x) => {
                    const g = x.gratitudes ?? ["", "", ""];
                    g[i] = e.target.value;
                    x.gratitudes = g;
                  })
                }
              />
            ))}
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
        </Card>
      </div>

      <div className="flex flex-col gap-gutter-md lg:col-span-4">
        {q && (
          <Card tone="low" className="flex flex-col gap-gutter-sm">
            <h3 className="font-sans text-title-md text-on-surface">Citation de la semaine</h3>
            <p className="font-display text-headline-md text-on-surface">« {q.text} »</p>
            <p className="text-body-sm text-on-surface-variant">— {q.auteur}</p>
          </Card>
        )}
        <p className="text-body-sm text-on-surface-variant">Tes pages sont enregistrées dans ce navigateur. Utilise « Sauvegarder » dans le menu pour en garder une copie.</p>
      </div>
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="font-sans text-label-lg text-on-surface">
        {label}
      </label>
      {children}
    </div>
  );
}
