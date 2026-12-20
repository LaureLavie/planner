"use client";
import { useState } from "react";
import { Card, Mono } from "./ui";
import { emptyProject, usePlanner, type ProjectData } from "@/lib/store";

const PAGES = [95, 96, 97, 98]; // 4 pages « Projets » dans le carnet

export function ProjectsView() {
  const { state, update } = usePlanner();
  const [page, setPage] = useState(PAGES[0]);
  const key = String(page);
  const p: ProjectData = { ...emptyProject(), ...state.projects[key] };

  const set = (fn: (d: ProjectData) => void) =>
    update((s) => {
      const cur = { ...emptyProject(), ...s.projects[key] };
      fn(cur);
      s.projects[key] = cur;
    });

  const done = p.steps.filter((s) => s.done).length;

  return (
    <>
      <div role="tablist" aria-label="Pages projets" className="inline-flex flex-wrap items-center gap-gutter-xs self-start rounded-md border border-outline-variant bg-surface-container p-gutter-xs" data-no-print>
        {PAGES.map((n) => {
          const title = state.projects[String(n)]?.title;
          return (
            <button
              key={n}
              type="button"
              role="tab"
              aria-selected={page === n}
              onClick={() => setPage(n)}
              className={`max-w-48 truncate rounded-cell px-gutter-md py-gutter-xs font-sans text-label-lg ${page === n ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"}`}
            >
              {title ? title : `Projet · p. ${n}`}
            </button>
          );
        })}
      </div>

      <section className="grid gap-gutter-md md:grid-cols-3">
        <Card className="flex flex-col gap-gutter-xs !p-gutter-md md:col-span-2">
          <label htmlFor="p-title" className="font-sans text-label-lg text-primary">
            Titre du projet / de la collection
          </label>
          <input id="p-title" type="text" value={p.title} placeholder="Mon projet…" onChange={(e) => set((d) => void (d.title = e.target.value))} />
        </Card>
        <Card className="flex flex-col gap-gutter-xs !p-gutter-md">
          <label htmlFor="p-deadline" className="font-sans text-label-lg text-primary">
            Échéance
          </label>
          <input id="p-deadline" type="date" value={p.deadline} onChange={(e) => set((d) => void (d.deadline = e.target.value))} />
        </Card>
      </section>

      <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
        <label htmlFor="p-objective" className="font-sans text-title-md text-primary">
          Objectif
        </label>
        <textarea id="p-objective" rows={2} value={p.objective} placeholder="Ce que je veux accomplir…" onChange={(e) => set((d) => void (d.objective = e.target.value))} />
      </Card>

      <section className="grid items-start gap-gutter-md md:grid-cols-2">
        <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
            <h2 className="font-sans text-title-md text-primary">Étapes (10)</h2>
            <Mono className="text-on-surface-variant">
              {done}/10
            </Mono>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-container" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={10} aria-label="Étapes terminées">
            <div className="h-full rounded-full bg-primary transition-[width] duration-150" style={{ width: `${done * 10}%` }} />
          </div>
          {p.steps.map((st, i) => (
            <div key={i} className="flex items-center gap-gutter-sm">
              <input type="checkbox" aria-label={`Étape ${i + 1} terminée`} checked={st.done} onChange={() => set((d) => void (d.steps[i].done = !d.steps[i].done))} />
              <input
                type="text"
                aria-label={`Étape ${i + 1}`}
                placeholder={`Étape ${i + 1}…`}
                value={st.text}
                className={st.done ? "line-through opacity-60" : ""}
                onChange={(e) => set((d) => void (d.steps[i].text = e.target.value))}
              />
            </div>
          ))}
        </Card>

        <div className="flex flex-col gap-gutter-md">
          <Card className="flex flex-col gap-gutter-sm !p-gutter-md">
            <h2 className="border-b border-outline-variant pb-gutter-xs font-sans text-title-md text-primary">Ressources & idées</h2>
            {p.resources.map((r, i) => (
              <input key={i} type="text" aria-label={`Ressource ${i + 1}`} placeholder="Lien, livre, idée…" value={r} onChange={(e) => set((d) => void (d.resources[i] = e.target.value))} />
            ))}
          </Card>
          <Card tone="low" className="flex flex-col gap-gutter-sm !p-gutter-md">
            <label htmlFor="p-review" className="border-b border-outline-variant pb-gutter-xs font-sans text-title-md text-primary">
              Suivi & bilan
            </label>
            <textarea id="p-review" rows={5} placeholder="Où j'en suis, ce que j'ai appris…" value={p.review} onChange={(e) => set((d) => void (d.review = e.target.value))} />
          </Card>
        </div>
      </section>
    </>
  );
}
