import type { Metadata } from "next";
import { ProjectsView } from "@/components/ProjectsView";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Mes Projets" };

export default function ProjectsPage() {
  return (
    <>
      <PageTitle title="Mes Projets" kicker="Pages 95–98" badge="p. 95–98" />
      <p className="-mt-gutter-sm text-body-sm text-on-surface-variant">Suivi d&apos;un projet, d&apos;une collection ou d&apos;un objectif annuel.</p>
      <ProjectsView />
    </>
  );
}
