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

Nécessaire uniquement pour déployer : le système de fichiers de Vercel est en
lecture seule, un fichier SQLite n'y survit pas.

**Depuis le dashboard** (recommandé, aucune installation) : créer la base sur
[turso.tech/app](https://turso.tech/app), puis relever l'URL de connexion et
générer un token.

**Depuis le CLI**, si vous l'avez déjà :

```sh
turso db create kore-teck-exam
turso db show kore-teck-exam --url      # → TURSO_DATABASE_URL
turso db tokens create kore-teck-exam   # → TURSO_AUTH_TOKEN
```

> Le CLI Turso n'a **pas de build Windows natif** : il passe par WSL, Homebrew
> ou `go install`. Le dashboard évite cette contrainte.

Reporter les deux valeurs dans `.env` (local) et dans les variables
d'environnement du projet Vercel (production), puis rejouer `npm run db:migrate`
pour créer les tables sur la base distante.

## Déploiement (Vercel via GitHub)

1. Créer un dépôt **vide** sur GitHub (sans README ni .gitignore).
2. Le rattacher et pousser :

   ```sh
   git remote add origin https://github.com/<compte>/<depot>.git
   git push -u origin main
   ```

3. Sur [vercel.com/new](https://vercel.com/new), importer le dépôt. Le framework
   SvelteKit est détecté automatiquement, aucune commande à configurer.
4. Dans _Settings → Environment Variables_, définir `TURSO_DATABASE_URL` et
   `TURSO_AUTH_TOKEN` (voir « Passer sur Turso » ci-dessus). Sans elles le
   démarrage échoue volontairement (fail-fast).
5. Vérifier `https://<projet>.vercel.app/api/health` → `{"status":"ok","db":"up"}`.

Chaque `git push` sur `main` redéploie ensuite automatiquement.

> **Note Windows** : `npm run build` en local échoue sur une erreur `EPERM: symlink`
> tant que le _mode Développeur_ de Windows n'est pas activé (Paramètres →
> Système → Pour les développeurs). Cela n'affecte pas Vercel, qui builde sous Linux.
