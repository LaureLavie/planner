import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Planner 2027 — Au fil de la lune", template: "%s · Au fil de la lune 2027" },
  description: "Planificateur & bullet journal 2027 : semaines ISO, jours fériés, phases de lune.",
};

// Applique le thème avant le premier rendu pour éviter le flash clair → sombre
const themeScript = `try{var s=JSON.parse(localStorage.getItem('planner_2027_au_fil_de_la_lune_v1')||'{}');if(s.theme==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Sidebar />
          <main className="min-w-0 flex-1 p-gutter-md lg:p-gutter-xl">
            <div className="page-enter mx-auto flex max-w-[1200px] flex-col gap-gutter-lg">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
