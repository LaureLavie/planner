import type { Metadata } from "next";
import Link from "next/link";
import { OwnerInput } from "@/components/OwnerInput";
import { Card, PageTitle, Pill, Plate } from "@/components/ui";
import { IMAGES, planner } from "@/lib/planner";

export const metadata: Metadata = { title: "Couverture" };

export default function CoverPage() {
  const { cover } = planner;
  return (
    <>
      <PageTitle title="Couverture & Quatrième" kicker="Page 1 · Carnet 2027" badge="2027" />
      <div className="grid items-stretch gap-gutter-xl lg:grid-cols-2">
        <Card className="flex flex-col gap-gutter-md">
          <Plate src={IMAGES.cover} alt="Couverture Agenda 2027" />
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-display text-headline-lg text-on-surface">
              {cover.titre} — {cover.sous_titre}
            </h2>
            <p className="text-body-sm text-on-surface-variant text-pretty">{cover.concept_visuel}</p>
            <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
              {cover.mentions.slice(0, 3).map((m) => (
                <Pill key={m}>{m}</Pill>
              ))}
            </div>
            <OwnerInput />
          </div>
        </Card>

        <Card className="flex flex-col gap-gutter-md">
          <Plate src={IMAGES.back} alt="Quatrième de couverture" />
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-display text-headline-lg text-on-surface">Quatrième de couverture</h2>
            <p className="text-body-md text-on-surface-variant">
              Un carnet pour avancer au rythme de la lune : semaines ISO 8601, jours fériés, phases lunaires à l&apos;heure de Paris.
            </p>
            <div className="flex flex-wrap gap-gutter-sm pt-gutter-sm">
              <Link href="/" className="rounded-cell bg-primary px-gutter-md py-gutter-sm font-sans text-label-lg text-on-primary hover:bg-primary-container">
                Ouvrir la vue annuelle
              </Link>
              <Link
                href="/mois/janvier/"
                className="rounded-cell border border-outline-variant px-gutter-md py-gutter-sm font-sans text-label-lg text-on-surface hover:bg-surface-container"
              >
                Commencer en janvier
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
