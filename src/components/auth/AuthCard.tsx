import Link from "next/link";
import type { ReactNode } from "react";
import { Moon } from "lucide-react";
import { IMAGES } from "@/lib/planner";
import { Plate } from "../ui";

/** Cadre commun des pages de connexion : bookplate aquarelle à gauche, formulaire sur papier à droite. */
export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="grid w-full max-w-4xl overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest lg:grid-cols-2">
      <div className="hidden bg-surface-low p-gutter-lg lg:block">
        <Plate src={IMAGES.cover} alt="Couverture du planner 2027" className="h-full" aspect="aspect-[2/3]" />
      </div>
      <div className="flex flex-col gap-gutter-lg p-gutter-lg sm:p-gutter-xl">
        <Link href="/" className="flex items-center gap-gutter-sm self-start" aria-label="Planner 2027 — Au fil de la lune">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary">
            <Moon size={20} aria-hidden="true" />
          </span>
          <span>
            <span className="block whitespace-nowrap font-display text-headline-md leading-none text-on-surface">Planner 2027</span>
            <span className="block font-sans text-body-sm text-on-surface-variant">Au fil de la lune</span>
          </span>
        </Link>

        <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
          <h1 className="font-display text-headline-lg text-primary">{title}</h1>
          {subtitle && <p className="text-body-md text-on-surface-variant">{subtitle}</p>}
        </div>

        {children}

        {footer && <div className="border-t border-outline-variant pt-gutter-md text-center text-body-sm text-on-surface-variant">{footer}</div>}
      </div>
    </div>
  );
}
