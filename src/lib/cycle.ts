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

export const ARCHETYPES: Record<MoonType, { emoji: string; name: string; rules: string; badge: string; title: string; desc: string; legend: string; tone: string }> = {
  new: {
    emoji: "🌑", name: "Lune Blanche", rules: "Règles ≈ nouvelle lune", badge: "Lune Blanche · Nouvelle Lune", title: "Cycle Lune Blanche",
    desc: "Traditionnellement associé au repos intérieur, à l'intuition et au renouveau.",
    legend: "Les règles arrivent autour de la nouvelle lune et l'ovulation autour de la pleine lune. Symboliquement associé à la fertilité classique et au rythme « solaire/lunaire » archétypal.",
    tone: "bg-secondary-container text-on-secondary-container",
  },
  full: {
    emoji: "🌕", name: "Lune Rouge", rules: "Règles ≈ pleine lune", badge: "Lune Rouge · Pleine Lune", title: "Cycle Lune Rouge",
    desc: "Traditionnellement associé à une énergie créative, expressive et tournée vers la réalisation.",
    legend: "Les règles arrivent autour de la pleine lune et l'ovulation autour de la nouvelle lune. Dans les récits contemporains, associé à une énergie créative, introspective ou de transmission, hors du schéma de fertilité traditionnel.",
    tone: "bg-error-container text-on-error-container",
  },
  first_quarter: {
    emoji: "🌓", name: "Lune Rose", rules: "Règles ≈ premier quartier", badge: "Lune Rose · Premier Quartier", title: "Cycle Lune Rose",
    desc: "Une dynamique de transition et de mise en mouvement.",
    legend: "Cycle « de transition » : les règles tombent au premier quartier croissant. Une dynamique de transition et de mise en mouvement.",
    tone: "bg-tertiary-container text-on-tertiary-container",
  },
  last_quarter: {
    emoji: "🌗", name: "Lune Pourpre", rules: "Règles ≈ dernier quartier", badge: "Lune Pourpre · Dernier Quartier", title: "Cycle Lune Pourpre",
    desc: "Une période propice au tri, au lâcher-prise et au recentrage.",
    legend: "Cycle « de transition » : les règles tombent au dernier quartier décroissant. Une période propice au tri, au lâcher-prise et au recentrage.",
    tone: "bg-surface-container text-on-surface",
  },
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

const SYN = 29.530588853;
const NEWS = allPhases.filter((p) => p.type === "new").map((p) => t(p.date) / DAY);
/** Âge de la lune (jours depuis la nouvelle lune), interpolé entre les nouvelles lunes exactes de 2027. */
function moonAge(iso: string) {
  const d = t(iso) / DAY;
  const i = NEWS.findIndex((n) => n > d);
  const prev = i === 0 ? NEWS[0] - SYN : i < 0 ? NEWS[NEWS.length - 1] : NEWS[i - 1];
  const next = i < 0 ? prev + SYN : NEWS[i];
  return ((d - prev) / (next - prev)) * SYN;
}
const FACES = [["🌑", "Nouvelle lune"], ["🌒", "Premier croissant"], ["🌓", "Premier quartier"], ["🌔", "Gibbeuse croissante"], ["🌕", "Pleine lune"], ["🌖", "Gibbeuse décroissante"], ["🌗", "Dernier quartier"], ["🌘", "Dernier croissant"]] as const;
/** Aspect de la lune un jour donné (8 faces). */
export function moonOn(iso: string) {
  const [emoji, name] = FACES[Math.round(moonAge(iso) / (SYN / 8)) % 8];
  return { emoji, name };
}

export const longFr = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
export const shortFr = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

/** Cycles enregistrés (durée réelle) puis projetés jusqu'à fin 2027, avec ovulation, fenêtre fertile et archétype. */
export function projection(c: CycleData) {
  const starts = [...c.starts].sort();
  if (!starts.length) return [];
  const len = cycleLen(c);
  const rows = starts.map((s, i) => ({ start: s, len: starts[i + 1] ? diffDays(starts[i + 1], s) : len, logged: true }));
  for (let s = addDays(starts[starts.length - 1], len); s <= "2027-12-31"; s = addDays(s, len)) rows.push({ start: s, len, logged: false });
  return rows.map((r) => {
    const ov = addDays(r.start, Math.max(7, r.len - 14));
    return { ...r, ov, f1: addDays(ov, -5), f2: addDays(ov, 1), arch: nearestPhase(r.start).phase.type };
  });
}
