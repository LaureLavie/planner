"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { MoonIcon } from "./MoonIcon";
import { Card, Mono, Pill } from "./ui";
import { ARCHETYPES, addDays, cycleLen, dayInfo, nearestPhase, type CyclePhase } from "@/lib/cycle";
import { allPhases, fmtFull, months } from "@/lib/planner";
import { usePlanner } from "@/lib/store";

const MOON_BY_DATE = new Map(allPhases.map((p) => [p.date, p]));
const STYLE: Record<CyclePhase, string> = {
  regles: "bg-secondary-container border-secondary",
  folliculaire: "bg-primary/10 border-outline-variant",
  ovulation: "bg-tertiary-container border-tertiary",
  luteale: "bg-surface-low border-outline-variant",
};
const LABEL: Record<CyclePhase, string> = { regles: "Règles", folliculaire: "Phase folliculaire", ovulation: "Fenêtre d'ovulation", luteale: "Phase lutéale" };
const gap = (g: number) => (g === 0 ? "le jour même" : g > 0 ? `${g} j après` : `${-g} j avant`);
const field = "flex flex-col gap-gutter-xs";
const lab = "font-sans text-label-sm text-on-surface-variant";

export function CycleView() {
  const { state, update } = usePlanner();
  const c = state.cycle;
  const starts = [...c.starts].sort();
  const last = starts.at(-1);
  const [date, setDate] = useState("");
  const [mi, setMi] = useState(0);
  const [sel, setSel] = useState<string | null>(null);

  const arch = last ? nearestPhase(last) : null;
  const A = arch ? ARCHETYPES[arch.phase.type] : null;
  const toggleStart = (d: string) =>
    update((s) => {
      const i = s.cycle.starts.indexOf(d);
      if (i >= 0) s.cycle.starts.splice(i, 1);
      else s.cycle.starts.push(d);
    });

  const m = months[mi];
  const [y, mo] = m.ym.split("-").map(Number);
  const nbDays = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(y, mo - 1, 1)).getUTCDay() + 6) % 7;
  const selInfo = sel ? dayInfo(sel, c) : null;
  const selMoon = sel ? MOON_BY_DATE.get(sel) : undefined;
  const num = (k: "cycleLength" | "periodLength") => (e: React.ChangeEvent<HTMLInputElement>) => update((s) => void (s.cycle[k] = Number(e.target.value)));

  return (
    <div className="mt-gutter-lg flex flex-col gap-gutter-lg">
      <section className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <Card className="flex flex-col gap-gutter-md lg:col-span-7">
          <h2 className="font-display text-headline-md text-on-surface">Dater &amp; paramétrer mon cycle</h2>
          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
            <div className={field}>
              <label htmlFor="cy-date" className={lab}>1er jour des règles</label>
              <input id="cy-date" type="date" min="2027-01-01" max="2027-12-31" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className={field}>
              <label htmlFor="cy-len" className={lab}>Durée du cycle (jours)</label>
              <input id="cy-len" type="number" min={20} max={45} value={c.cycleLength || ""} onChange={num("cycleLength")} />
            </div>
            <div className={field}>
              <label htmlFor="cy-per" className={lab}>Durée des règles (jours)</label>
              <input id="cy-per" type="number" min={2} max={10} value={c.periodLength || ""} onChange={num("periodLength")} />
            </div>
          </div>
          <button
            type="button"
            disabled={!date}
            onClick={() => { update((s) => void (s.cycle.starts.includes(date) || s.cycle.starts.push(date))); setDate(""); }}
            className="self-start rounded-full bg-primary px-gutter-md py-gutter-sm font-sans text-label-lg text-on-primary disabled:opacity-40"
          >
            Enregistrer ce début
          </button>
          {last && (
            <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-3">
              {[["Dernier début daté", last], ["Ovulation estimée", addDays(last, Math.max(7, cycleLen(c) - 14))], ["Prochaines règles", addDays(last, cycleLen(c))]].map(([k, v]) => (
                <div key={k} className="rounded-cell border border-outline-variant bg-surface-low p-gutter-sm">
                  <div className={lab}>{k}</div>
                  <Mono className="text-mono-md text-on-surface">{fmtFull(v)}</Mono>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="flex flex-col gap-gutter-md lg:col-span-5">
          <Pill tone="tertiary" className="self-start">Coïncidence lunaire</Pill>
          {A && arch ? (
            <>
              <h2 className="font-display text-headline-md text-on-surface">{A.title}</h2>
              <p className="font-sans text-body-sm text-on-surface-variant">
                Ton dernier début ({fmtFull(last!)}) tombe {gap(arch.gap)} la {arch.phase.label.toLowerCase()} du {fmtFull(arch.phase.date)}. {A.desc}
              </p>
            </>
          ) : (
            <p className="font-sans text-body-sm text-on-surface-variant">Enregistre un premier jour de règles pour voir sa phase de lune.</p>
          )}
          <div className="flex flex-col gap-gutter-xs">
            <span className={lab}>Débuts enregistrés en 2027</span>
            <div className="flex flex-wrap gap-gutter-xs">
              {starts.map((d) => {
                const n = nearestPhase(d);
                return (
                  <span key={d} className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-lowest px-gutter-sm py-gutter-xs">
                    <MoonIcon type={n.phase.type} size={14} className="text-tertiary" />
                    <Mono>{fmtFull(d)} · {n.phase.label} ({gap(n.gap)})</Mono>
                    <button type="button" aria-label={`Supprimer ${fmtFull(d)}`} onClick={() => toggleStart(d)} className="text-on-surface-variant hover:text-error">×</button>
                  </span>
                );
              })}
            </div>
          </div>
        </Card>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-display text-headline-md text-on-surface">{m.nom} 2027</h2>
            <p className="font-sans text-body-sm text-on-surface-variant">Clique sur un jour pour le dater ou y ajouter une note.</p>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <button type="button" aria-label="Mois précédent" disabled={mi === 0} onClick={() => setMi(mi - 1)} className="rounded-full border border-outline-variant p-gutter-xs disabled:opacity-40"><ChevronLeft size={18} /></button>
            <select aria-label="Mois" value={mi} onChange={(e) => setMi(Number(e.target.value))}>
              {months.map((x, i) => <option key={x.ym} value={i}>{x.nom}</option>)}
            </select>
            <button type="button" aria-label="Mois suivant" disabled={mi === months.length - 1} onClick={() => setMi(mi + 1)} className="rounded-full border border-outline-variant p-gutter-xs disabled:opacity-40"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="flex flex-wrap gap-gutter-sm">
          {(Object.keys(LABEL) as CyclePhase[]).map((k) => <span key={k} className={`rounded-full border px-gutter-sm py-gutter-xs font-sans text-label-sm text-on-surface ${STYLE[k]}`}>{LABEL[k]}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-gutter-xs">
          {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => <div key={d} className={`${lab} text-center`}>{d}</div>)}
          {Array.from({ length: offset }, (_, i) => <div key={`b${i}`} />)}
          {Array.from({ length: nbDays }, (_, i) => {
            const iso = `${m.ym}-${String(i + 1).padStart(2, "0")}`;
            const info = dayInfo(iso, c);
            const moon = MOON_BY_DATE.get(iso);
            return (
              <button key={iso} type="button" onClick={() => setSel(iso)} aria-label={iso}
                className={`flex min-h-16 flex-col justify-between rounded-cell border p-gutter-xs text-left hover:border-primary ${info ? STYLE[info.phase] : "border-outline-variant bg-surface-lowest"} ${sel === iso ? "ring-2 ring-primary" : ""}`}>
                <span className="flex items-center justify-between"><Mono className="text-on-surface">{i + 1}</Mono>{moon && <MoonIcon type={moon.type} size={16} className="text-tertiary" />}</span>
                <span className="flex items-center justify-between"><span className={lab}>{info ? `J${info.day}` : ""}</span>{info?.isStart && <span className="h-2 w-2 rounded-full bg-secondary" />}</span>
              </button>
            );
          })}
        </div>
        {sel && (
          <Card tone="low" className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Mono className="text-mono-md text-on-surface">{fmtFull(sel)}</Mono>
              {selInfo && <Pill tone="secondary">J{selInfo.day} · {LABEL[selInfo.phase]}</Pill>}
              {selMoon && <Pill tone="tertiary">{selMoon.label} · {selMoon.heure_locale}</Pill>}
              <button type="button" onClick={() => toggleStart(sel)} className="ml-auto rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-sans text-label-sm text-on-surface hover:bg-surface-container">
                {c.starts.includes(sel) ? "Retirer ce début de règles" : "Marquer comme début de règles"}
              </button>
            </div>
            <textarea aria-label="Note du jour" rows={2} placeholder="Note du jour…" value={c.dayNotes[sel] ?? ""} onChange={(e) => update((s) => void (s.cycle.dayNotes[sel] = e.target.value))} />
          </Card>
        )}
      </section>
    </div>
  );
}
