"use client";
import { useCallback, useSyncExternalStore } from "react";
import type { KeyDate, Quote } from "./types";
import { markChanged, startSync } from "./sync";

export interface Task {
  text: string;
  done: boolean;
}
export interface CollectionItem {
  id: string;
  text: string;
  done: boolean;
}
export interface WeekData {
  priorities: string[];
  goals: string;
  notes: string;
  review?: string; // bilan de la semaine
}

/** Objectifs (cochables) et notes du mois : listes libres, remplacent les deux zones de texte. */
export interface MonthLists {
  goals: Task[];
  notes: string[];
}
export interface ProjectData {
  title: string;
  deadline: string;
  objective: string;
  steps: { text: string; done: boolean }[]; // 10 étapes
  resources: string[]; // 5 lignes
  review: string; // suivi & bilan
}

export const emptyProject = (): ProjectData => ({
  title: "",
  deadline: "",
  objective: "",
  steps: Array.from({ length: 10 }, () => ({ text: "", done: false })),
  resources: ["", "", "", "", ""],
  review: "",
});

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export interface BudgetRow {
  date: string;
  label: string;
  amount: string; // saisi tel quel (« 12,50 »), converti au calcul
}
export interface BudgetData {
  revenus: BudgetRow[];
  variables: BudgetRow[];
  fixes: BudgetRow[];
  credits: BudgetRow[];
  notes: string;
}
export type BudgetKey = "revenus" | "variables" | "fixes" | "credits";

const blankRows = (n: number): BudgetRow[] => Array.from({ length: n }, () => ({ date: "", label: "", amount: "" }));
export const emptyBudget = (): BudgetData => ({
  revenus: blankRows(5),
  variables: blankRows(12),
  fixes: blankRows(10),
  credits: blankRows(5),
  notes: "",
});
export const blankBudgetRow = (): BudgetRow => ({ date: "", label: "", amount: "" });

export interface JournalEntry {
  mood?: string;
  intention?: string;
  highlight?: string;
  victoire?: string;
  lecon?: string;
  tomorrow?: string;
  gratitudes?: string[];
}

export interface CycleData {
  starts: string[]; // premiers jours de règles (YYYY-MM-DD)
  cycleLength: number;
  periodLength: number;
  dayNotes: Record<string, string>;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  updated: string; // YYYY-MM-DD
}
export interface MoodItem {
  id: string;
  title: string;
  detail: string;
}
/** Collection façon moodboard (sans image) : une vue d'ensemble d'éléments chacun détaillé. */
export interface MoodCollection {
  id: string;
  title: string;
  intro: string;
  items: MoodItem[];
}

export interface ProjectStep {
  id: string;
  text: string;
  detail: string;
  due: string; // date butoir (YYYY-MM-DD), facultative
  done: boolean;
}
export interface Project {
  id: string;
  title: string;
  deadline: string;
  objective: string;
  steps: ProjectStep[];
  resources: string[];
  review: string; // suivi & bilan
}

export interface PlannerState {
  ownerName: string;
  theme: "light" | "dark";
  monthGoals: Record<string, string>;
  monthNotes: Record<string, string>;
  weekData: Record<string, WeekData>;
  dayTasks: Record<string, Task[]>;
  gratitude: Record<string, string[]>;
  freeNotes: Record<string, string>;
  collections: Record<string, CollectionItem[]>;
  journal: Record<string, JournalEntry>;
  moonIntentions: Record<string, string>;
  projects: Record<string, ProjectData>;
  events: KeyDate[];
  budgets: Record<string, BudgetData>;
  cycle: CycleData;
  notes: Note[];
  moodboards: MoodCollection[];
  quoteEdits: Record<string, Quote | null>; // citations de la banque modifiées, ou supprimées (null)
  myQuotes: Quote[];
  notesMigrated: boolean;
  monthLists: Record<string, MonthLists>;
  projectList: Project[];
  projectsMigrated: boolean;
}

// Même clé que la maquette HTML : les données déjà saisies restent compatibles.
export const STORAGE_KEY = "planner_2027_au_fil_de_la_lune_v1";
/** Thème (clair/sombre) : clé à part, lue avant l'affichage pour éviter le flash. */
export const THEME_KEY = "planner_2027_theme";

// Chaque compte a ses propres données dans le navigateur : « <STORAGE_KEY>:<id du compte> ».
let currentKey: string | null = null;

/**
 * Appelée à la connexion / déconnexion. Au premier compte qui se connecte, les données déjà saisies
 * avant la création des comptes (clé historique) lui sont attribuées, puis la clé historique est supprimée.
 */
