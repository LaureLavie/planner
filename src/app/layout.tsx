import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Planner 2027 — Au fil de la lune", template: "%s · Au fil de la lune 2027" },
  description: "Planificateur & bullet journal 2027 : semaines ISO, jours fériés, phases de lune.",
};

// Applique le thème avant le premier rendu pour éviter le flash clair → sombre
const themeScript = `try{if(localStorage.getItem('planner_2027_theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
