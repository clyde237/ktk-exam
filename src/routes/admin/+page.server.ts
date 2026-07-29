import { redirect } from '@sveltejs/kit';
import { asc, avg, count, desc, eq, max, min, ne } from 'drizzle-orm';
import { dev } from '$app/environment';
import { db } from '$lib/server/db';
import { evaluations, questions, tentatives } from '$lib/server/db/schema';
import { COOKIE_ADMIN } from '$lib/server/admin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const epreuves = await db
		.select({
			id: evaluations.id,
			slug: evaluations.slug,
			titre: evaluations.titre,
			dureeMinutes: evaluations.dureeMinutes,
			actif: evaluations.actif,
			nbQuestions: count(questions.id)
		})
		.from(evaluations)
		.leftJoin(questions, eq(questions.evaluationId, evaluations.id))
		.groupBy(evaluations.id)
		.orderBy(asc(evaluations.titre));

	// Statistiques sur les seules copies rendues : une tentative en cours n'a
	// pas encore de note et fausserait la moyenne.
	const notes = await db
		.select({
			evaluationId: tentatives.evaluationId,
			nbRendues: count(tentatives.id),
			moyenne: avg(tentatives.note),
			noteMin: min(tentatives.note),
			noteMax: max(tentatives.note)
		})
		.from(tentatives)
		.where(ne(tentatives.statut, 'en_cours'))
		.groupBy(tentatives.evaluationId);

	const enCours = await db
		.select({ evaluationId: tentatives.evaluationId, nb: count(tentatives.id) })
		.from(tentatives)
		.where(eq(tentatives.statut, 'en_cours'))
		.groupBy(tentatives.evaluationId);

	const copies = await db
		.select({
			id: tentatives.id,
			nomEtudiant: tentatives.nomEtudiant,
			slug: evaluations.slug,
			epreuve: evaluations.titre,
			note: tentatives.note,
			bonnesReponses: tentatives.bonnesReponses,
			statut: tentatives.statut,
			demarreLe: tentatives.demarreLe,
			soumisLe: tentatives.soumisLe
		})
		.from(tentatives)
		.innerJoin(evaluations, eq(evaluations.id, tentatives.evaluationId))
		.orderBy(desc(tentatives.demarreLe));

	const parEvaluation = new Map(notes.map((n) => [n.evaluationId, n]));
	const parEvaluationEnCours = new Map(enCours.map((n) => [n.evaluationId, n.nb]));

	return {
		epreuves: epreuves.map((e) => {
			const stat = parEvaluation.get(e.id);
			return {
				...e,
				nbRendues: stat?.nbRendues ?? 0,
				nbEnCours: parEvaluationEnCours.get(e.id) ?? 0,
				moyenne: stat?.moyenne ? Number(stat.moyenne) : null,
				noteMin: stat?.noteMin ?? null,
				noteMax: stat?.noteMax ?? null
			};
		}),
		copies
	};
};

export const actions: Actions = {
	deconnexion: async ({ cookies }) => {
		cookies.delete(COOKIE_ADMIN, { path: '/', httpOnly: true, sameSite: 'strict', secure: !dev });
		redirect(303, '/admin/connexion');
	}
};