export function setStorageUser(userId: string | null) {
  currentKey = userId ? `${STORAGE_KEY}:${userId}` : null;
  try {
    if (currentKey && window.localStorage.getItem(currentKey) === null) {
      const legacy = window.localStorage.getItem(STORAGE_KEY);
      if (legacy !== null) {
        window.localStorage.setItem(currentKey, legacy);
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  } catch {
    /* stockage indisponible */
  }
  cache = null;
  listeners.forEach((l) => l());
  const key = currentKey;
  startSync(
    userId && key
      ? { userId, key, onRemote: () => { if (currentKey === key) { cache = load(); listeners.forEach((l) => l()); } } }
      : null,
  );
}

const DEFAULT_STATE: PlannerState = {
  ownerName: "",
  theme: "light",
  monthGoals: {},
  monthNotes: {},
  weekData: {},
  dayTasks: {},
  gratitude: {},
  freeNotes: {},
  collections: {
    livres: [
      { id: "c1", text: "Relire Le Petit Prince sous les étoiles", done: false },
      { id: "c2", text: "Herbier des plantes médicinales locales", done: true },
    ],
    rituels: [
      { id: "r1", text: "Bilan de pleine lune chaque mois", done: false },
      { id: "r2", text: "Marche matinale en forêt le dimanche", done: false },
    ],
  },
  journal: {},
  moonIntentions: {},
  projects: {},
  events: [],
  budgets: {},
  cycle: { starts: [], cycleLength: 28, periodLength: 5, dayNotes: {} },
  notes: [],
  moodboards: [],
  quoteEdits: {},
  myQuotes: [],
  notesMigrated: false,
  monthLists: {},
  projectList: [],
  projectsMigrated: false,
};

let cache: PlannerState | null = null;
const listeners = new Set<() => void>();

/** Reprend les anciennes « pages libres » et listes à cocher dans les nouvelles notes et collections. */
function migrateNotes(s: PlannerState): PlannerState {
  if (s.notesMigrated) return s;
  const titles: Record<string, string> = { livres: "Lectures 2027", rituels: "Rituels 2027" };
  return {
    ...s,
    notesMigrated: true,
    notes: [
      ...s.notes,
      ...Object.entries(s.freeNotes).filter(([, t]) => t.trim()).map(([k, t]) => ({ id: `p${k}`, title: t.split("\n")[0].slice(0, 40), body: t, updated: "" })),
    ],
    moodboards: [
      ...s.moodboards,
      ...Object.entries(s.collections).filter(([, v]) => v.length).map(([k, v]) => ({ id: k, title: titles[k] ?? k, intro: "", items: v.map((i) => ({ id: i.id, title: i.text, detail: "" })) })),
    ],
  };
}

/** Reprend les 5 anciennes pages projet (10 étapes fixes) dans la liste de projets libre. */
function migrateProjects(s: PlannerState): PlannerState {
  if (s.projectsMigrated) return s;
  const old = Object.entries(s.projects)
    .filter(([, p]) => p.title?.trim() || p.objective?.trim() || p.deadline || p.steps?.some((x) => x.text.trim()))
    .map(([k, p]): Project => ({
      id: `p${k}`,
      title: p.title ?? "",
      deadline: p.deadline ?? "",
      objective: p.objective ?? "",
      steps: (p.steps ?? []).filter((x) => x.text.trim()).map((x, i) => ({ id: `p${k}s${i}`, text: x.text, detail: "", due: "", done: x.done })),
      resources: (p.resources ?? []).filter((r) => r.trim()),
      review: p.review ?? "",
    }));
  return { ...s, projectsMigrated: true, projectList: [...s.projectList, ...old] };
}

const migrate = (s: PlannerState) => migrateProjects(migrateNotes(s));

function load(): PlannerState {
  if (!currentKey) return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(currentKey);
    if (!raw) return { ...DEFAULT_STATE, notesMigrated: true, projectsMigrated: true };
    return migrate({ ...DEFAULT_STATE, ...JSON.parse(raw) });
  } catch {
    return DEFAULT_STATE;
  }
}

function getSnapshot(): PlannerState {
  if (cache === null) cache = load();
  return cache;
}
const getServerSnapshot = () => DEFAULT_STATE;

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (currentKey && e.key === currentKey) {
      cache = load();
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(next: PlannerState) {
  cache = next;
  try {
    if (currentKey) window.localStorage.setItem(currentKey, JSON.stringify(next));
    markChanged();
  } catch {
    /* stockage plein ou bloqué : l'état reste en mémoire pour la session */
  }
  listeners.forEach((l) => l());
}

/** Évènement émis quand une personne non connectée tente de modifier une donnée. */
export const LOGIN_REQUIRED = "planner:login-required";

/** Hook principal : `const { state, update } = usePlanner()` */
export function usePlanner() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const update = useCallback((fn: (draft: PlannerState) => void) => {
    const before = getSnapshot();
    const draft = structuredClone(before);
    fn(draft);
    // Sans compte, le planner est en lecture seule (seul le thème clair/sombre reste réglable).
    if (!currentKey && JSON.stringify({ ...draft, theme: before.theme }) !== JSON.stringify(before)) {
      window.dispatchEvent(new Event(LOGIN_REQUIRED));
      return;
    }
    commit(draft);
  }, []);
  return { state, update };
}

export function exportState(): string {
  return JSON.stringify(getSnapshot(), null, 2);
}
export function importState(json: string) {
  const parsed = JSON.parse(json);
  commit({ ...DEFAULT_STATE, ...parsed });
}

/**
 * Enregistre immédiatement tout ce qui est écrit dans le navigateur, puis relit pour vérifier.
 * (Chaque frappe est déjà enregistrée automatiquement ; ceci donne la certitude à l'utilisatrice.)
 */
export function saveNow(): { ok: boolean; time: string; chars: number } {
  const time = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date());
  try {
    if (!currentKey) return { ok: false, time, chars: 0 };
    const json = JSON.stringify(getSnapshot());
    window.localStorage.setItem(currentKey, json);
    return { ok: window.localStorage.getItem(currentKey) === json, time, chars: json.length };
  } catch {
    return { ok: false, time, chars: 0 };
  }
}
