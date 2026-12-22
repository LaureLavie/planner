import { allPhases } from "./planner";
import type { CycleData } from "./store";
import type { MoonType } from "./types";

const DAY = 86400000;
const t = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const diffDays = (a: string, b: string) => Math.round((t(a) - t(b)) / DAY);
export const addDays = (iso: string, n: number) => new Date(t(iso) + n * DAY).toISOString().slice(0, 10);
const clamp = (v: number, min: number, max: number, def: number) => Math.min(max, Math.max(min, v || def));
export const cycleLen = (c: CycleData) => clamp(c.cycleLength, 20, 45, 28);
export const periodLen = (c: CycleData) => clamp(c.periodLength, 2, 10, 5);

export const ARCHETYPES: Record<MoonType, { badge: string; title: string; desc: string }> = {
  new: { badge: "Lune Blanche · Nouvelle Lune", title: "Cycle Lune Blanche", desc: "Traditionnellement associé au repos intérieur, à l'intuition et au renouveau." },
  full: { badge: "Lune Rouge · Pleine Lune", title: "Cycle Lune Rouge", desc: "Traditionnellement associé à une énergie créative, expressive et tournée vers la réalisation." },
  first_quarter: { badge: "Lune Rose · Premier Quartier", title: "Cycle Lune Rose", desc: "Une dynamique de transition et de mise en mouvement." },
  last_quarter: { badge: "Lune Pourpre · Dernier Quartier", title: "Cycle Lune Pourpre", desc: "Une période propice au tri, au lâcher-prise et au recentrage." },
};

/** Phase principale de la lune la plus proche d'une date (écart > 0 : la date est après la phase). */
export function nearestPhase(iso: string) {
  let best = allPhases[0];
  for (const p of allPhases) if (Math.abs(diffDays(iso, p.date)) < Math.abs(diffDays(iso, best.date))) best = p;
  return { phase: best, gap: diffDays(iso, best.date) };
}

export type CyclePhase = "regles" | "folliculaire" | "ovulation" | "luteale";

/** Jour du cycle et phase pour une date ; null avant le premier début enregistré. */
export function dayInfo(iso: string, c: CycleData) {
  const starts = [...c.starts].sort();
  const ref = starts.filter((s) => s <= iso).pop();
  if (!ref) return null;
  const len = cycleLen(c);
  const pLen = periodLen(c);
  const raw = diffDays(iso, ref);
  const day = starts.some((s) => s > iso) ? raw + 1 : (raw % len) + 1; // sans début suivant, on projette
  const ov = Math.max(pLen + 2, len - 14);
  const phase: CyclePhase = day <= pLen ? "regles" : day < ov - 1 ? "folliculaire" : day <= ov + 1 ? "ovulation" : "luteale";
  return { day, phase, isStart: starts.includes(iso) };
}
