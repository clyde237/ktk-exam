import { relations, sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

/**
 * Réglages modifiables depuis l'application, là où une variable
 * d'environnement ne peut pas l'être : mot de passe administrateur, sel de
 * session.
 */
export const parametres = sqliteTable('parametres', {
	cle: text('cle').primaryKey(),
	valeur: text('valeur').notNull(),
	misAJourLe: integer('mis_a_jour_le', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
});

/** Une épreuve : Word, PowerPoint, … */
export const evaluations = sqliteTable('evaluations', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	titre: text('titre').notNull(),
	slug: text('slug').notNull().unique(),
	dureeMinutes: integer('duree_minutes').notNull(),
	description: text('description'),
	consignes: text('consignes'),
	actif: integer('actif', { mode: 'boolean' }).notNull().default(true),
	creeLe: integer('cree_le', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
});

export const questions = sqliteTable(
	'questions',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		evaluationId: integer('evaluation_id')
			.notNull()
			.references(() => evaluations.id, { onDelete: 'cascade' }),
		texte: text('texte').notNull(),
		// Les deux QCM sources sont découpés en sections (« A. L'interface et les
		// rubans »). On les conserve ici plutôt que dans une 6e table : elles
		// n'ont pas d'attributs propres et servent uniquement à l'affichage.
		section: text('section'),
		ordre: integer('ordre').notNull()
	},
	(t) => [unique('questions_evaluation_ordre').on(t.evaluationId, t.ordre)]
);

export const choix = sqliteTable(
	'choix',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		questionId: integer('question_id')
			.notNull()
			.references(() => questions.id, { onDelete: 'cascade' }),
		texte: text('texte').notNull(),
		estCorrect: integer('est_correct', { mode: 'boolean' }).notNull().default(false),
		ordre: integer('ordre').notNull()
	},
	(t) => [unique('choix_question_ordre').on(t.questionId, t.ordre)]
);

/** Un passage d'un étudiant. Une seule ligne par (évaluation, étudiant). */
export const tentatives = sqliteTable(
	'tentatives',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		evaluationId: integer('evaluation_id')
			.notNull()
			.references(() => evaluations.id, { onDelete: 'cascade' }),
		// Permet de retrouver la tentative en cours après un rechargement de page
		// (stocké en localStorage côté client).
		token: text('token').notNull().unique(),
		/** Tel que saisi, pour l'affichage et les exports. */
		nomEtudiant: text('nom_etudiant').notNull(),
		/** Minuscules, sans accents, espaces normalisés : porte la contrainte
		 * d'unicité pour que « Jean Dupont » et « jean  dupont » se heurtent. */
		nomNormalise: text('nom_normalise').notNull(),
		demarreLe: integer('demarre_le', { mode: 'timestamp' })
			.notNull()
			.default(sql`(unixepoch())`),
		soumisLe: integer('soumis_le', { mode: 'timestamp' }),
		// Note ramenée sur 20 : les barèmes bruts diffèrent (19,5 pour Word,
		// 15,5 pour PowerPoint).
		note: real('note'),
		bonnesReponses: integer('bonnes_reponses'),
		statut: text('statut', { enum: ['en_cours', 'soumis', 'expire'] })
			.notNull()
			.default('en_cours')
	},
	(t) => [
		// Anti double-passage (voir §4 du plan).
		unique('tentatives_evaluation_etudiant').on(t.evaluationId, t.nomNormalise),
		index('tentatives_evaluation_idx').on(t.evaluationId)
	]
);

export const reponses = sqliteTable(
	'reponses',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tentativeId: integer('tentative_id')
			.notNull()
			.references(() => tentatives.id, { onDelete: 'cascade' }),
		questionId: integer('question_id')
			.notNull()
			.references(() => questions.id, { onDelete: 'cascade' }),
		choixId: integer('choix_id')
			.notNull()
			.references(() => choix.id, { onDelete: 'cascade' })
	},
	(t) => [
		// Une seule réponse par question et par tentative.
		unique('reponses_tentative_question').on(t.tentativeId, t.questionId)
	]
);

export const evaluationsRelations = relations(evaluations, ({ many }) => ({
	questions: many(questions),
	tentatives: many(tentatives)
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
	evaluation: one(evaluations, {
		fields: [questions.evaluationId],
		references: [evaluations.id]
	}),
	choix: many(choix)
}));

export const choixRelations = relations(choix, ({ one }) => ({
	question: one(questions, {
		fields: [choix.questionId],
		references: [questions.id]
	})
}));

export const tentativesRelations = relations(tentatives, ({ one, many }) => ({
	evaluation: one(evaluations, {
		fields: [tentatives.evaluationId],
		references: [evaluations.id]
	}),
	reponses: many(reponses)
}));

export const reponsesRelations = relations(reponses, ({ one }) => ({
	tentative: one(tentatives, {
		fields: [reponses.tentativeId],
		references: [tentatives.id]
	}),
	question: one(questions, {
		fields: [reponses.questionId],
		references: [questions.id]
	}),
	choix: one(choix, {
		fields: [reponses.choixId],
		references: [choix.id]
	})
}));
