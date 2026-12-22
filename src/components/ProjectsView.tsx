"use client";
import { ArrowLeft, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Card, Mono } from "./ui";
import { uid, usePlanner, type Project } from "@/lib/store";

const btn = "inline-flex items-center justify-center gap-gutter-xs rounded-cell px-gutter-md py-gutter-sm font-sans text-label-lg";
const primary = `${btn} bg-primary text-on-primary hover:bg-primary-container`;
const ghost = `${btn} border border-outline-variant text-on-surface hover:bg-surface-container`;
const iconBtn = "rounded-full p-gutter-xs text-on-surface-variant hover:bg-surface-container hover:text-on-surface";
const lab = "font-sans text-label-sm text-on-surface-variant";
const fmt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const todayIso = () => new Date().toISOString().slice(0, 10);
const newStep = () => ({ id: uid(), text: "", detail: "", due: "", done: false });
const progress = (p: Project) => {
  const steps = p.steps.filter((s) => s.text.trim());
  return { done: steps.filter((s) => s.done).length, total: steps.length };
};

export function ProjectsView() {
  const { state, update } = usePlanner();
  const [openId, setOpenId] = useState<string | null>(null);
  const p = state.projectList.find((x) => x.id === openId);
  const edit = (fn: (p: Project) => void) => update((s) => fn(s.projectList.find((x) => x.id === openId)!));
  const create = () => {
    const id = uid();
    update((s) => void s.projectList.unshift({ id, title: "", deadline: "", objective: "", steps: [newStep()], resources: [""], review: "" }));
    setOpenId(id);
  };
  const remove = (id: string) => update((s) => void (s.projectList = s.projectList.filter((x) => x.id !== id)));

  if (p) {
    const { done, total } = progress(p);
    return (
      <div className="mt-gutter-lg flex flex-col gap-gutter-lg">
        <button type="button" onClick={() => setOpenId(null)} className={`${ghost} self-start`}><ArrowLeft size={16} /> Mes projets</button>

        <section className="grid gap-gutter-md md:grid-cols-3">
          <Card className="flex flex-col gap-gutter-xs !p-gutter-md md:col-span-2">
            <label htmlFor="p-title" className="font-sans text-label-lg text-primary">Titre du projet</label>
            <input id="p-title" type="text" placeholder="Mon projet…" value={p.title} onChange={(e) => edit((d) => void (d.title = e.target.value))} />
          </Card>
          <Card className="flex flex-col gap-gutter-xs !p-gutter-md">
            <label htmlFor="p-deadline" className="font-sans text-label-lg text-primary">Échéance</label>
            <input id="p-deadline" type="date" value={p.deadline} onChange={(e) => edit((d) => void (d.deadline = e.target.value))} />
          </Card>
        </section>

        <Card className="flex flex-col gap-gutter-xs !p-gutter-md">
          <label htmlFor="p-objective" className="font-sans text-title-md text-primary">Objectifs</label>
          <textarea id="p-objective" rows={3} placeholder="Ce que je veux accomplir…" value={p.objective} onChange={(e) => edit((d) => void (d.objective = e.target.value))} />
        </Card>

        <Card className="flex flex-col gap-gutter-md !p-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
            <h2 className="font-sans text-title-md text-primary">Étapes</h2>
            <Mono className="text-on-surface-variant">{done}/{total}</Mono>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-container" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label="Étapes terminées">
            <div className="h-full rounded-full bg-primary transition-[width] duration-150" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </div>
          {p.steps.map((st, i) => (
            <div key={st.id} className="flex flex-col gap-gutter-xs rounded-cell border border-outline-variant bg-surface-low p-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <input type="checkbox" aria-label={`Étape ${i + 1} terminée`} checked={st.done} onChange={() => edit((d) => void (d.steps[i].done = !d.steps[i].done))} />
                <input type="text" aria-label={`Étape ${i + 1}`} placeholder={`Étape ${i + 1}…`} value={st.text} className={`min-w-40 flex-1 ${st.done ? "line-through opacity-60" : ""}`} onChange={(e) => edit((d) => void (d.steps[i].text = e.target.value))} />
                <label className={`flex items-center gap-gutter-xs ${lab}`}>
                  Date butoir
                  <input type="date" value={st.due} onChange={(e) => edit((d) => void (d.steps[i].due = e.target.value))} className={st.due && st.due < todayIso() && !st.done ? "text-error" : ""} />
                </label>
                <button type="button" aria-label={`Retirer l'étape ${i + 1}`} onClick={() => edit((d) => void d.steps.splice(i, 1))} className={`${iconBtn} hover:text-error`}><X size={16} /></button>
              </div>
              <textarea aria-label={`Détails de l'étape ${i + 1}`} rows={2} placeholder="Détails : quoi faire, avec qui, de quoi j'ai besoin…" value={st.detail} onChange={(e) => edit((d) => void (d.steps[i].detail = e.target.value))} />
            </div>
          ))}
          <button type="button" onClick={() => edit((d) => void d.steps.push(newStep()))} className={`${ghost} self-start`}><Plus size={16} /> Ajouter une étape</button>
          <p className={lab}>L'échéance du projet et les dates butoirs des étapes apparaissent dans ton agenda (mois et semaines).</p>
        </Card>

        <section className="grid items-start gap-gutter-md md:grid-cols-2">
          <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
            <h2 className="border-b border-outline-variant pb-gutter-xs font-sans text-title-md text-primary">Ressources &amp; idées</h2>
            {p.resources.map((r, i) => (
              <div key={i} className="flex items-center gap-gutter-xs">
                <input type="text" aria-label={`Ressource ${i + 1}`} placeholder="Lien, livre, idée…" value={r} onChange={(e) => edit((d) => void (d.resources[i] = e.target.value))} />
                <button type="button" aria-label={`Retirer la ressource ${i + 1}`} onClick={() => edit((d) => void d.resources.splice(i, 1))} className={`${iconBtn} hover:text-error`}><X size={16} /></button>
              </div>
            ))}
            <button type="button" onClick={() => edit((d) => void d.resources.push(""))} className={`${ghost} self-start`}><Plus size={16} /> Ajouter une ressource</button>
          </Card>
          <Card tone="low" className="flex flex-col gap-gutter-sm !p-gutter-md">
            <label htmlFor="p-review" className="border-b border-outline-variant pb-gutter-xs font-sans text-title-md text-primary">Suivi &amp; bilan</label>
            <textarea id="p-review" rows={7} placeholder="Où j'en suis, ce que j'ai appris…" value={p.review} onChange={(e) => edit((d) => void (d.review = e.target.value))} />
          </Card>
        </section>

        <div className="flex flex-wrap gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          <button type="button" onClick={() => setOpenId(null)} className={primary}>Terminé</button>
          <button type="button" onClick={() => window.confirm("Supprimer ce projet ?") && (remove(p.id), setOpenId(null))} className={ghost}><Trash2 size={16} /> Supprimer le projet</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-gutter-lg flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <h2 className="font-display text-headline-md text-on-surface">Mes projets</h2>
        <button type="button" onClick={create} className={primary}><Plus size={16} /> Nouveau projet</button>
      </div>
      <div className="grid gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
        {state.projectList.map((pr) => {
          const { done, total } = progress(pr);
          const next = pr.steps.filter((s) => s.text.trim() && s.due && !s.done).sort((a, b) => a.due.localeCompare(b.due))[0];
          return (
            <Card key={pr.id} className="flex flex-col gap-gutter-sm">
              <button type="button" onClick={() => setOpenId(pr.id)} className="flex flex-col gap-gutter-xs text-left">
                <h3 className="font-display text-headline-md text-on-surface">{pr.title || "Sans titre"}</h3>
                {pr.deadline && <span className={lab}>Échéance : {fmt(pr.deadline)}</span>}
                {pr.objective && <p className="line-clamp-3 whitespace-pre-line text-body-sm text-on-surface-variant">{pr.objective}</p>}
              </button>
              {total > 0 && (
                <div className="flex items-center gap-gutter-sm">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container"><div className="h-full rounded-full bg-primary" style={{ width: `${(done / total) * 100}%` }} /></div>
                  <Mono className="text-on-surface-variant">{done}/{total}</Mono>
                </div>
              )}
              {next && <p className={lab}>Prochaine étape : {next.text} · {fmt(next.due)}</p>}
              <div className="mt-auto flex justify-end gap-gutter-xs">
                <button type="button" aria-label="Modifier ce projet" onClick={() => setOpenId(pr.id)} className={iconBtn}><Pencil size={16} /></button>
                <button type="button" aria-label="Supprimer ce projet" onClick={() => window.confirm("Supprimer ce projet ?") && remove(pr.id)} className={`${iconBtn} hover:text-error`}><Trash2 size={16} /></button>
              </div>
            </Card>
          );
        })}
      </div>
      {!state.projectList.length && <p className="text-body-md text-on-surface-variant">Aucun projet pour l'instant.</p>}
    </div>
  );
}
