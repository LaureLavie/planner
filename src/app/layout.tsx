import type { Metadata } from "next";
import { Parisienne, Kodchasan, Comfortaa } from "next/font/google";
import "./globals.css";

const parisienne = Parisienne({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-parisienne",
  display: "swap",
});

const kodchasan = Kodchasan({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-kodchasan",
  display: "swap",
});

const comfortaa = Comfortaa({
  subsets: ["latin", "cyrillic", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-comfortaa",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Au Fil de la Lune — Planner 2027",
  description:
    "Planificateur éditorial 2027 inspiré des cycles lunaires et aquarelles botaniques.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${parisienne.variable} ${kodchasan.variable} ${comfortaa.variable}`}
    >
      <body className="bg-surface text-on-surface font-sans antialiased">
        {children}
      </body>
    </html>
  );
}