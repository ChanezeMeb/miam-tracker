# CLAUDE.md

Instructions pour l'assistant IA qui travaille sur ce repo. À lire avant toute modification.

## Contexte

**miam-tracker** : application de suivi alimentaire et de poids, développée à deux (Chaneze et Louise) en projet perso.
Multi-utilisateurs : les deux développeuses ont un compte **admin**, leurs **proches** ont un compte **user**.
Priorité : avancer vite avec un code simple, lisible et cohérent. Pas de sur-ingénierie.

**État actuel** : phase 1 (socle technique) terminée : monorepo, TypeScript, ESLint/Prettier, Docker (PostgreSQL), API Express, Prisma, front React, Zod partagé, CI. Prochaine étape : V1 (MVP). <!-- Mettre à jour au fil du projet -->

## Stack

### Retenu ✅

- **Architecture** : front React séparé + API séparée (pas de Next.js, pas de Supabase)
- **Langage** : TypeScript en mode `strict`, front et back (modules ES : `import` / `export`)
- **Type d'application** : PWA (web installable) pour commencer ; appli mobile plus tard avec Capacitor (même code React)
- **Front** : React + Vite
- **API** : Node.js + Express
- **Base de données** : PostgreSQL
- **ORM** : Prisma 7 (schéma : `apps/api/prisma/schema.prisma`, client généré dans `apps/api/src/generated/`, jamais commité)
- **Structure** : un seul repo (monorepo) : `apps/web`, `apps/api`, `packages/shared` (code partagé : types TypeScript et schémas de validation Zod)
- **Données nutritionnelles** : Open Food Facts (produits) + Ciqual de l'ANSES (aliments bruts)
- **Inscription des proches** : sur invitation d'une admin pour commencer
- **Validation des entrées** : Zod (schémas dans `packages/shared`, utilisés par le front et l'API)
- **Authentification** : Better Auth (sessions en base, cookies `httpOnly`)
- **Style** : Tailwind CSS + shadcn/ui
- **Tests** : Vitest (+ supertest pour l'API)
- **CI** : GitHub Actions (`npm run check` puis `npm run build` sur chaque PR vers `dev` et `main`)

### ⚠️ Encore à décider

Ces choix ne bloquent pas la mise en place du projet (monorepo, Docker, Express, Vite, Prisma). Mais tant qu'une ligne n'est pas tranchée :
- ne pas supposer de choix ;
- ne pas installer de dépendance liée à ce choix ;
- si une tâche en dépend, le signaler et demander.

Quand un choix est fait, le déplacer dans « Retenu ».

| Sujet | Options |
|-------|---------|
| Hébergement | Front : Vercel ou Netlify ; API + BDD : Render, Railway ou autre |

## Commandes

Toutes les commandes se lancent **depuis la racine** du repo.

```bash
npm install          # installe tout (et génère le client Prisma)
npm run db:up        # démarre PostgreSQL + Adminer (Docker)
npm run dev:api      # API en mode watch (http://localhost:3000)
npm run dev:web      # front Vite (http://localhost:5173), /api/* est redirigé vers l'API

npm run check        # format + lint + types + tests (comme la CI)
npm run build        # compile shared, api et web
npm run format       # corrige la mise en forme
npm run lint:fix     # corrige ce qu'ESLint sait corriger

npm run db:migrate   # crée et applique une migration après modification de schema.prisma
npm run db:studio    # interface Prisma pour voir les données
npm run db:down      # arrête Docker (les données sont gardées)
npm run db:reset     # repart d'une base vide
```

## Structure du projet

```
apps/
  api/                    API Express (@miam/api)
    prisma/schema.prisma  schéma de la base
    src/
      app.ts              crée l'app Express (middlewares, routes)
      server.ts           point d'entrée : vérifie la base puis écoute
      config/env.ts       lecture et validation des variables d'environnement
      db/prisma.ts        client Prisma unique
      routes/             une route (Router) par ressource
      middlewares/        notFound, errorHandler…
  web/                    front React + Vite (@miam/web)
    src/
      main.tsx            point d'entrée
      App.tsx
      components/ui/      composants shadcn/ui (générés)
      lib/utils.ts        fonction cn() de shadcn
packages/
  shared/                 code partagé (@miam/shared) : schémas Zod + types
    src/schemas/
```

`@miam/shared` est lu directement depuis `src/` en développement, en test et pour la vérification des types (condition `@miam/source`). Il n'est compilé dans `dist/` que pour le build de production.

## Conventions de code

- TypeScript strict, pas de `any` sauf justification en commentaire
- Modules ES (`import` / `export`)
- Types partagés entre le front et l'API dans `packages/shared` (de préférence déduits des schémas Zod avec `z.infer`)
- Composants React fonctionnels, en export nommé (`export function App`)
- Noms de fichiers en `camelCase` (du nom de ce qu'ils exportent : `errorHandler.ts`), composants React en `PascalCase` (`LoginForm.tsx`)
- Un export principal par fichier (exception : un schéma Zod et son type déduit vont ensemble)
- Exception aux noms de fichiers : les composants générés par shadcn/ui dans `apps/web/src/components/ui/` gardent leur nom d'origine (`button.tsx`)
- Imports : dans l'API et `packages/shared`, les imports relatifs finissent par `.js` (NodeNext) ; dans le front, pas d'extension et l'alias `@/` désigne `apps/web/src/`
- Code et noms de variables en anglais, textes de l'interface en français
- Commits au format Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`)
- Branches : `feat/<nom>` (nouvelle fonctionnalité) ou `fix/<nom>` (correction de bug) créées **depuis `dev`**, merge dans `dev` par PR relue par l'autre développeuse (CI verte obligatoire)
- `dev` = intégration / staging (branche par défaut) ; `main` = production, ne reçoit que des PR depuis `dev`. Ne jamais pousser directement sur `dev` ni sur `main`, ni créer une PR d'une feature vers `main`
- Correctif urgent en production : `fix/<nom>` depuis `main`, PR vers `main`, puis fusionner `main` dans `dev`
- Suivi des tâches sur Notion (pas dans le repo)
- Express : une route par ressource dans `routes/` ; les erreurs remontent à `errorHandler` (réponses d'erreur en JSON `{ error: "..." }`)
- Prisma : toujours importer le client depuis `src/db/prisma.ts` (jamais de `new PrismaClient()` ailleurs)

## Choix à ne pas « simplifier »

Le détail est en commentaire dans le code.

- Open Food Facts : recherche par bouton et `createRateLimit`, car ils bloquent au-delà de 10 recherches/min
- Produit de marque : le front envoie seulement le code-barres, l'API relit la fiche (sinon, fausses calories possibles)
- Valeur nutritionnelle manquante = `null`, jamais 0 (donc pas de `z.coerce.number()`, qui change un champ vide en 0)
- Licences obligatoires : lien Open Food Facts sur les fiches, `build.license` et `geist-license.txt`

## Règles importantes

1. **Petits changements** : une tâche = un périmètre limité. Ne pas refactorer du code hors du sujet demandé.
2. **Base de données** : toute modification de schéma passe par une nouvelle migration Prisma versionnée. Ne jamais modifier une migration existante. Demander confirmation avant de changer le schéma.
3. **Secrets** : aucune clé ou secret dans le code. Variables d'environnement uniquement, documentées dans `.env.example`.
4. **Dépendances** : demander avant d'ajouter une nouvelle librairie.
5. **Documentation** : ne pas créer de nouveaux fichiers `.md` ni modifier `README.md` / `CLAUDE.md` sans demande explicite.
6. **Vérification** : après une modification, s'assurer que le lint et le build passent.
7. **En cas de doute** sur le comportement attendu, poser la question plutôt que deviner.

## Sécurité (côté API)

Toute la sécurité est appliquée **dans l'API** ; le front n'est jamais une barrière de confiance.

- **Rôles** : au minimum `admin` et `user`.
- **Sur chaque route** :
  - vérifier que l'utilisateur est authentifié ;
  - vérifier l'**appartenance** des données : un `user` ne lit et ne modifie que ses propres données (filtrer systématiquement par l'id de l'utilisateur connecté, jamais par un id fourni par le client) ;
  - vérifier le **rôle** pour les fonctions d'administration (réservées à `admin`).
- Ne jamais contourner ni « oublier » ces contrôles, même pour une route jugée anodine.
- **Authentification** : mots de passe hachés (argon2 ou bcrypt), sessions ou tokens sécurisés (cookies `httpOnly`, `secure`, `sameSite` si cookies), rate limiting sur la connexion.
- **Entrées** : valider toutes les entrées (body, params, query) avec un schéma (Zod pressenti).
- Ne jamais renvoyer de hash de mot de passe ni de données d'un autre utilisateur dans une réponse.

## Données personnelles (RGPD)

Le poids et l'alimentation de tierces personnes sont des données sensibles.

- Consentement explicite à l'inscription (avec lien vers la page de confidentialité).
- L'utilisateur peut supprimer son compte **et toutes ses données**.
- Une page de confidentialité courte explique ce qui est collecté et pourquoi.
- Ne collecter que le nécessaire ; ne pas ajouter de champ personnel sans le justifier.
- Ce que les admins peuvent voir des données des autres : **uniquement les informations de compte** (prénom, pseudo, email, rôle, dates). Aucun accès aux pesées, repas, mensurations ni au profil santé, et pas de connexion « en tant que » un autre user.
- Ne jamais logger de données de santé ni de mots de passe.

## Règles métier

- Calcul des besoins (18 ans et plus) : métabolisme de base avec la formule de **Mifflin-St Jeor**, multiplié par le coefficient d'activité (1,2 / 1,375 / 1,55 / 1,725 / 1,9).
- Objectif calorique (18 ans et plus) : privilégier une **perte lente et durable**. Règles vérifiées côté API :
  - IMC < 18,5 : objectif « perdre » refusé, avec un message bienveillant ;
  - IMC entre 18,5 et 25 : perte de 0,25 kg/semaine au maximum, avec un message neutre (le poids est déjà dans la zone de santé) ;
  - IMC > 25 : perte de 0,5 kg/semaine au maximum ;
  - dans tous les cas : déficit limité à 20 % de la dépense, et jamais sous **1200 kcal/jour pour une femme** ou **1500 kcal/jour pour un homme** ;
  - poids visé atteint (perte ou prise) : le budget passe en maintien, avec un message positif.
- Âge, vérifié côté API :
  - moins de 16 ans : pas de calcul des besoins ;
  - **16-17 ans : budget de maintien seulement**, même en cas de surpoids. Pas d'objectif de poids, pas d'IMC affiché, et le même message pour tous, qui oriente vers le médecin ;
  - calcul pour les 16-17 ans : équations de **Henry 2005** (poids et taille), coefficient d'activité de 1,4 au minimum, + 1 % pour la croissance, protéines à 15 % des calories (au moins 0,87 g/kg).
- Ton de l'interface : encourageant et neutre, jamais culpabilisant (pas de rouge agressif ni de messages négatifs sur un dépassement).

## Modèle de données

Schéma validé. Une fois le projet initialisé, la source de vérité sera `apps/api/prisma/schema.prisma`.

Principes :
- Les tables ne sont créées qu'au moment où la feature qui en a besoin est développée.
- Toutes les données personnelles ont un `user_id` et sont supprimées avec le compte (`onDelete: Cascade`).
- Unités fixes en base : kg, cm, g, kcal, minutes.
- Tout poids est arrondi au dixième de kilo — à la saisie, en base et dans les comparaisons (`roundWeightKg` dans `packages/shared`) : sinon une valeur enregistrée plus précise ne correspond plus à celle qui est affichée.

Validé :

**Comptes (MVP)**
- **`users`** (connexion) : email unique, mot de passe haché, prénom, nom (facultatif), pseudo, rôle (`admin` / `user`), date d'acceptation du consentement RGPD, `disabled_at` (compte désactivé par une admin).
- **`user_profiles`** (une par user, données de santé, séparées pour ne jamais apparaître dans les listes admin) : date de naissance (pas l'âge), sexe, taille, niveau d'activité, préférence « ajouter les calories du sport au budget du jour », et **un seul objectif courant** (type perdre / maintenir / prendre, poids cible, rythme, calories et macros visées).
- **`invitations`** : inscription sur invitation d'une admin pour commencer (pourra devenir libre plus tard). Code d'invitation stocké haché, date d'expiration, date d'utilisation.

**Poids et mensurations (MVP)**
- **`weight_entries`** : une pesée par jour et par user (une nouvelle saisie remplace l'ancienne), poids en kg, taux de masse grasse facultatif, note facultative.
- **`body_measurements`** : une ligne par séance de mesures, toutes facultatives : tour de taille, hanches, poitrine, bras, cuisse (cm).

**Aliments et repas (MVP)**
- **`foods`** : sources Open Food Facts, Ciqual (ANSES, aliments bruts) et aliments créés par les users. Les aliments créés sont **visibles et utilisables par tous**. Valeurs nutritionnelles pour 100 g, code-barres facultatif, portion type.
- **`food_log_entries`** : 4 repas fixes (petit-déjeuner, déjeuner, dîner, collation), quantité en g, calories et macros **copiées au moment de la saisie**.

**IA (V3)**
- **`user_permissions`** : une permission par fonction IA (ex. génération de séances, batch cooking), accordée par une admin, avec quota mensuel.
- **`ai_requests`** : journal des appels IA (user, fonction, coût, date) pour le suivi du budget. Ne jamais y stocker le contenu des prompts.

**Contenus partagés (aliments, recettes, exercices, séances types)**
- Champ `status` commun pour la modération.
- Aliments, recettes et séances types : visibles par tous dès leur création, bouton « signaler » (V2), une admin peut corriger ou masquer.
- Exercices : visibles d'abord par leur seul auteur, partagés à tous après validation par une admin (risque de blessure).
- À la suppression d'un compte, ses contenus partagés sont conservés et anonymisés (auteur mis à `null`) ; le préciser dans la page de confidentialité.

**Sport (V2)**
- Catalogues importés au départ (MET : Compendium of Physical Activities ; exercices : wger ou free-exercise-db), puis enrichis par les users.
- `activities` + `activity_intensities` (variantes d'une activité, ex. course à 8 ou 12 km/h, chacune avec son MET) ; `exercises`.
- `workout_templates` (séances types, partageables) → `workout_blocks` (bloc simple ou circuit avec nombre de tours et repos entre les tours) → `workout_block_items` (un exercice ou une activité ; des répétitions ou une durée ; charge ; repos).
- `workout_sessions` + `workout_session_sets` : ce qui a été réellement fait, série par série ou tour par tour.
- Calories dépensées calculées avec le MET (`MET × poids × durée en heures`), puis figées dans la séance.

**Recettes (V2)**
- `recipes`, `recipe_ingredients` (liés à `foods` pour le calcul nutritionnel), `recipe_steps`, `utensils` + `recipe_utensils`.
- Recettes partagées visibles par tous les comptes. Anti-doublon à l'import depuis une URL.
- `recipe_favorites` et `tags` + `recipe_tags` en V2 ; notes (`recipe_ratings`) plus tard.
- Photos stockées par l'appli, compressées à l'envoi (ex. WebP 1200 px avec sharp), taille et type de fichier limités.

**Menus et courses (V3)**
- `meal_plans`, `meal_plan_items`, `shopping_lists`, `shopping_list_items`, `batch_cooking_steps`.
- **Foyers** : `households` + `household_members`. Un menu ou une liste de courses appartient à une personne **ou** à un foyer ; on y accède si c'est le sien ou si on est membre du foyer.
