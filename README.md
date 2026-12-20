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
| `/couverture/` | Couverture, quatrième, « ce carnet appartient à » |
| `/mois/[slug]/` | Grille ISO du mois, phases de lune, objectifs, garde illustrée |
| `/semaine/[id]/` | Top 3, 7 jours avec tâches, gratitudes, citation (61 semaines) |
| `/notes/` | Index, 6 pages libres, collections |
| `/lune/` · `/lune/analyse/` | Suivi des phases, intentions de pleine lune, analyse des cycles |
| `/journal/` | Journal quotidien (météo intérieure, gratitudes, bilan du soir) |

- Les données du calendrier viennent de `src/data/planner-2027.json` (lu au build).
- Tes saisies sont enregistrées dans le navigateur (`localStorage`, clé `planner_2027_au_fil_de_la_lune_v1`).
  Boutons **Sauvegarder / Restaurer** dans le menu pour exporter en JSON ou changer d'appareil.

## Déployer sur GitHub Pages

1. Crée le dépôt **`planner`** (le workflow utilise `NEXT_PUBLIC_BASE_PATH: "/planner"` ; si ton dépôt s'appelle autrement, change cette valeur dans `.github/workflows/deploy.yml`).
2. GitHub → *Settings → Pages → Source : **GitHub Actions***.
3. `git push` sur `main` : le site sera sur `https://<ton-user>.github.io/planner/`.

Tester le build de prod en local, avec le même préfixe :

```bash
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/planner npm run build
npx serve out
```
