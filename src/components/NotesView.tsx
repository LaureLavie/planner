"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Card, Mono } from "./ui";
import { uid, usePlanner } from "@/lib/store";
import type { Quote } from "@/lib/types";

type Tab = "index" | "free" | "collections";

const COLLECTIONS: { key: string; title: string }[] = [
  { key: "livres", title: "Lectures & Herbiers 2027" },
  { key: "rituels", title: "Rituels lunaires & projets" },
];

export function NotesView({ plan, freePages, quotes }: { plan: { template: string; label: string; pages: number }[]; freePages: number[]; quotes: Quote[] }) {
  const [tab, setTab] = useState<Tab>("index");
  const tabs: [Tab, string][] = [
    ["index", "Index & Citations"],
    ["free", "Notes libres"],
    ["collections", "Collections & projets"],
  ];

  return (
    <>
      <div role="tablist" aria-label="Sections Notes" className="inline-flex flex-wrap items-center gap-gutter-xs self-start rounded-md border border-outline-variant bg-surface-container p-gutter-xs">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-cell px-gutter-md py-gutter-xs font-sans text-label-lg ${tab === key ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "index" && (
        <>
          <div className="grid items-stretch gap-gutter-md md:grid-cols-3">
            {plan.map((item) => (
              <Card key={item.template} className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-headline-md text-on-surface">{item.label}</h3>
                  <span className="rounded-full bg-surface-container px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface-variant">{item.pages} p.</span>
                </div>
                <p className="text-body-sm text-on-surface-variant">Modèle : {item.template}</p>
              </Card>
            ))}
          </div>
          <Card className="flex flex-col gap-gutter-md">
            <h3 className="font-display text-headline-md text-on-surface">Banque de citations du planner ({quotes.length})</h3>
            <div className="grid gap-gutter-md md:grid-cols-2">
              {quotes.map((q) => (
                <blockquote key={q.id} className="flex flex-col gap-gutter-xs rounded-cell border border-outline-variant bg-surface-low p-gutter-md">
                  <p className="text-body-md italic text-on-surface">« {q.text} »</p>
                  <footer className="text-body-sm text-on-surface-variant">— {q.auteur}</footer>
                </blockquote>
              ))}
            </div>
          </Card>
        </>
      )}

      {tab === "free" && <FreePages pages={freePages} />}
      {tab === "collections" && (
        <div className="grid gap-gutter-lg lg:grid-cols-2">
          {COLLECTIONS.map((c) => (
            <Collection key={c.key} id={c.key} title={c.title} />
          ))}
        </div>
      )}
    </>
  );
}

function FreePages({ pages }: { pages: number[] }) {
  const { state, update } = usePlanner();
  return (
    <div className="grid gap-gutter-lg md:grid-cols-2">
      {pages.map((p) => (
        <Card key={p} className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <label htmlFor={`free-${p}`} className="font-sans text-title-md text-on-surface">
              Page libre {p}
            </label>
            <Mono className="text-on-surface-variant">p. {p}</Mono>
          </div>
          <textarea
            id={`free-${p}`}
            rows={6}
            placeholder="Écrivez vos notes, croquis d'idées ou listes…"
            value={state.freeNotes[p] ?? ""}
            onChange={(e) => update((s) => void (s.freeNotes[p] = e.target.value))}
          />
        </Card>
      ))}
    </div>
  );
}

function Collection({ id, title }: { id: string; title: string }) {
  const { state, update } = usePlanner();
  const [draft, setDraft] = useState("");
  const items = state.collections[id] ?? [];
  const addItem = () => {
    const text = draft.trim();
    if (!text) return;
    update((s) => void (s.collections[id] = [...(s.collections[id] ?? []), { id: uid(), text, done: false }]));
    setDraft("");
  };

  return (
    <Card className="flex flex-col gap-gutter-md">
      <h3 className="font-display text-headline-md text-on-surface">{title}</h3>
      <div className="flex flex-col">
        {items.map((it, idx) => (
          <div key={it.id} className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant py-gutter-xs last:border-b-0">
            <label className="flex flex-1 cursor-pointer items-center gap-gutter-sm">
              <input type="checkbox" checked={it.done} onChange={() => update((s) => void (s.collections[id][idx].done = !s.collections[id][idx].done))} />
              <span className={`text-body-md text-on-surface ${it.done ? "line-through opacity-60" : ""}`}>{it.text}</span>
            </label>
            <button type="button" aria-label="Supprimer" onClick={() => update((s) => void s.collections[id].splice(idx, 1))} className="text-on-surface-variant hover:text-error">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          addItem();
        }}
        className="flex items-center gap-gutter-sm"
      >
        <input type="text" placeholder="Nouvel élément…" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={addItem} />
        <button type="submit" className="rounded-cell bg-primary px-gutter-md py-gutter-xs font-sans text-label-lg text-on-primary hover:bg-primary-container">
          Ajouter
        </button>
      </form>
    </Card>
  );
}
