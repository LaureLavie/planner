import type { Metadata } from "next";
import { NotesView } from "@/components/NotesView";
import { PageTitle } from "@/components/ui";
import { planner } from "@/lib/planner";

export const metadata: Metadata = { title: "Notes & Collections" };

export default function NotesPage() {
  const ns = planner.notes_section;
  return (
    <>
      <PageTitle title="Notes & Collections" kicker="Pages 88–98 · Bullet Journal" badge="p. 88–98" />
      <NotesView plan={ns.plan} freePages={ns.pages.notes_free} quotes={planner.quotes_bank} />
    </>
  );
}
