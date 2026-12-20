import type { Metadata } from "next";
import { JournalView } from "@/components/JournalView";
import { PageTitle } from "@/components/ui";
import { planner, weeks } from "@/lib/planner";

export const metadata: Metadata = { title: "Journal & Gratitude" };

export default function JournalPage() {
  // Citation de la semaine pour chaque jour de 2027 : { "2027-01-04": "Q01", … }
  const quoteByDate: Record<string, string> = {};
  for (const w of weeks) if (w.role_occurrence !== "duplicata") for (const d of w.days) quoteByDate[d.date] = w.citation_id;
  const quotes = Object.fromEntries(planner.quotes_bank.map((q) => [q.id, { text: q.text, auteur: q.auteur }]));

  return (
    <>
      <PageTitle title="Journal & Gratitude" kicker="Une page par jour" badge="2027" />
      <JournalView quoteByDate={quoteByDate} quotes={quotes} />
    </>
  );
}
