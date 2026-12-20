export type CitationStatut = "attestee" | "a_verifier" | "apocryphe";

export interface Citation {
  texte: string;
  auteur: string;
  source?: string;
  statut: CitationStatut;
  note?: string;
}

export type OccurrenceType =
  | "principale"
  | "duplicata"
  | "debord_annee_precedente"
  | "debord_annee_suivante";

export interface WeekOccurrence {
  occurrence_id: string; // ex. "2027-W13@2027-03" ou "2027-W13@2027-04"
  iso_week: string;      // ex. "2027-W13"
  type: OccurrenceType;
  month_ym: string;      // ex. "2027-03"
  start_date: string;    // ISO "YYYY-MM-DD"
  end_date: string;      // ISO "YYYY-MM-DD"
  page_number?: number;
  label?: string;
  citation?: Citation;
  notes?: string[];
  image?: string;        // ex. "/images/planner/semaine-13.webp"
}

export interface MonthCoverPage {
  title: string;
  subtitle?: string;
  palette: [string, string, string, string] | string[];
  image?: string;        // ex. "/images/planner/2027-01-garde.webp"
  citation?: Citation;
}

export interface PlannerMonth {
  ym: string;            // ex. "2027-01"
  slug: string;          // ex. "janvier-2027" ou "2027-01"
  name: string;          // ex. "Janvier"
  year: number;          // 2027
  month_index: number;   // 1 à 12
  cover_page: MonthCoverPage;
  weeks: WeekOccurrence[];
}

export interface PlannerData {
  year: number;
  title: string;
  subtitle?: string;
  cover_image?: string;  // ex. "/images/planner/cover.webp"
  months: PlannerMonth[];
}