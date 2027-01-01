# miam-tracker

Application de suivi alimentaire et de poids, pensée pour nous deux et pour nos proches.

> 🚧 Socle technique en place (phase 1). Prochaine étape : le MVP.

## Objectif

<!-- À COMPLÉTER : la vision en une phrase, ex. « Suivre ce qu'on mange et son poids simplement, sans culpabiliser » -->

Inspiration : ce qu'on aime dans MyFitnessPal, Yazio, Foodvisor, Lifesum, Lose It!, Cronometer… (benchmark à faire).

## Utilisateurs et rôles

- **admin** : nous deux. Gestion des comptes (ou des invitations) et des fonctions d'administration.
- **user** : nos proches. Chacun s'inscrit sur invitation d'une admin et ne voit que ses propres données.

## Fonctionnalités

### MVP (à valider)
- [ ] Inscription, connexion et rôles (`admin` / `user`)
- [ ] Profil et objectif
- [ ] Saisie du poids et des mensurations + historique en graphique
- [ ] Saisie des repas avec recherche d'aliments via Open Food Facts
- [ ] Tableau de bord du jour (calories / macros)
- [ ] Espace admin minimal (gestion des comptes ou des invitations)
- [ ] Données personnelles : consentement à l'inscription, suppression du compte et des données, page de confidentialité

### V2
- Sport : catalogue d'activités, séances réalisées, séances types créées à la main
- Recettes : saisie manuelle et import depuis une URL
- Scan de code-barres

### V3
- Menus de la semaine, liste de courses, batch cooking
- Génération par IA (séances, ordre de préparation), réservée aux comptes qui ont la permission

### Plus tard
- Appli mobile avec Capacitor (réutilise le code de la PWA)
- Panier drive
- <!-- À COMPLÉTER : idées issues du benchmark -->

## Stack

**Architecture retenue (« comme au taff »)** : front React séparé + API Express séparée + PostgreSQL + Prisma, en TypeScript.

| Couche | Décision |
|--------|----------|
| Architecture | Front séparé + API Node.js séparée ✅ |
| Langage | TypeScript (mode `strict`), front et back ✅ |
| Type d'application | PWA (web installable) pour commencer ; appli mobile plus tard avec Capacitor ✅ |
| Front | React + Vite ✅ |
| API | Express ✅ |
| Base de données | PostgreSQL ✅ |
| ORM | Prisma ✅ |
| Structure du repo | Monorepo : `apps/web` + `apps/api` + `packages/shared` ✅ |
| Données nutritionnelles | [Open Food Facts](https://world.openfoodfacts.org/data) (produits) + [Ciqual](https://ciqual.anses.fr) (aliments bruts) ✅ |
| Inscription des proches | Sur invitation d'une admin (pourra devenir libre plus tard) ✅ |
| Validation des entrées | Zod, schémas partagés front / API ✅ |
| Authentification | Better Auth (sessions, cookies `httpOnly`) ✅ |
| Style | Tailwind CSS + shadcn/ui ✅ |
| Tests | Vitest + supertest ✅ |

### Encore à décider

| Sujet | Options |
|-------|---------|
| Hébergement | Front : Vercel ou Netlify ; API + BDD : Render, Railway ou autre |

## Sécurité et données personnelles

- Contrôle d'accès **côté API**, sur chaque route : vérification du rôle et de l'appartenance des données.
- Mots de passe hachés (argon2 ou bcrypt), sessions ou tokens sécurisés, rate limiting sur la connexion, validation de toutes les entrées.
- Le poids et l'alimentation sont des données sensibles (RGPD) : consentement explicite, suppression du compte et des données à la demande, page de confidentialité, collecte limitée au nécessaire.
- Les admins ne voient que les informations de compte des autres utilisateurs : aucun accès aux pesées, repas ni profil santé.

## Installation

Prérequis : **Node.js 22** (voir `.nvmrc`), **npm** et **Docker**.

```bash
git clone https://github.com/ChanezeMeb/miam-tracker.git
cd miam-tracker
cp .env.example .env   # valeurs de développement, à adapter si besoin
npm install            # installe tout et génère le client Prisma
npm run db:up          # démarre PostgreSQL et Adminer
npm run db:migrate     # crée les tables
```

Puis, dans deux terminaux :

```bash
npm run dev:api        # API : http://localhost:3000/health
npm run dev:web        # front : http://localhost:5173
```

Avant de pousser : `npm run check` (mise en forme, lint, types, tests), comme la CI.

### Variables d'environnement

Toutes sont décrites dans `.env.example` :

| Variable | Rôle |
|----------|------|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | compte et base créés par Docker |
| `POSTGRES_PORT` | port de PostgreSQL sur ta machine (5432) |
| `DATABASE_URL` | URL de connexion utilisée par l'API et Prisma |
| `ADMINER_PORT` | port d'Adminer, l'interface web de la base (http://localhost:8081) |
| `API_PORT` | port de l'API (3000) ; le front le lit aussi pour rediriger `/api` |

⚠️ Ne jamais commiter les fichiers `.env` contenant des secrets.

## Organisation

- **Suivi des tâches** : Notion
- **Branches** :

  ```
  feat/xxx ──PR──► dev ──PR de release──► main
  (travail)        (staging : on teste)   (production)
  ```

  - `feat/<nom>` (nouvelle fonctionnalité) et `fix/<nom>` (correction de bug) partent de `dev` et y reviennent par Pull Request
  - `dev` (branche par défaut) : intégration et staging. PR obligatoire, relue par l'autre, CI verte, pas de push direct
  - `main` : production. Ne reçoit que des PR depuis `dev` (releases), CI verte, pas de push direct
  - Correctif urgent en production : `fix/<nom>` depuis `main`, PR vers `main`, puis fusion de `main` dans `dev`
- **CI** : GitHub Actions (lint, tests, build) sur chaque PR, vers `dev` comme vers `main`
- **Commits** : [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `chore:`, `docs:`…)
## Équipe

- Chaneze
- Louise
