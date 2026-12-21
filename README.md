# Au fil de la lune — Planner 2027

Planner & bullet journal web (Next.js 15 · React 19 · Tailwind 4), export statique pour GitHub Pages.
Polices : Parisienne (display) · Comfortaa (texte) · Kodchasan (chiffres). Design system : `DESIGN.md`.

## Démarrer dans VS Code

```bash
npm install
npm run dev        # http://localhost:3000
```

Ajoute tes illustrations dans `public/images/` (voir `public/images/LISEZMOI.txt`).

## Structure

| Route | Contenu |
|---|---|
| `/` | Vue annuelle : saisons, 12 mois, fériés, repères astronomiques |
| `/couverture/` | **Accueil** : boutons « Voir mon Agenda » et « Mes Projets » |
| `/mois/[slug]/` | Grille ISO du mois, phases de lune, objectifs, garde illustrée |
| `/semaine/[id]/` | Top 3, 7 jours avec tâches, gratitudes, citation (61 semaines) |
| `/notes/` | Index, 6 pages libres, collections |
| `/lune/` | Suivi des phases, intentions de pleine lune |
| `/projects/` | **Mes Projets** (pages 95–98) : objectif, 10 étapes, ressources, bilan |
| `/mois/[slug]/budget/` | **Budget mensuel** aux couleurs du mois + bouton vers ta Google Sheet |
| `/dates/` | **Dates clés & rappels** : anniversaires, rendez-vous, rappels |
| `/journal/` | Journal quotidien (météo intérieure, gratitudes, bilan du soir) |

- Les données du calendrier viennent de `src/data/planner-2027.json` (lu au build).
- Tes saisies sont enregistrées dans le navigateur (`localStorage`, clé `planner_2027_au_fil_de_la_lune_v1`).
  Le bouton **Sauvegarder** force l'enregistrement, le vérifie et télécharge une copie JSON. Le bouton **Exporter** ouvre l'impression : choisis « Enregistrer au format PDF ».

## Déployer sur GitHub Pages

1. Crée le dépôt **`planner`** (le workflow utilise `NEXT_PUBLIC_BASE_PATH: "/planner"` ; si ton dépôt s'appelle autrement, change cette valeur dans `.github/workflows/deploy.yml`).
2. GitHub → *Settings → Pages → Source : **GitHub Actions***.
3. `git push` sur `main` : le site sera sur `https://<ton-user>.github.io/planner/`.

Tester le build de prod en local, avec le même préfixe :

```bash
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/planner npm run build
npx serve out
```

## Connexion (Neon Auth)

Les comptes sont gérés par **Neon Auth** (Better Auth managé) via `@neon/auth` ; l'appli n'est visible qu'une fois connecté·e.

1. Console Neon → **Auth** : activer Auth, puis *Settings → Trusted domains / Allowed origins* : ajouter `https://laurelavie.github.io` et `http://localhost:3000`.
2. En local : copier `.env.example` en `.env.local` et renseigner `NEXT_PUBLIC_NEON_AUTH_URL`.
3. En ligne : GitHub → *Settings → Secrets and variables → Actions → Variables* → ajouter `NEON_AUTH_URL` (même valeur) ; optionnel : `ALLOW_SIGNUP` = `false` pour fermer les inscriptions.

Pages : `/connexion/`, `/inscription/`, `/mot-de-passe-oublie/`, `/reinitialiser-mot-de-passe/`.
Chaque compte a ses propres données dans le navigateur (clé `planner_2027_au_fil_de_la_lune_v1:<id>`).
