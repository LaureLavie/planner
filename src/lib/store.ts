"use client";
import { useCallback, useSyncExternalStore } from "react";
import type { KeyDate } from "./types";
import { markChanged, startSync, syncNow } from "./sync";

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
};

let cache: PlannerState | null = null;
const listeners = new Set<() => void>();

function load(): PlannerState {
  if (!currentKey) return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(currentKey);
    return { ...DEFAULT_STATE, ...(raw ? JSON.parse(raw) : {}) };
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

/** Hook principal : `const { state, update } = usePlanner()` */
export function usePlanner() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const update = useCallback((fn: (draft: PlannerState) => void) => {
    const draft = structuredClone(getSnapshot());
    fn(draft);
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
    syncNow();
    return { ok: window.localStorage.getItem(currentKey) === json, time, chars: json.length };
  } catch {
    return { ok: false, time, chars: 0 };
  }
}
