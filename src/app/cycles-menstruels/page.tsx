import type { Metadata } from "next";
import { CycleView } from "@/components/CycleView";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Suivi des cycles menstruels" };

export default function CyclePage() {
  return (
    <>
      <PageTitle title="Suivi des cycles menstruels" kicker="Cycle & Lune" badge="2027" />
      <CycleView />
    </>
  );
}
