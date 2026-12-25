import type { Metadata } from "next";
import { KeyDatesView } from "@/components/KeyDatesView";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Évènements" };

export default function DatesPage() {
  return (
    <>
      <PageTitle title="Évènements" kicker="Anniversaires · Rendez-vous · Rappels" badge="2027" />
      <KeyDatesView />
    </>
  );
}
