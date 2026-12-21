import raw from "@/data/planner-2027.json";
import type { Month, Planner, Quote, Week } from "./types";

export const planner = raw as unknown as Planner;

export const months: Month[] = planner.months;
export const weeks: Week[] = planner.weeks;

const quotesById = new Map<string, Quote>(planner.quotes_bank.map((q) => [q.id, q]));
export const getQuote = (id?: string) => (id ? quotesById.get(id) : undefined);

export const getMonthBySlug = (slug: string) => months.find((m) => m.slug === slug);
export const getMonthByYm = (ym: string) => months.find((m) => m.ym === ym);

/* ── Semaines : l'id d'occurrence contient "@" (ex. 2027-W13@2027-03). On le remplace par "_" dans l'URL. */
export const weekToSlug = (occurrenceId: string) => occurrenceId.replace("@", "_");
export const slugToWeekId = (slug: string) => slug.replace("_", "@");
export const getWeekBySlug = (slug: string) => {
  const id = slugToWeekId(slug);
  return weeks.find((w) => w.occurrence_id === id);
};
export const weekIndex = (w: Week) => weeks.findIndex((x) => x.occurrence_id === w.occurrence_id);

/* ── Chemins d'images : à placer dans /public/images (voir README) */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${BASE}${path}`;

export const IMAGES = {
  cover: "/images/page-garde.jpg",
  back: "/images/page-dos.jpg",
  seasons: {
    Hiver: "/images/hiver.jpg",
    Printemps: "/images/printemps.jpg",
    Été: "/images/ete.jpg",
    Automne: "/images/automne.jpg",
  } as Record<string, string>,
  month: (index: number) => `/images/mois-${String(index).padStart(2, "0")}.jpg`,
};

/* ── Formats français */
export const fmtShort = (isoDate: string) => isoDate.split("-").reverse().slice(0, 2).join("/"); // 2027-05-06 → 06/05
export const fmtFull = (isoDate: string) => isoDate.split("-").reverse().join("/");
export const fmtDateTimeParis = (iso: string) => {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "long",
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

/** Toutes les phases de lune de l'année, triées. */
export const allPhases = months
  .flatMap((m) => m.month_page.phases_lune.map((p) => ({ ...p, ym: m.ym, mois: m.nom })))
  .sort((a, b) => (a.date + a.heure_locale).localeCompare(b.date + b.heure_locale));

/** Dernière semaine/mois « courant » : si on est en 2027 on pointe aujourd'hui, sinon janvier. */
export function currentWeekSlug(today = new Date()): string {
  const iso = today.toISOString().slice(0, 10);
  const found = weeks.find((w) => w.debut <= iso && iso <= w.fin && w.role_occurrence !== "duplicata");
  return weekToSlug((found ?? weeks[1]).occurrence_id);
}

/** Google Sheet du budget (le partage doit rester « Restreint » côté Google : seul ton compte y accède). */
export const BUDGET_SHEET_URL = "https://docs.google.com/spreadsheets/d/1sduGAntxc-dPzu0c1bo4Xh5WmG2624bE6NIZ54BxcQg/edit?usp=sharing";

/** Couleur d'accent du mois (première teinte de la palette). */
export const monthAccent = (m: Month) => m.cover_page.palette?.[0]?.hex ?? "#904b2e";
