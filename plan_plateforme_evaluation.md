# Plan de réalisation — Plateforme d'évaluation Kore-Teck Academy

## 1. Le choix de la base de données : SQLite ne survit pas sur Vercel

L'instinct de vouloir du "simple comme SQLite" est bon, mais il y a un piège technique important : **Vercel fonctionne en serverless**, ce qui veut dire que le système de fichiers est **en lecture seule** (sauf `/tmp`, qui est effacé à chaque invocation). Un fichier `.sqlite` classique ne survivrait donc pas entre deux requêtes — chaque tentative d'un étudiant écrirait dans le vide.

### Recommandation : Turso (libSQL)

- C'est littéralement SQLite sous le capot (même moteur, même simplicité), mais hébergé et accessible via un réseau — donc compatible serverless/Vercel.
- Free tier généreux, largement suffisant pour un usage pédagogique (quelques centaines d'étudiants).
- La simplicité recherchée est conservée (pas de serveur Postgres à gérer, pas de configuration lourde).

### Alternative

Si préférence pour rester à 100% dans l'écosystème Vercel : **Vercel Postgres (Neon)** — un peu moins "simple" mais standard SQL, bon choix si d'autres fonctionnalités sont prévues plus tard (statistiques avancées, etc.).

### ORM conseillé : Drizzle

Léger, TypeScript natif, s'intègre très bien avec Turso et SvelteKit, et offre un typage complet sur les requêtes.

---

## 2. Architecture générale

```
Navigateur étudiant  →  SvelteKit sur Vercel (pages + API routes)  →  Turso (libSQL)
   Timer local (UX)        Source de vérité serveur                    1 tentative / étudiant
```

Le navigateur communique avec l'application SvelteKit hébergée sur Vercel, qui lit et écrit dans la base de données Turso.

---

## 3. Modèle de données (5 tables)

| Table         | Champs clés                                                          | Rôle                   |
| ------------- | -------------------------------------------------------------------- | ---------------------- |
| `evaluations` | id, titre, slug, duree_minutes, description, actif                   | Word, PowerPoint, etc. |
| `questions`   | id, evaluation_id, texte, ordre                                      | Une question par ligne |
| `choix`       | id, question_id, texte, est_correct, ordre                           | 4 choix par question   |
| `tentatives`  | id, evaluation_id, nom_etudiant, demarre_le, soumis_le, note, statut | Une ligne par passage  |
| `reponses`    | id, tentative_id, question_id, choix_id                              | Réponse sélectionnée   |

Les QCM Word et PowerPoint déjà réalisés sont structurés en sections/questions/choix/réponse correcte — ils peuvent servir directement de **données de seed** (script d'import JSON → base).

---

## 4. Le point le plus délicat : le timer et l'anti-triche

Le besoin ("le temps est écoulé OU l'étudiant soumet") a une faille si on ne fait confiance qu'au timer du navigateur : un étudiant malin peut modifier le JS local pour arrêter le compte à rebours.

**Principe à respecter** : le serveur doit être la seule source de vérité sur le temps.

1. Quand l'étudiant clique "Commencer", le serveur crée une `tentative` avec `demarre_le = maintenant()`.
2. Le client affiche un timer local (bonne UX), calculé à partir de `demarre_le + duree_minutes`.
3. À la soumission (bouton ou fin de temps), le serveur **recalcule** si `maintenant() > demarre_le + duree_minutes`. Si oui, il accepte quand même la soumission mais horodate `soumis_le` normalement — le timer client n'a qu'un rôle indicatif.
4. Si l'étudiant recharge la page en cours de route, le serveur retrouve la tentative en cours (via un token stocké en `localStorage`) et réaffiche le temps restant réel.

**Anti double-passage** : à l'étape 1 (nom complet), le serveur vérifie `evaluation_id + nom_etudiant` dans `tentatives`.

> **Limite à signaler** : sans compte/authentification, un étudiant motivé pourrait resaisir un nom légèrement différent. Pour une V1 pédagogique interne, c'est un compromis raisonnable ; si un dispositif plus solide est nécessaire, une V2 pourrait générer un **code d'accès unique par étudiant** (distribué à l'avance).

---

## 5. Charte graphique tirée du logo Kore-Teck Academy

| Élément      | Valeur    | Usage                                  |
| ------------ | --------- | -------------------------------------- |
| Violet       | `#6C2BD9` | Dégradé, éléments actifs               |
| Magenta/rose | `#E0399E` | Dégradé (milieu), accents              |
| Orange       | `#F7941D` | Dégradé, CTA, warnings (temps restant) |
| Noir         | `#0B0B0F` | Texte principal, logo "KORE TECK"      |
| Blanc        | `#FFFFFF` | Fond                                   |

- **Dégradé signature** (violet → rose → orange) sur les boutons principaux ("Commencer"), la barre de progression du timer, et les bordures des cartes actives.
- **Typographie** : une police géométrique bold en majuscules pour les titres (dans l'esprit du logo — _Chakra Petch_ ou _Orbitron_ fonctionnent bien), et une police lisible classique (_Inter_ ou _Poppins_) pour le corps de texte et les questions.
- **Cartes d'évaluation** : bordure fine en dégradé, icône reprenant le style circuit/nœuds du logo, état "terminé" en grisé avec un badge.
- Composants recommandés : **shadcn-svelte** (Dialog pour le modal, Progress pour le timer) personnalisés avec ces tokens.

---

## 6. Phases de réalisation

1. **Setup** — SvelteKit + Tailwind + Drizzle + Turso, squelette déployé sur Vercel dès le jour 1 (pour valider la chaîne complète tôt)
2. **Modèle de données + seed** — création des tables, script d'import des QCM Word/PowerPoint existants
3. **Page d'accueil** — cartes d'évaluations (actif/terminé), fetch des évaluations disponibles
4. **Modal + création de tentative** — clic sur une carte → modal modalités → "Commencer" → création tentative côté serveur → redirection
5. **Formulaire multi-étapes** — étape nom, puis questions, timer client relié au timer serveur
6. **Soumission + calcul de note** — comparaison réponses/bonnes réponses, note /20, indicateurs des erreurs
7. **Verrouillage** — empêcher double-passage, gérer l'expiration du temps côté serveur
8. **Déploiement final + tests** avec plusieurs évaluations réelles

---

## Prochaines étapes possibles

- Schéma Drizzle + structure de projet SvelteKit concrète
- Maquettes des pages (accueil, modal, formulaire)
