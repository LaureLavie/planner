import type { CSSProperties } from "react";

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = parseInt(m ? m[1] : "904b2e", 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s, l };
}

const hsl = (h: number, s: number, l: number) => `hsl(${h.toFixed(0)} ${(s * 100).toFixed(0)}% ${(l * 100).toFixed(0)}%)`;

/**
 * Décline une couleur de mois (ex. #9DB9E0) en jeu de couleurs lisible, clair ET sombre.
 * Les variables --bl-* (light) et --bd-* (dark) sont lues par la classe .month-theme (globals.css).
 */
export function monthTheme(accentHex: string): CSSProperties {
  const { h, s: rawS } = hexToHsl(accentHex);
  const s = Math.min(Math.max(rawS, 0.12), 0.5);
  return {
    "--bl-primary": hsl(h, s, 0.22),
    "--bl-on-primary": "#ffffff",
    "--bl-secondary": hsl(h, s, 0.36),
    "--bl-container": hsl(h, Math.min(s * 1.2, 0.6), 0.92),
    "--bl-on-container": hsl(h, s, 0.18),
    "--bd-primary": hsl(h, s * 0.9, 0.78),
    "--bd-on-primary": hsl(h, s, 0.15),
    "--bd-secondary": hsl(h, s, 0.75),
    "--bd-container": hsl(h, s * 0.8, 0.22),
    "--bd-on-container": hsl(h, s, 0.88),
    "--b-accent": accentHex,
  } as CSSProperties;
}
