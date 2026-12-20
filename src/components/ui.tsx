import Link from "next/link";
import type { ReactNode } from "react";
import { SafeImg } from "./SafeImg";

export function Card({
  children,
  className = "",
  tone = "lowest",
}: {
  children: ReactNode;
  className?: string;
  tone?: "lowest" | "low";
}) {
  const bg = tone === "lowest" ? "bg-surface-lowest" : "bg-surface-low";
  return <article className={`rounded-md border border-outline-variant ${bg} p-gutter-lg ${className}`}>{children}</article>;
}

export function Pill({
  children,
  tone = "container",
  className = "",
}: {
  children: ReactNode;
  tone?: "container" | "primary" | "tertiary" | "secondary";
  className?: string;
}) {
  const tones = {
    container: "bg-surface-container text-on-surface-variant",
    primary: "bg-primary text-on-primary",
    tertiary: "bg-tertiary-container text-on-tertiary-container",
    secondary: "bg-secondary-container text-on-secondary-container",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-gutter-sm py-gutter-xs font-sans text-label-sm ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function Mono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-mono text-mono-sm tabular ${className}`}>{children}</span>;
}

/** Onglets horizontaux (liens) — composant « tabs-horizontal » du design system. */
export function TabLinks({ tabs, label }: { tabs: { href: string; label: string; active: boolean }[]; label: string }) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex flex-wrap items-center gap-gutter-xs self-start rounded-md border border-outline-variant bg-surface-container p-gutter-xs"
    >
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          role="tab"
          aria-selected={t.active}
          className={`rounded-cell px-gutter-md py-gutter-xs font-sans text-label-lg transition-colors duration-150 ${
            t.active ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}

/** Illustration encadrée « bookplate ». Si l'image n'est pas encore dans /public/images, un cadre aquarelle s'affiche. */
export function Plate({ src, alt, className = "", aspect = "aspect-[2/3]" }: { src: string; alt: string; className?: string; aspect?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest p-gutter-sm ${className}`}>
      <div
        className={`relative ${aspect} w-full overflow-hidden rounded-md bg-gradient-to-br from-sage-soft via-gold-soft to-secondary-container`}
      >
        <SafeImg src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      </div>
    </div>
  );
}

export function PageTitle({ title, kicker, badge, children }: { title: string; kicker?: string; badge?: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
      <div className="flex flex-wrap items-center gap-gutter-md">
        {kicker && <Pill tone="tertiary">{kicker}</Pill>}
        <h1 className="font-display text-headline-lg text-on-surface">{title}</h1>
      </div>
      <div className="flex items-center gap-gutter-sm">
        {children}
        {badge && <span className="rounded-full bg-surface-container px-gutter-md py-gutter-xs font-mono text-mono-md tabular text-on-surface">{badge}</span>}
      </div>
    </header>
  );
}

export function PrevNext({ prev, next }: { prev?: { href: string; label: string }; next?: { href: string; label: string } }) {
  const base =
    "inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface-lowest text-on-surface transition-colors duration-150 hover:bg-surface-container";
  return (
    <div className="flex items-center gap-gutter-xs" data-no-print>
      {prev ? (
        <Link href={prev.href} aria-label={prev.label} className={base}>
          ‹
        </Link>
      ) : (
        <span className={`${base} opacity-30`}>‹</span>
      )}
      {next ? (
        <Link href={next.href} aria-label={next.label} className={base}>
          ›
        </Link>
      ) : (
        <span className={`${base} opacity-30`}>›</span>
      )}
    </div>
  );
}
