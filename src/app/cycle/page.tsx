import type { Metadata } from "next";
import { CycleView } from "@/components/CycleView";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Cycle & Lune" };

export default function CyclePage() {
  return (
    <>
      <PageTitle title="Suivi du cycle & de la lune" kicker="Bien-être 2027" badge="2027" />
      <CycleView />
    </>
  );
}
