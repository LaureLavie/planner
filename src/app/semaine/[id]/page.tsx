import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WeekView } from "@/components/WeekView";
import { PageTitle, PrevNext } from "@/components/ui";
import { getMonthByYm, getQuote, getWeekBySlug, weekIndex, weekToSlug, weeks } from "@/lib/planner";

export function generateStaticParams() {
  return weeks.map((w) => ({ id: weekToSlug(w.occurrence_id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const w = getWeekBySlug(id);
  return { title: w ? `Semaine ${w.label}` : "Semaine" };
}

export default async function WeekPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const week = getWeekBySlug(id);
  if (!week) notFound();

  const month = getMonthByYm(week.mois_affichage)!;
  const i = weekIndex(week);
  const prev = weeks[i - 1];
  const next = weeks[i + 1];
  const quote = getQuote(week.citation_id) ?? null;

  return (
    <>
      <PageTitle title={`Semaine ${week.label} · ${month.nom}`} kicker={`Page ${week.page} · ${month.saison_visuelle}`} badge={week.iso_week_id}>
        <PrevNext
          prev={prev && { href: `/semaine/${weekToSlug(prev.occurrence_id)}/`, label: `Semaine ${prev.label}` }}
          next={next && { href: `/semaine/${weekToSlug(next.occurrence_id)}/`, label: `Semaine ${next.label}` }}
        />
      </PageTitle>
      <WeekView week={week} quote={quote} monthSlug={month.slug} monthName={month.nom} />
    </>
  );
}
