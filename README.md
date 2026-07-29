# Plateforme d'évaluation — Kore-Teck Academy

Application SvelteKit permettant aux étudiants de passer des QCM chronométrés
(Word, PowerPoint, …), avec une tentative unique par étudiant et par évaluation.

Voir [plan_plateforme_evaluation.md](./plan_plateforme_evaluation.md) pour le plan de réalisation.

## Stack

| Couche      | Choix                                       |
| ----------- | ------------------------------------------- |
| Framework   | SvelteKit 2 / Svelte 5 (runes) + TypeScript |
| Styles      | Tailwind CSS 4 (+ forms, typography)        |
| Base        | Turso (libSQL) via Drizzle ORM              |
| Hébergement | Vercel (`@sveltejs/adapter-vercel`)         |

## Démarrage

```sh
npm install
cp .env.example .env
npm run dev
```

Par défaut `.env` pointe sur `file:local.db` : une base SQLite locale, aucun
compte Turso requis pour développer.

Vérifier que la base répond : http://localhost:5173/api/health → `{"status":"ok","db":"up"}`

## Base de données

Le schéma vit dans [src/lib/server/db/schema.ts](./src/lib/server/db/schema.ts).

```sh
npm run db:generate   # génère les migrations depuis le schéma
npm run db:migrate    # applique les migrations
npm run db:studio     # explorateur web Drizzle
```

### Passer sur Turso

```sh
turso db create kore-teck-exam
turso db show kore-teck-exam --url      # → TURSO_DATABASE_URL
turso db tokens create kore-teck-exam   # → TURSO_AUTH_TOKEN
```

Reporter ces deux valeurs dans `.env` (local) et dans les variables
d'environnement du projet Vercel (production).

## Déploiement

```sh
npm run build   # vérifie le build de production
vercel deploy   # ou via l'intégration Git de Vercel
```

`TURSO_DATABASE_URL` et `TURSO_AUTH_TOKEN` doivent être définis côté Vercel,
sinon le démarrage échoue volontairement (fail-fast).
