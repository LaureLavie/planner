import type { Metadata } from "next";
import { NotesView } from "@/components/NotesView";
import { PageTitle } from "@/components/ui";
import { planner } from "@/lib/planner";

export const metadata: Metadata = { title: "Notes & Collections" };

export default function NotesPage() {
  return (
    <>
      <PageTitle title="Notes & Collections" kicker="Carnet 2027" />
      <NotesView quotes={planner.quotes_bank} />
    </>
  );
}
