import type { Metadata } from "next";
import { CycleView } from "@/components/CycleView";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Cycle & Lune" };

export default function CyclePage() {
  return (
    <>
      <PageTitle title="Suivi du cycle selon la lune" kicker="Cycle Menstruel" badge="2027" />
      <CycleView />
    </>
  );
}
