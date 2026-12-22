import type { Metadata } from "next";
import Link from "next/link";
import { HomeCards } from "@/components/HomeCards";
import { OwnerInput } from "@/components/OwnerInput";
import { Card, PageTitle, Pill, Plate } from "@/components/ui";
import { IMAGES, planner } from "@/lib/planner";

export const metadata: Metadata = { title: "Accueil" };

export default function CoverPage() {
  const { cover } = planner;
  return (
    <>
      <PageTitle title="Accueil" kicker="Carnet 2027" badge="2027" />
      <div className="mt-gutter-lg flex flex-col gap-gutter-xl">
        <Card className="flex items-center gap-gutter-lg">
          <Plate src={IMAGES.cover} alt="Couverture Agenda 2027" className="hidden w-36 shrink-0 sm:block lg:w-44" />
          <div className="flex min-w-0 flex-col gap-gutter-sm">
            <h2 className="font-display text-headline-lg text-on-surface">
              {cover.titre} — {cover.sous_titre}
            </h2>
            <p className="text-body-md text-on-surface-variant text-pretty">Un carnet pour avancer au rythme de la lune : semaines, jours fériés, phases lunaires.</p>
            <div className="flex flex-wrap gap-gutter-xs">
              {cover.mentions.slice(0, 3).map((m) => (
                <Pill key={m}>{m}</Pill>
              ))}
            </div>
            <OwnerInput />
          </div>
        </Card>

        <HomeCards />

        <Card tone="low" className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-display text-headline-md text-on-surface">Mes Projets</h2>
            <p className="text-body-sm text-on-surface-variant">Retrouve tous tes projets au même endroit.</p>
          </div>
          <Link href="/projects/" className="rounded-cell bg-primary px-gutter-md py-gutter-sm font-sans text-label-lg text-on-primary hover:bg-primary-container">
            Mes Projets
          </Link>
        </Card>
      </div>
    </>
  );
}
