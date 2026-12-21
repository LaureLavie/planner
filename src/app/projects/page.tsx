import type { Metadata } from "next";
import { ProjectsView } from "@/components/ProjectsView";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Mes Projets" };

export default function ProjectsPage() {
  return (
    <>
      <PageTitle title="Mes Projets" kicker="Une page se tourne, une autre commence..." badge="2027" />
      <p className="-mt-gutter-sm text-body-sm text-on-surface-variant">Suivi d&apos;un projet, d&apos;une collection ou d&apos;un objectif annuel.</p>
      <ProjectsView />
    </>
  );
}
