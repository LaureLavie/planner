"use client";
import { useCallback, useSyncExternalStore } from "react";
import type { KeyDate } from "./types";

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

export interface JournalEntry {
  mood?: string;
  intention?: string;
  highlight?: string;
  victoire?: string;
  lecon?: string;
  tomorrow?: string;
  gratitudes?: string[];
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
}

// Même clé que la maquette HTML : les données déjà saisies restent compatibles.
export const STORAGE_KEY = "planner_2027_au_fil_de_la_lune_v1";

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
};

let cache: PlannerState | null = null;
const listeners = new Set<() => void>();

function load(): PlannerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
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
    if (e.key === STORAGE_KEY) {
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
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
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
    const json = JSON.stringify(getSnapshot());
    window.localStorage.setItem(STORAGE_KEY, json);
    return { ok: window.localStorage.getItem(STORAGE_KEY) === json, time, chars: json.length };
  } catch {
    return { ok: false, time, chars: 0 };
  }
}
