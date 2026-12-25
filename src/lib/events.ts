import type { Project } from "./store";
import type { EventKind, KeyDate } from "./types";

export const KIND_LABEL: Record<EventKind, string> = {
  anniversaire: "Anniversaire",
  "rendez-vous": "Rendez-vous",
  rappel: "Rappel",
};

/** Évènements d'un jour donné (les « chaque année » reviennent à la même date MM-JJ). */
export function eventsOn(events: KeyDate[], date: string): KeyDate[] {
  return events
    .filter((e) => e.date === date || (e.yearly && e.date.slice(5) === date.slice(5)))
    .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
}

export const eventLabel = (e: KeyDate) => `${e.time ? e.time + " · " : ""}${e.title}`;

/** Dates clés + dates des projets (échéance et dates butoirs des étapes), pour l'agenda. */
export function agendaEvents(events: KeyDate[], projects: Project[]): KeyDate[] {
  const out = [...events];
  for (const p of projects) {
    const name = p.title.trim() || "Projet";
    if (p.deadline) out.push({ id: `pj-${p.id}`, date: p.deadline, title: `Échéance · ${name}`, kind: "rappel", yearly: false });
    for (const st of p.steps) {
      if (st.due && st.text.trim()) out.push({ id: `ps-${st.id}`, date: st.due, title: `${st.done ? "✓ " : ""}${name} · ${st.text.trim()}`, kind: "rappel", yearly: false });
    }
  }
  return out;
}
