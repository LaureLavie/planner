export type MoonType = "new" | "first_quarter" | "full" | "last_quarter";

export interface MoonPhase {
  type: MoonType;
  label: string;
  emoji: string;
  date: string; // YYYY-MM-DD
  jour: string;
  heure_locale: string;
}

export type EventKind = "anniversaire" | "rendez-vous" | "rappel";

export interface KeyDate {
  id: string;
  date: string; // YYYY-MM-DD (2027)
  title: string;
  kind: EventKind;
  time?: string; // HH:MM, facultatif
  yearly: boolean; // revient chaque année (anniversaires)
}

export interface Quote {
  id: string;
  text: string;
  auteur: string;
  source: string;
  statut: string;
}

export interface WeekDay {
  date: string;
  date_fr: string;
  jour: string;
  jour_semaine_iso: number;
  jour_du_mois: number;
  mois: string;
  dans_2027: boolean;
  dans_mois_affiche: boolean;
  est_weekend: boolean;
  evenements: { kind: string; label: string }[];
  lune: (MoonPhase & { datetime_paris: string }) | null;
}

export interface Week {
  occurrence_id: string;
  iso_week_id: string;
  label: string;
  mois_affichage: string;
  role_occurrence: string;
  debut: string;
  fin: string;
  plage: string;
  chevauchement: boolean;
  evenements_notables: string[];
  citation_id: string;
  days: WeekDay[];
  page: number;
}

export interface GridCell {
  date: string;
  jour_du_mois: number;
  dans_mois: boolean;
  marques: string[];
}

export interface Month {
  index: number;
  slug: string;
  nom: string;
  ym: string;
  debut: string;
  fin: string;
  nb_jours: number;
  jours_ouvres: number;
  feries: { date: string; nom: string; jour: string; jour_ouvre: boolean }[];
  saison_visuelle: "Hiver" | "Printemps" | "Été" | "Automne";
  pages: { garde: number; mois: number; semaines: number[] };
  week_occurrence_ids: string[];
  cover_page: {
    theme: string;
    lune_traditionnelle: string;
    mot_cle: string;
    energie: string;
    palette: { nom: string; hex: string }[];
    illustration_foret_animaux: string;
    composition_cozy: string;
    pleine_lune: MoonPhase;
    citation: Quote;
  };
  month_page: {
    grille: {
      occurrence_id: string;
      label: string;
      chevauchement: boolean;
      cells: GridCell[];
    }[];
    phases_lune: MoonPhase[];
    rappels_dates_cles: {
      date: string;
      date_fr: string;
      jour: string;
      items: { kind: string; label: string }[];
    }[];
  };
}

export interface Planner {
  year: number;
  cover: { titre: string; sous_titre: string; concept_visuel: string; mentions: string[] };
  year_overview: {
    saisons: { nom: string; mois: number[]; ambiance: string; palette: string }[];
    feries: { date: string; nom: string; regle: string; jour: string; tombe_le_weekend: boolean }[];
    feries_locaux_alsace_moselle: { date: string; nom: string; jour: string }[];
    changements_heure: { date: string; type: string; detail: string }[];
    saisons_astronomiques: { id: string; label: string; datetime_paris: string }[];
    eclipses: { date: string; type: string; visibilite_france: string }[];
  };
  months: Month[];
  weeks: Week[];
  quotes_bank: Quote[];
  notes_section: {
    pages: { notes_index: number[]; notes_free: number[]; collections: number[] };
    plan: { template: string; label: string; pages: number }[];
  };
  meta: { counts: Record<string, number> };
}
