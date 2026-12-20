import type { Metadata } from "next";
import { KeyDatesView } from "@/components/KeyDatesView";
import { PageTitle } from "@/components/ui";
import { months } from "@/lib/planner";

export const metadata: Metadata = { title: "Dates clés & rappels" };

export default function DatesPage() {
  return (
    <>
      <PageTitle title="Dates clés & rappels" kicker="Anniversaires · Rendez-vous" badge="2027" />
      <KeyDatesView slugs={months.map((m) => m.slug)} />
    </>
  );
}
