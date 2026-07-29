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
npm run db:seed       # importe les QCM
npm run db:studio     # explorateur web Drizzle
```

### Les QCM

`scripts/seed-data/*.json` contient les épreuves, converties depuis les `.docx`
d'origine : **Word 2013** (39 questions, 10 sections, 60 min) et **PowerPoint**
(31 questions, 6 sections, 30 min), 4 choix et une seule bonne réponse chacune.

Ajouter une épreuve = déposer un JSON de plus dans ce dossier.

`db:seed` **refuse d'écraser une épreuve déjà passée par des étudiants** — la
suppression cascaderait sur leurs tentatives. Utiliser `npm run db:seed -- --force`
pour passer outre, en connaissance de cause.

### Espace administrateur

`/admin` donne accès aux résultats :

- notes de chaque étudiant, moyennes, min et max par épreuve ;
- **copie complète d'un apprenant** (clic sur son nom) : chaque question avec
  la réponse cochée et la bonne réponse, filtrable sur les non acquis ;
- taux de réussite question par question, avec la répartition des choix pour
  repérer les distracteurs qui piègent.

Identifiants par défaut `admin` / `admin`. Le mot de passe se change depuis
**Mon compte** ; il est alors stocké haché (scrypt) en base et prend le pas sur
`ADMIN_MOT_DE_PASSE`. Changer le mot de passe déconnecte toutes les autres
sessions.

**Avant de déployer**, définir `ADMIN_SECRET` (et éventuellement
`ADMIN_UTILISATEUR`, qui n'est pas modifiable depuis l'interface) : la page
expose les noms et les notes des étudiants. Un bandeau le rappelle tant que la
configuration reste celle par défaut.

### Notation

`calculerNote()` dans [src/lib/server/notation.ts](./src/lib/server/notation.ts)
ramène la note sur 20 proportionnellement, arrondie au demi-point : 30/39 → 15,5.
Les barèmes bruts diffèrent (19,5 et 15,5), un barème brut plafonnerait donc
PowerPoint à 15,5/20.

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
