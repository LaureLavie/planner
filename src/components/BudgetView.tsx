"use client";
import Link from "next/link";
import { ExternalLink, Plus, Table2, X } from "lucide-react";
import { PrevNext } from "./ui";
import { BUDGET_SHEET_URL } from "@/lib/planner";
import { blankBudgetRow, emptyBudget, usePlanner, type BudgetData, type BudgetKey, type BudgetRow } from "@/lib/store";
import { monthTheme } from "@/lib/theme";

interface MonthInfo {
  index: number;
  slug: string;
  nom: string;
  ym: string;
  saison: string;
  lune: string;
  debut: string;
  fin: string;
  accent: string;
}

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const toNumber = (v: string) => {
  const n = Number(v.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
const total = (rows: BudgetRow[]) => rows.reduce((s, r) => s + toNumber(r.amount), 0);

export function BudgetView({ month: m, prev, next }: { month: MonthInfo; prev: { slug: string; nom: string } | null; next: { slug: string; nom: string } | null }) {
  const { state, update } = usePlanner();
  const b: BudgetData = { ...emptyBudget(), ...state.budgets[m.ym] };

  const edit = (fn: (d: BudgetData) => void) =>
    update((s) => {
      const cur: BudgetData = { ...emptyBudget(), ...s.budgets[m.ym] };
      fn(cur);
      s.budgets[m.ym] = cur;
    });

  const tRevenus = total(b.revenus);
  const tDepenses = total(b.variables) + total(b.fixes) + total(b.credits);
  const reste = tRevenus - tDepenses;
  const spentPct = tRevenus > 0 ? Math.min(100, Math.round((tDepenses / tRevenus) * 100)) : tDepenses > 0 ? 100 : 0;

  const table = (key: BudgetKey, title: string) => (
    <BudgetTable
      title={title}
      rows={b[key]}
      min={m.debut}
      max={m.fin}
      onChange={(i, field, value) => edit((d) => void (d[key][i][field] = value))}
      onAdd={() => edit((d) => void d[key].push(blankBudgetRow()))}
      onRemove={(i) => edit((d) => void d[key].splice(i, 1))}
    />
  );

  return (
    <div className="month-theme flex flex-col gap-gutter-lg" style={monthTheme(m.accent)}>
      <div className="h-1.5 w-full rounded-full bg-m-accent" aria-hidden="true" />

      <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="rounded-full bg-m-container px-gutter-sm py-gutter-xs font-sans text-label-sm text-m-on-container">
              {m.saison} · Mois {String(m.index).padStart(2, "0")}
            </span>
            <span className="font-sans text-label-sm text-on-surface-variant">{m.lune}</span>
          </div>
          <h1 className="font-display text-headline-lg text-m-primary">Budget Mensuel — {m.nom} 2027</h1>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <PrevNext
            prev={prev ? { href: `/mois/${prev.slug}/budget/`, label: `Budget ${prev.nom}` } : undefined}
            next={next ? { href: `/mois/${next.slug}/budget/`, label: `Budget ${next.nom}` } : undefined}
          />
          <span className="rounded-full bg-m-container px-gutter-md py-gutter-xs font-mono text-mono-md tabular text-m-on-container">Budget {String(m.index).padStart(2, "0")} / 12</span>
        </div>
      </header>

      <section className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-3">
        <div className="flex items-center gap-gutter-sm rounded-md border border-outline-variant bg-surface-lowest px-gutter-md py-gutter-sm sm:col-span-2">
          <span className="whitespace-nowrap font-sans text-label-lg text-m-primary">Mois :</span>
          <span className="font-display text-headline-md text-m-secondary">{m.nom} 2027</span>
          <Link href={`/mois/${m.slug}/`} className="ml-auto font-sans text-label-sm text-m-secondary underline-offset-2 hover:underline" data-no-print>
            ← Voir le mois
          </Link>
        </div>
        <a
          href={BUDGET_SHEET_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-no-print
          className="inline-flex items-center justify-center gap-gutter-sm rounded-md border border-outline-variant bg-m-primary px-gutter-md py-gutter-sm text-m-on-primary transition-opacity duration-150 hover:opacity-90"
        >
          <Table2 size={18} aria-hidden="true" />
          <span className="font-sans text-label-lg">Ouvrir ma Google Sheet</span>
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      </section>

      <section className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-gutter-md">
          {table("revenus", "Revenus")}
          {table("variables", "Charges Variables")}
        </div>
        <div className="flex min-w-0 flex-col gap-gutter-md">
          {table("fixes", "Charges Fixes")}
          {table("credits", "Crédits / Dettes")}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface-lowest">
        <div className="grid grid-cols-3 overflow-hidden rounded-md">
          <div className="flex items-center justify-center bg-m-primary px-gutter-md py-gutter-sm">
            <span className="text-center font-sans text-label-lg uppercase tracking-wider text-m-on-primary">Total Reste à Vivre</span>
          </div>
          <div className="col-span-2 flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm">
            <span className={`font-mono text-headline-md tabular ${reste < 0 ? "text-error" : "text-m-primary"}`} aria-live="polite">
              {eur.format(reste)}
            </span>
            <span className="font-sans text-body-sm text-on-surface-variant">
              Revenus {eur.format(tRevenus)} − dépenses {eur.format(tDepenses)}
            </span>
          </div>
        </div>
        <div className="px-gutter-md pb-gutter-md">
          <div className="h-2 overflow-hidden rounded-full bg-m-container" role="progressbar" aria-valuenow={spentPct} aria-valuemin={0} aria-valuemax={100} aria-label="Part des revenus dépensée">
            <div className={`h-full rounded-full transition-[width] duration-150 ${reste < 0 ? "bg-error" : "bg-m-accent"}`} style={{ width: `${spentPct}%` }} />
          </div>
          <p className="pt-gutter-xs font-sans text-body-sm text-on-surface-variant">{spentPct} % des revenus dépensés</p>
        </div>
      </section>

      <section className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface-lowest p-gutter-md">
        <label htmlFor="budget-notes" className="font-display text-headline-md text-m-secondary">
          Notes
        </label>
        <textarea id="budget-notes" rows={4} placeholder="Grandes lignes, décisions, achats prévus…" value={b.notes} onChange={(e) => edit((d) => void (d.notes = e.target.value))} />
      </section>
    </div>
  );
}

function BudgetTable({
  title,
  rows,
  min,
  max,
  onChange,
  onAdd,
  onRemove,
}: {
  title: string;
  rows: BudgetRow[];
  min: string;
  max: string;
  onChange: (i: number, field: keyof BudgetRow, value: string) => void;
  onAdd: () => void;
  onRemove: (i: number) => void;
}) {
  const cell = "border-0 bg-transparent rounded-none px-gutter-sm py-1 focus:bg-surface-low";
  return (
    <article className="flex flex-col gap-gutter-xs">
      <h2 className="text-center font-display text-headline-md text-m-secondary">{title}</h2>
      <div className="relative overflow-x-auto rounded-md border border-outline-variant bg-surface-lowest">
        <table className="w-full min-w-[420px] border-collapse text-left">
          <thead>
            <tr className="border-b border-outline-variant bg-m-container">
              <th scope="col" className="w-36 px-gutter-sm py-gutter-xs font-sans text-label-sm text-m-on-container">Date</th>
              <th scope="col" className="border-x border-outline-variant px-gutter-sm py-gutter-xs font-sans text-label-sm text-m-on-container">Désignation</th>
              <th scope="col" className="w-28 px-gutter-sm py-gutter-xs text-right font-sans text-label-sm text-m-on-container">Montant</th>
              <th scope="col" className="w-8 print:hidden"><span className="sr-only">Supprimer</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {rows.map((r, i) => (
              <tr key={i}>
                <td>
                  <input type="date" aria-label={`${title} ${i + 1} — date`} min={min} max={max} value={r.date} onChange={(e) => onChange(i, "date", e.target.value)} className={cell} />
                </td>
                <td className="border-x border-outline-variant">
                  <input type="text" aria-label={`${title} ${i + 1} — désignation`} value={r.label} onChange={(e) => onChange(i, "label", e.target.value)} className={cell} />
                </td>
                <td>
                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label={`${title} ${i + 1} — montant`}
                    placeholder="0,00"
                    value={r.amount}
                    onChange={(e) => onChange(i, "amount", e.target.value)}
                    className={`${cell} text-right tabular`}
                  />
                </td>
                <td className="text-center print:hidden">
                  <button type="button" aria-label={`Supprimer la ligne ${i + 1}`} onClick={() => onRemove(i)} className="text-on-surface-variant hover:text-error">
                    <X size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-outline-variant">
              <td colSpan={2} className="bg-m-primary px-gutter-sm py-gutter-xs text-center font-sans text-label-sm uppercase tracking-wider text-m-on-primary">
                Total
              </td>
              <td className="border-l border-outline-variant bg-surface-lowest px-gutter-sm py-gutter-xs text-right font-mono text-mono-md tabular text-on-surface">
                {eur.format(total(rows))}
              </td>
              <td className="print:hidden" />
            </tr>
          </tfoot>
        </table>
      </div>
      <button type="button" onClick={onAdd} data-no-print className="inline-flex items-center gap-gutter-xs self-start font-sans text-label-sm text-m-secondary hover:underline">
        <Plus size={14} /> Ajouter une ligne
      </button>
    </article>
  );
}
