import type { EventKind, KeyDate } from "./types";

export const KIND_LABEL: Record<EventKind, string> = {
  anniversaire: "Anniversaire",
  "rendez-vous": "Rendez-vous",
  rappel: "Rappel",
};

/** Événements d'un jour donné (les « chaque année » reviennent à la même date MM-JJ). */
export function eventsOn(events: KeyDate[], date: string): KeyDate[] {
  return events
    .filter((e) => e.date === date || (e.yearly && e.date.slice(5) === date.slice(5)))
    .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
}

export const eventLabel = (e: KeyDate) => `${e.time ? e.time + " · " : ""}${e.title}`;
