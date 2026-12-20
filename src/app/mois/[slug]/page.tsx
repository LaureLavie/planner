import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MonthView } from "@/components/MonthView";
import { PageTitle, PrevNext } from "@/components/ui";
import { getMonthBySlug, months, weeks } from "@/lib/planner";

export function generateStaticParams() {
  return months.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = getMonthBySlug(slug);
  return { title: m ? `${m.nom} 2027` : "Mois" };
}

export default async function MonthPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const month = getMonthBySlug(slug);
  if (!month) notFound();

  const prev = months[month.index - 2];
  const next = months[month.index];
  const monthWeeks = month.week_occurrence_ids
    .map((id) => weeks.find((w) => w.occurrence_id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w))
    .map((w) => ({ occurrence_id: w.occurrence_id, label: w.label, plage: w.plage }));

  return (
    <>
      <PageTitle title={`${month.nom} 2027`} kicker={`${month.saison_visuelle} · ${month.cover_page.lune_traditionnelle}`} badge={month.ym}>
        <PrevNext
          prev={prev && { href: `/mois/${prev.slug}/`, label: prev.nom }}
          next={next && { href: `/mois/${next.slug}/`, label: next.nom }}
        />
      </PageTitle>
      <MonthView month={month} weeks={monthWeeks} />
    </>
  );
}
