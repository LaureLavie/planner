import type { Metadata } from "next";
import { ProjectsView } from "@/components/ProjectsView";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Mes Projets" };

export default function ProjectsPage() {
  return (
    <>
      <PageTitle title="Mes Projets" kicker="Une page se tourne, une autre commence..." badge="2027" />
      <ProjectsView />
    </>
  );
}
