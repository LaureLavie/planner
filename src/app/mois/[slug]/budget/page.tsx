import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BudgetView } from "@/components/BudgetView";
import { getMonthBySlug, monthAccent, months } from "@/lib/planner";

export function generateStaticParams() {
  return months.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = getMonthBySlug(slug);
  return { title: m ? `Budget ${m.nom} 2027` : "Budget" };
}

export default async function BudgetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = getMonthBySlug(slug);
  if (!m) notFound();
  const prev = months[m.index - 2];
  const next = months[m.index];

  return (
    <BudgetView
      month={{
        index: m.index,
        slug: m.slug,
        nom: m.nom,
        ym: m.ym,
        saison: m.saison_visuelle,
        lune: m.cover_page.lune_traditionnelle,
        debut: m.debut,
        fin: m.fin,
        accent: monthAccent(m),
      }}
      prev={prev ? { slug: prev.slug, nom: prev.nom } : null}
      next={next ? { slug: next.slug, nom: next.nom } : null}
    />
  );
}
