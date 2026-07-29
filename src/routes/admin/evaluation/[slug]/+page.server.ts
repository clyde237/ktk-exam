import { error } from '@sveltejs/kit';
import { and, asc, count, eq, ne } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { choix, evaluations, questions, reponses, tentatives } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const [epreuve] = await db
		.select({
			id: evaluations.id,
			slug: evaluations.slug,
			titre: evaluations.titre,
			dureeMinutes: evaluations.dureeMinutes
		})
		.from(evaluations)
		.where(eq(evaluations.slug, params.slug));

	if (!epreuve) error(404, 'Épreuve introuvable');

	// Dénominateur des taux de réussite : les copies rendues. Une question sans
	// réponse compte comme ratée, d'où le comptage des étudiants et non des
	// réponses enregistrées.
	const [{ nbRendues }] = await db
		.select({ nbRendues: count(tentatives.id) })
		.from(tentatives)
		.where(and(eq(tentatives.evaluationId, epreuve.id), ne(tentatives.statut, 'en_cours')));

	const lignes = await db
		.select({
			questionId: questions.id,
			ordre: questions.ordre,
			section: questions.section,
			texte: questions.texte,
			choixId: choix.id,
			choixTexte: choix.texte,
			estCorrect: choix.estCorrect,
			nbChoisi: count(reponses.id)
		})
		.from(questions)
		.innerJoin(choix, eq(choix.questionId, questions.id))
		.leftJoin(reponses, eq(reponses.choixId, choix.id))
		.where(eq(questions.evaluationId, epreuve.id))
		.groupBy(choix.id)
		.orderBy(asc(questions.ordre), asc(choix.ordre));

	type Choix = { id: number; texte: string; estCorrect: boolean; nbChoisi: number };
	const parQuestion = new Map<
		number,
		{
			id: number;
			ordre: number;
			section: string | null;
			texte: string;
			choix: Choix[];
			nbJustes: number;
			nbRepondues: number;
		}
	>();

	for (const l of lignes) {
		let q = parQuestion.get(l.questionId);
		if (!q) {
			q = {
				id: l.questionId,
				ordre: l.ordre,
				section: l.section,
				texte: l.texte,
				choix: [],
				nbJustes: 0,
				nbRepondues: 0
			};
			parQuestion.set(l.questionId, q);
		}
		q.choix.push({
			id: l.choixId,
			texte: l.choixTexte,
			estCorrect: l.estCorrect,
			nbChoisi: l.nbChoisi
		});
		q.nbRepondues += l.nbChoisi;
		if (l.estCorrect) q.nbJustes = l.nbChoisi;
	}

	const questionsDetail = [...parQuestion.values()].map((q) => ({
		...q,
		nbSansReponse: Math.max(0, nbRendues - q.nbRepondues),
		taux: nbRendues > 0 ? q.nbJustes / nbRendues : null
	}));

	return {
		epreuve,
		nbRendues,
		questions: questionsDetail,
		// Les questions qui posent le plus de difficulté, pour orienter la reprise
		// en cours.
		plusRatees:
			nbRendues > 0
				? [...questionsDetail].sort((a, b) => (a.taux ?? 1) - (b.taux ?? 1)).slice(0, 5)
				: []
	};
};
