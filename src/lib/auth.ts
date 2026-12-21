import { createClient } from "@neon/neon-js";

/** URL publique de ton Neon Auth (Console Neon → Auth → Settings → Project Info → Base URL). */
export const AUTH_URL = process.env.NEXT_PUBLIC_NEON_AUTH_URL ?? "";

/** null tant que les deux URL Neon ne sont pas renseignées (l'appli affiche alors un message de configuration). */
/** URL de la Data API (Console Neon → Data API → API URL). */
const DATA_URL = process.env.NEXT_PUBLIC_NEON_DATA_API_URL ?? "";

export const neon = AUTH_URL && DATA_URL ? createClient({ auth: { url: AUTH_URL }, dataApi: { url: DATA_URL } }) : null;
export const authClient = neon?.auth ?? null;

export const ALLOW_SIGNUP = process.env.NEXT_PUBLIC_ALLOW_SIGNUP !== "false";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Adresse absolue d'une page du site (gère le préfixe /planner de GitHub Pages). */
export const absoluteUrl = (path: string) => `${window.location.origin}${BASE}${path}`;

/** Routes accessibles sans être connectée. */
export const AUTH_ROUTES = ["/connexion", "/inscription", "/mot-de-passe-oublie", "/reinitialiser-mot-de-passe"];
export const normalizePath = (p: string) => p.replace(/\/+$/, "") || "/";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E-mail ou mot de passe incorrect.",
  INVALID_PASSWORD: "Mot de passe incorrect.",
  INVALID_EMAIL: "Cette adresse e-mail n'est pas valide.",
  USER_NOT_FOUND: "E-mail ou mot de passe incorrect.",
  USER_ALREADY_EXISTS: "Un compte existe déjà avec cet e-mail. Essaie de te connecter.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Un compte existe déjà avec cet e-mail. Essaie de te connecter.",
  PASSWORD_TOO_SHORT: "Le mot de passe est trop court (8 caractères minimum).",
  PASSWORD_TOO_LONG: "Le mot de passe est trop long.",
  EMAIL_NOT_VERIFIED: "Ton e-mail n'est pas encore confirmé : ouvre le lien reçu par e-mail.",
  INVALID_TOKEN: "Ce lien de réinitialisation est invalide ou a expiré. Demande-en un nouveau.",
  TOKEN_EXPIRED: "Ce lien de réinitialisation a expiré. Demande-en un nouveau.",
  TOO_MANY_REQUESTS: "Trop de tentatives. Réessaie dans quelques instants.",
};

/** Transforme une erreur du SDK (ou une exception réseau) en message français. */
export function frError(err: unknown): string {
  const e = err as { code?: string; message?: string; status?: number } | null | undefined;
  if (e?.code && MESSAGES[e.code]) return MESSAGES[e.code];
  if (e?.status === 429) return MESSAGES.TOO_MANY_REQUESTS;
  if (e?.message && /fetch|network|failed to/i.test(e.message)) return "Impossible de joindre le service de connexion. Vérifie ta connexion internet.";
  return e?.message ? `Une erreur est survenue : ${e.message}` : "Une erreur est survenue. Réessaie.";
}
