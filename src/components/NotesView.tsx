"use client";
import { ArrowLeft, ArrowRight, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { SafeImg } from "./SafeImg";
import { Card } from "./ui";
import { uid, usePlanner, type MoodCollection } from "@/lib/store";
import type { Quote } from "@/lib/types";

const btn = "inline-flex items-center justify-center gap-gutter-xs rounded-cell px-gutter-md py-gutter-sm font-sans text-label-lg";
const primary = `${btn} bg-primary text-on-primary hover:bg-primary-container`;
const ghost = `${btn} border border-outline-variant text-on-surface hover:bg-surface-container`;
const iconBtn = "rounded-full p-gutter-xs text-on-surface-variant hover:bg-surface-container hover:text-on-surface";
const lab = "font-sans text-label-sm text-on-surface-variant";
const pl = (n: number, w: string) => `${n} ${w}${n > 1 ? "s" : ""}`;
const today = () => new Date().toISOString().slice(0, 10);
const IconBtns = ({ onEdit, onDelete, what }: { onEdit: () => void; onDelete: () => void; what: string }) => (
  <div className="flex gap-gutter-xs">
    <button type="button" aria-label={`Modifier ${what}`} onClick={onEdit} className={iconBtn}><Pencil size={16} /></button>
    <button type="button" aria-label={`Supprimer ${what}`} onClick={() => window.confirm(`Supprimer ${what} ?`) && onDelete()} className={`${iconBtn} hover:text-error`}><Trash2 size={16} /></button>
  </div>
);
const Head = ({ title, action }: { title: string; action: ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-gutter-md">
    <h2 className="font-display text-headline-md text-on-surface">{title}</h2>
    {action}
  </div>
);

type View = "citations" | "notes" | "collections";

export function NotesView({ quotes }: { quotes: Quote[] }) {
  const { state } = usePlanner();
  const [view, setView] = useState<View | null>(null);
  const nQuotes = quotes.filter((q) => state.quoteEdits[q.id] !== null).length + state.myQuotes.length;
  const cards = [
    { key: "citations" as const, title: "Citations", text: "Les phrases qui t'inspirent : ajoute-les, corrige-les, retire celles qui ne te parlent plus.", count: pl(nQuotes, "citation"), cta: "Ouvrir mes citations", img: "/images/notes-citations.jpg" },
    { key: "notes" as const, title: "Notes", text: "Écris librement : un titre, un texte, tes idées du moment.", count: pl(state.notes.length, "note"), cta: "Ouvrir mes notes", img: "/images/notes-notes.jpg" },
    { key: "collections" as const, title: "Collections", text: "Des vues d'ensemble façon moodboard, avec chaque élément détaillé : tes intentions, tes envies, tes idées.", count: pl(state.moodboards.length, "collection"), cta: "Ouvrir mes collections", img: "/images/notes-collections.jpg" },
  ];

  if (view)
    return (
      <div className="mt-gutter-lg flex flex-col gap-gutter-lg">
        <button type="button" onClick={() => setView(null)} className={`${ghost} self-start`}><ArrowLeft size={16} /> Notes &amp; Collections</button>
        {view === "citations" && <Quotes bank={quotes} />}
        {view === "notes" && <Notes />}
        {view === "collections" && <Collections />}
      </div>
    );

  return (
    <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
      {cards.map(({ key, title, text, count, cta, img }) => (
        <article key={key} className="flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest">
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setView(key)} className="group relative block aspect-[3/4] overflow-hidden bg-gradient-to-br from-sage-soft via-gold-soft to-secondary-container">
            <SafeImg src={img} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/85 via-primary/40 to-transparent px-gutter-md pb-gutter-md pt-gutter-xl text-left font-display text-headline-md text-on-primary">{title}</span>
          </button>
          <div className="flex flex-1 flex-col gap-gutter-md p-gutter-md">
            <p className="text-body-sm text-on-surface-variant text-pretty">{text}</p>
            <span className={lab}>{count}</span>
            <button type="button" onClick={() => setView(key)} className={`${primary} mt-auto`}>{cta} <ArrowRight size={16} aria-hidden="true" /></button>
          </div>
        </article>
      ))}
    </div>
  );
}

function Quotes({ bank }: { bank: Quote[] }) {
  const { state, update } = usePlanner();
  const [editing, setEditing] = useState<string | null>(null); // id de la citation, ou "new"
  const [text, setText] = useState("");
  const [auteur, setAuteur] = useState("");
  const list = [...bank.filter((q) => state.quoteEdits[q.id] !== null).map((q) => state.quoteEdits[q.id] ?? q), ...state.myQuotes];
  const open = (q?: Quote) => { setEditing(q?.id ?? "new"); setText(q?.text ?? ""); setAuteur(q?.auteur ?? ""); };
  const save = () => {
    const t = text.trim();
    if (!t) return;
    update((s) => {
      const mine = s.myQuotes.find((q) => q.id === editing);
      if (editing === "new") s.myQuotes.push({ id: uid(), text: t, auteur: auteur.trim(), source: "", statut: "perso" });
      else if (mine) Object.assign(mine, { text: t, auteur: auteur.trim() });
      else { const base = bank.find((q) => q.id === editing)!; s.quoteEdits[base.id] = { ...base, text: t, auteur: auteur.trim() }; }
    });
    setEditing(null);
  };
  const remove = (q: Quote) => update((s) => { if (s.myQuotes.some((m) => m.id === q.id)) s.myQuotes = s.myQuotes.filter((m) => m.id !== q.id); else s.quoteEdits[q.id] = null; });
  const form = (
    <Card className="flex flex-col gap-gutter-sm">
      <textarea aria-label="Citation" rows={3} autoFocus placeholder="La citation…" value={text} onChange={(e) => setText(e.target.value)} />
      <input aria-label="Auteur" type="text" placeholder="Auteur" value={auteur} onChange={(e) => setAuteur(e.target.value)} />
      <div className="flex gap-gutter-sm"><button type="button" onClick={save} disabled={!text.trim()} className={`${primary} disabled:opacity-40`}>Enregistrer</button><button type="button" onClick={() => setEditing(null)} className={ghost}>Annuler</button></div>
    </Card>
  );
  return (
    <>
      <Head title="Mes citations" action={<button type="button" onClick={() => open()} className={primary}><Plus size={16} /> Ajouter une citation</button>} />
      {editing === "new" && form}
      <div className="grid gap-gutter-md md:grid-cols-2">
        {list.map((q) => editing === q.id ? <div key={q.id}>{form}</div> : (
          <blockquote key={q.id} className="flex flex-col justify-between gap-gutter-sm rounded-cell border border-outline-variant bg-surface-low p-gutter-md">
            <p className="text-body-md italic text-on-surface">« {q.text} »</p>
            <footer className="flex items-center justify-between gap-gutter-sm text-body-sm text-on-surface-variant"><span>{q.auteur && `— ${q.auteur}`}</span><IconBtns what="cette citation" onEdit={() => open(q)} onDelete={() => remove(q)} /></footer>
          </blockquote>
        ))}
      </div>
      {!list.length && <p className="text-body-md text-on-surface-variant">Aucune citation pour l'instant.</p>}
    </>
  );
}

function Notes() {
  const { state, update } = usePlanner();
  const [openId, setOpenId] = useState<string | null>(null);
  const note = state.notes.find((n) => n.id === openId);
  const create = () => { const id = uid(); update((s) => void s.notes.unshift({ id, title: "", body: "", updated: today() })); setOpenId(id); };
  const remove = (id: string) => update((s) => void (s.notes = s.notes.filter((n) => n.id !== id)));
  const set = (k: "title" | "body", v: string) => update((s) => { const n = s.notes.find((x) => x.id === openId)!; n[k] = v; n.updated = today(); });

  if (note)
    return (
      <Card className="flex flex-col gap-gutter-md">
        <input aria-label="Titre de la note" type="text" placeholder="Titre" value={note.title} onChange={(e) => set("title", e.target.value)} />
        <textarea aria-label="Texte de la note" rows={16} autoFocus placeholder="Écris ici…" value={note.body} onChange={(e) => set("body", e.target.value)} />
        <div className="flex flex-wrap gap-gutter-sm">
          <button type="button" onClick={() => setOpenId(null)} className={primary}>Terminé</button>
          <button type="button" onClick={() => window.confirm("Supprimer cette note ?") && (remove(note.id), setOpenId(null))} className={ghost}><Trash2 size={16} /> Supprimer</button>
        </div>
      </Card>
    );
  return (
    <>
      <Head title="Mes notes" action={<button type="button" onClick={create} className={primary}><Plus size={16} /> Nouvelle note</button>} />
      <div className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-3">
        {state.notes.map((n) => (
          <Card key={n.id} className="flex flex-col gap-gutter-sm">
            <button type="button" onClick={() => setOpenId(n.id)} className="flex flex-col gap-gutter-xs text-left">
              <h3 className="font-display text-title-md text-on-surface">{n.title || "Sans titre"}</h3>
              <p className="line-clamp-4 whitespace-pre-line text-body-sm text-on-surface-variant">{n.body}</p>
            </button>
            <div className="mt-auto flex items-center justify-between"><span className={lab}>{n.updated && new Date(`${n.updated}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</span><IconBtns what="cette note" onEdit={() => setOpenId(n.id)} onDelete={() => remove(n.id)} /></div>
          </Card>
        ))}
      </div>
      {!state.notes.length && <p className="text-body-md text-on-surface-variant">Aucune note pour l'instant.</p>}
    </>
  );
}

function Collections() {
  const { state, update } = usePlanner();
  const [openId, setOpenId] = useState<string | null>(null);
  const col = state.moodboards.find((c) => c.id === openId);
  const edit = (fn: (c: MoodCollection) => void) => update((s) => fn(s.moodboards.find((c) => c.id === openId)!));
  const create = () => { const id = uid(); update((s) => void s.moodboards.unshift({ id, title: "", intro: "", items: [{ id: uid(), title: "", detail: "" }] })); setOpenId(id); };
  const remove = (id: string) => update((s) => void (s.moodboards = s.moodboards.filter((c) => c.id !== id)));

  // Ajoute une collection depuis un fichier .json gardé sur l'appareil (rien ne passe par le dépôt).
  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      const c = JSON.parse(await file.text());
      if (typeof c.title !== "string" || !Array.isArray(c.items)) throw new Error("format");
      const items = c.items.map((it: { title?: unknown; detail?: unknown }) => ({ id: uid(), title: String(it.title ?? ""), detail: String(it.detail ?? "") }));
      update((s) => void s.moodboards.unshift({ id: uid(), title: c.title, intro: String(c.intro ?? ""), items }));
    } catch {
      window.alert("Ce fichier n'est pas une collection lisible.");
    }
  };

  if (col)
    return (
      <Card className="flex flex-col gap-gutter-md">
        <input aria-label="Titre de la collection" type="text" placeholder="Titre, ex. Les 12 intentions de 2027" value={col.title} onChange={(e) => edit((c) => void (c.title = e.target.value))} />
        <textarea aria-label="Présentation" rows={2} placeholder="Une phrase pour présenter la collection (facultatif)" value={col.intro} onChange={(e) => edit((c) => void (c.intro = e.target.value))} />
        <div className="flex flex-col gap-gutter-md">
          {col.items.map((it, i) => (
            <div key={it.id} className="flex flex-col gap-gutter-xs rounded-cell border border-outline-variant bg-surface-low p-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-on-surface-variant tabular">{i + 1}</span>
                <input aria-label={`Élément ${i + 1}`} type="text" placeholder="Élément" value={it.title} onChange={(e) => edit((c) => void (c.items[i].title = e.target.value))} />
                <button type="button" aria-label="Retirer cet élément" onClick={() => edit((c) => void c.items.splice(i, 1))} className={`${iconBtn} hover:text-error`}><X size={16} /></button>
              </div>
              <textarea aria-label={`Détail de l'élément ${i + 1}`} rows={3} placeholder="Détaille : pourquoi, comment, ce que tu veux en faire…" value={it.detail} onChange={(e) => edit((c) => void (c.items[i].detail = e.target.value))} />
            </div>
          ))}
        </div>
        <button type="button" onClick={() => edit((c) => void c.items.push({ id: uid(), title: "", detail: "" }))} className={`${ghost} self-start`}><Plus size={16} /> Ajouter un élément</button>
        <div className="flex flex-wrap gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          <button type="button" onClick={() => setOpenId(null)} className={primary}>Terminé</button>
          <button type="button" onClick={() => window.confirm("Supprimer cette collection ?") && (remove(col.id), setOpenId(null))} className={ghost}><Trash2 size={16} /> Supprimer la collection</button>
        </div>
      </Card>
    );
  return (
    <>
      <Head title="Mes collections" action={<button type="button" onClick={create} className={primary}><Plus size={16} /> Nouvelle collection</button>} />
      <label className={`${ghost} cursor-pointer self-start`}>
        Importer une collection
        <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => { importFile(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <div className="columns-1 gap-gutter-lg lg:columns-2">
        {state.moodboards.map((c) => (
          <Card key={c.id} className="mb-gutter-lg flex break-inside-avoid flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div>
                <h3 className="font-display text-headline-md text-on-surface">{c.title || "Sans titre"}</h3>
                {c.intro && <p className="text-body-sm text-on-surface-variant">{c.intro}</p>}
              </div>
              <IconBtns what="cette collection" onEdit={() => setOpenId(c.id)} onDelete={() => remove(c.id)} />
            </div>
            <ol className="flex flex-col gap-gutter-sm">
              {c.items.map((it, i) => (
                <li key={it.id} className="flex gap-gutter-sm">
                  <span className="mt-gutter-xs flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tertiary-container font-mono text-mono-sm text-on-tertiary-container">{i + 1}</span>
                  <div>
                    <p className="font-sans text-title-md text-on-surface">{it.title || "Sans titre"}</p>
                    {it.detail && <p className="whitespace-pre-line text-body-sm text-on-surface-variant">{it.detail}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </div>
      {!state.moodboards.length && <p className="text-body-md text-on-surface-variant">Aucune collection pour l'instant.</p>}
    </>
  );
}
