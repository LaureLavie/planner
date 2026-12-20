"use client";
import Link from "next/link";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { EventForm } from "./EventForm";
import { Card, Mono, Pill } from "./ui";
import { KIND_LABEL } from "@/lib/events";
import { usePlanner } from "@/lib/store";
import type { EventKind } from "@/lib/types";

const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const SLUGS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
const TONE: Record<EventKind, "tertiary" | "secondary" | "primary"> = { anniversaire: "tertiary", "rendez-vous": "primary", rappel: "secondary" };

export function KeyDatesView({ slugs = SLUGS }: { slugs?: string[] }) {
  const { state, update } = usePlanner();
  const [filter, setFilter] = useState<"all" | EventKind>("all");

  const list = state.events
    .filter((e) => filter === "all" || e.kind === filter)
    .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")));

  const byMonth = MONTHS.map((nom, i) => ({ nom, slug: slugs[i], items: list.filter((e) => Number(e.date.slice(5, 7)) === i + 1) })).filter((m) => m.items.length);

  return (
    <div className="grid items-start gap-gutter-lg lg:grid-cols-12">
      <Card className="flex flex-col gap-gutter-md lg:col-span-4" >
        <h2 className="font-display text-headline-md text-on-surface">Nouvelle date clé</h2>
        <EventForm />
      </Card>

      <div className="flex flex-col gap-gutter-md lg:col-span-8">
        <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="Filtrer par type">
          {([["all", "Tout"], ["anniversaire", "Anniversaires"], ["rendez-vous", "Rendez-vous"], ["rappel", "Rappels"]] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={filter === k}
              onClick={() => setFilter(k)}
              className={`rounded-full px-gutter-md py-gutter-xs font-sans text-label-sm transition-colors duration-150 ${
                filter === k ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {byMonth.length === 0 && (
          <Card tone="low">
            <p className="text-body-md text-on-surface-variant">Aucune date clé pour l&apos;instant. Ajoute un anniversaire ou un rendez-vous : il apparaîtra dans le mois et dans la semaine concernés.</p>
          </Card>
        )}

        {byMonth.map((m) => (
          <Card key={m.nom} className="flex flex-col !p-gutter-md">
            <Link href={`/mois/${m.slug}/`} className="mb-gutter-xs font-display text-headline-md text-primary hover:underline">
              {m.nom}
            </Link>
            {m.items.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant py-gutter-sm last:border-b-0">
                <div className="flex min-w-0 flex-1 items-center gap-gutter-sm">
                  <Mono className="shrink-0 text-secondary">{e.date.slice(8, 10)}/{e.date.slice(5, 7)}</Mono>
                  <span className="min-w-0 truncate text-body-md text-on-surface">{e.title}</span>
                </div>
                <div className="flex shrink-0 items-center gap-gutter-xs">
                  {e.time && <Mono className="text-on-surface-variant">{e.time}</Mono>}
                  <Pill tone={TONE[e.kind]}>{KIND_LABEL[e.kind]}</Pill>
                  {e.yearly && <Pill>chaque année</Pill>}
                  <button
                    type="button"
                    aria-label={`Supprimer ${e.title}`}
                    onClick={() => update((s) => void (s.events = s.events.filter((x) => x.id !== e.id)))}
                    className="text-on-surface-variant hover:text-error"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        ))}
      </div>
    </div>
  );
}
