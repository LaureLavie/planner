"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CalendarRange,
  CloudUpload,
  LayoutGrid,
  LogOut,
  UserRound,
  Menu,
  Moon,
  Droplets,
  MoonStar,
  NotebookPen,
  PenLine,
  Sun,
  CalendarHeart,
  Wallet,
  FileDown,
  FolderKanban,
  Check,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { months, planner, weekToSlug, weeks, currentWeekSlug } from "@/lib/planner";
import { useAuth } from "./AuthProvider";
import { THEME_KEY, saveNow, usePlanner } from "@/lib/store";
import { saveToAccount } from "@/lib/sync";

interface NavItem {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
  match: (p: string) => boolean;
}

export function Sidebar() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [weekHref, setWeekHref] = useState(`/semaine/${weekToSlug(weeks[1].occurrence_id)}/`);
  const [monthHref, setMonthHref] = useState(`/mois/${months[0].slug}/`);
  const { state, update } = usePlanner();
  const { user, signOut } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // « Aujourd'hui » n'est connu que côté navigateur
  useEffect(() => {
    setWeekHref(`/semaine/${currentWeekSlug()}/`);
    const now = new Date();
    if (now.getFullYear() === 2027) setMonthHref(`/mois/${months[now.getMonth()].slug}/`);
  }, []);

  // Thème clair/sombre
  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    try {
      window.localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      /* stockage indisponible */
    }
  }, [state.theme]);

  useEffect(() => setOpen(false), [pathname]);

  const activeMonth = pathname.startsWith("/mois/") ? pathname.split("/")[2] : undefined;
  const budgetHref = activeMonth ? `/mois/${activeMonth}/budget/` : `${monthHref}budget/`;

  const items: { title: string; links: NavItem[] }[] = [
    {
      title: "Carnet",
      links: [
        { key: "cover", href: "/", label: "Accueil", icon: BookOpen, match: (p) => p === "/" },
        { key: "year", href: "/annee/", label: "Année", icon: LayoutGrid, match: (p) => p.startsWith("/annee") },
        { key: "month", href: monthHref, label: "Mois", icon: CalendarDays, match: (p) => p.startsWith("/mois") && !p.includes("/budget") },
        { key: "week", href: weekHref, label: "Semaine", icon: CalendarRange, match: (p) => p.startsWith("/semaine") },
        { key: "dates", href: "/evenements/", label: "Évènements", icon: CalendarHeart, match: (p) => p.startsWith("/evenements") },
        { key: "budget", href: budgetHref, label: "Budget du mois", icon: Wallet, match: (p) => p.includes("/budget") },
      ],
    },
    {
      title: "Au fil de la lune",
      links: [
        { key: "moon", href: "/phases-lunaires/", label: "Phases lunaires", icon: MoonStar, match: (p) => p.startsWith("/phases-lunaires") },
        { key: "cycle", href: "/cycles-menstruels/", label: "Suivi des cycles menstruels", icon: Droplets, match: (p) => p.startsWith("/cycles-menstruels") },
        { key: "projects", href: "/projets/", label: "Mes Projets", icon: FolderKanban, match: (p) => p.startsWith("/projets") },
        { key: "notes", href: "/notes/", label: "Notes & Collections", icon: NotebookPen, match: (p) => p.startsWith("/notes") },
        { key: "journal", href: "/journal/", label: "Journal & Gratitude", icon: PenLine, match: (p) => p.startsWith("/journal") },
      ],
    },
  ];


  // Enregistre tout dans la base de ton compte (Neon) et n'affiche « Enregistré » qu'une fois la base confirmée.
  const onSave = async () => {
    if (!user) {
      setSaveMsg({ ok: false, text: "Connecte-toi pour enregistrer dans ton compte." });
      window.setTimeout(() => setSaveMsg(null), 6000);
      return;
    }
    setSaving(true);
    const r = saveNow(); // copie locale de sécurité
    let msg: { ok: boolean; text: string };
    if (!r.ok) {
      msg = { ok: false, text: "Échec : ce navigateur bloque l'enregistrement (navigation privée ?)" };
    } else {
      try {
        const status = await saveToAccount();
        msg = { ok: true, text: status === "pulled" ? "Une version plus récente de ton compte a été chargée" : `Enregistré dans ton compte à ${r.time}` };
      } catch (e) {
        const offline = e instanceof Error && e.message === "no-account";
        msg = { ok: false, text: offline ? "Connecte-toi pour enregistrer dans ton compte." : "Échec : ton compte est injoignable. Tes saisies restent dans ce navigateur et partiront dès que possible." };
      }
    }
    setSaving(false);
    setSaveMsg(msg);
    window.setTimeout(() => setSaveMsg(null), 6000);
  };

  // Export PDF : la boîte d'impression du navigateur propose « Enregistrer au format PDF »
  const onExportPdf = () => {
    const previous = document.title;
    document.title = `Planner 2027 - ${previous.split(" · ")[0]}`;
    const restore = () => {
      document.title = previous;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  };

  return (
    <aside className="shrink-0 border-b border-outline-variant bg-surface-low p-gutter-lg lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between gap-gutter-sm">
        <Link href="/" className="flex items-center gap-gutter-sm">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
            <Moon size={20} />
          </span>
          <span>
            <span className="block whitespace-nowrap font-display text-headline-md leading-none text-on-surface">Planner 2027</span>
            <span className="block font-sans text-body-sm text-on-surface-variant">Au fil de la lune</span>
          </span>
        </Link>
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            aria-label={state.theme === "dark" ? "Passer en mode clair" : "Passer en mode nuit"}
            onClick={() => update((d) => void (d.theme = d.theme === "dark" ? "light" : "dark"))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface-lowest text-on-surface"
          >
            {state.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            aria-label="Menu du carnet"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface-lowest text-on-surface lg:hidden"
          >
            <Menu size={16} />
          </button>
        </div>
      </div>
      
        {user ? (
        <div className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface-lowest p-gutter-sm" data-no-print>
          <div className="flex items-center gap-gutter-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
              <UserRound size={16} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-sans text-label-lg text-on-surface">{user?.name || "Mon compte"}</span>
              <span className="block truncate font-sans text-body-sm text-on-surface-variant">{user?.email}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex items-center justify-center gap-gutter-xs rounded-cell border border-outline-variant px-gutter-sm py-gutter-xs font-sans text-label-sm text-on-surface hover:bg-surface-container"
          >
            <LogOut size={14} /> Se déconnecter
          </button>
        </div>
        ) : (
        <div className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface-lowest p-gutter-sm" data-no-print>
          <p className="font-sans text-body-sm text-on-surface-variant">Mode lecture : connecte-toi pour utiliser le planner.</p>
          <Link href="/connexion/" className="rounded-cell bg-primary px-gutter-sm py-gutter-xs text-center font-sans text-label-sm text-on-primary hover:bg-primary-container">Se connecter</Link>
          <Link href="/inscription/" className="rounded-cell border border-outline-variant px-gutter-sm py-gutter-xs text-center font-sans text-label-sm text-on-surface hover:bg-surface-container">Créer un compte</Link>
        </div>
        )}

      <nav aria-label="Navigation du planner" className={`${open ? "flex" : "hidden"} mt-gutter-lg flex-col gap-gutter-lg lg:flex`}>
        {items.map((group) => (
          <div key={group.title} className="flex flex-col gap-gutter-xs">
            <span className="px-gutter-sm font-sans text-label-sm uppercase tracking-wider text-on-surface-variant">{group.title}</span>
            {group.links.map(({ key, href, label, icon: Icon, match }) => {
              const active = match(pathname);
              return (
                <Link
                  key={key}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-gutter-sm rounded-cell px-gutter-sm py-gutter-sm font-sans text-label-lg transition-colors duration-150 ${
                    active ? "bg-primary text-on-primary" : "text-on-surface hover:bg-surface-container"
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </div>
        ))}

        <div className="flex flex-col gap-gutter-xs">
          <span className="px-gutter-sm font-sans text-label-sm uppercase tracking-wider text-on-surface-variant">12 mois · 2027</span>
          <div className="grid grid-cols-3 gap-gutter-xs">
            {months.map((m) => {
              const active = activeMonth === m.slug;
              return (
                <Link
                  key={m.slug}
                  href={`/mois/${m.slug}/`}
                  className={`rounded-cell px-gutter-xs py-gutter-xs text-center font-sans text-label-sm transition-colors duration-150 ${
                    active
                      ? "bg-primary text-on-primary"
                      : "border border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-container"
                  }`}
                >
                  {m.nom.slice(0, 4)}.
                </Link>
              );
            })}
          </div>
        </div>


        <div className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          <div className="flex gap-gutter-xs pt-gutter-xs" data-no-print>
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-gutter-xs rounded-cell border border-outline-variant bg-surface-lowest px-gutter-sm py-gutter-xs font-sans text-label-sm text-on-surface hover:bg-surface-container disabled:opacity-60"
            >
              <CloudUpload size={14} /> {saving ? "Enregistrement…" : "Sauvegarder"}
            </button>
            <button
              type="button"
              onClick={onExportPdf}
              className="flex flex-1 items-center justify-center gap-gutter-xs rounded-cell border border-outline-variant bg-surface-lowest px-gutter-sm py-gutter-xs font-sans text-label-sm text-on-surface hover:bg-surface-container"
            >
              <FileDown size={14} /> Exporter
            </button>
          </div>
          <p role="status" aria-live="polite" data-no-print className={`flex min-h-5 items-center gap-gutter-xs font-sans text-body-sm ${saveMsg?.ok === false ? "text-error" : "text-primary"}`}>
            {saveMsg && (saveMsg.ok ? <Check size={14} /> : <TriangleAlert size={14} />)}
            {saveMsg?.text}
          </p>
        </div>
      </nav>
    </aside>
  );
}
