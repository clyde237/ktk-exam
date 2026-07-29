import { error } from '@sveltejs/kit';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { choix, evaluations, questions, reponses, tentatives } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) error(404, 'Tentative introuvable');

	const [copie] = await db
		.select({
			id: tentatives.id,
			nomEtudiant: tentatives.nomEtudiant,
			note: tentatives.note,
			bonnesReponses: tentatives.bonnesReponses,
			statut: tentatives.statut,
			demarreLe: tentatives.demarreLe,
			soumisLe: tentatives.soumisLe,
			evaluationId: evaluations.id,
			slug: evaluations.slug,
			epreuve: evaluations.titre,
			dureeMinutes: evaluations.dureeMinutes
		})
		.from(tentatives)
		.innerJoin(evaluations, eq(evaluations.id, tentatives.evaluationId))
		.where(eq(tentatives.id, id));

	if (!copie) error(404, 'Tentative introuvable');

	const lignes = await db
		.select({
			questionId: questions.id,
			ordre: questions.ordre,
			section: questions.section,
			texte: questions.texte,
			choixId: choix.id,
			choixTexte: choix.texte,
			estCorrect: choix.estCorrect,
			choisiId: reponses.choixId
		})
		.from(questions)
		.innerJoin(choix, eq(choix.questionId, questions.id))
		.leftJoin(
			reponses,
			and(eq(reponses.questionId, questions.id), eq(reponses.tentativeId, copie.id))
		)
		.where(eq(questions.evaluationId, copie.evaluationId))
		.orderBy(asc(questions.ordre), asc(choix.ordre));

	type Option = { id: number; texte: string; estCorrect: boolean; choisi: boolean };
	const parQuestion = new Map<
		number,
		{
			id: number;
			ordre: number;
			section: string | null;
			texte: string;
			options: Option[];
			choisiId: number | null;
		}
	>();

	// Deux passes : le choix retenu n'est connu qu'après avoir parcouru toutes
	// les lignes de la question, la jointure ne le portant que sur une seule.
	for (const l of lignes) {
		let q = parQuestion.get(l.questionId);
		if (!q) {
			q = {
				id: l.questionId,
				ordre: l.ordre,
				section: l.section,
				texte: l.texte,
				options: [],
				choisiId: null
			};
			parQuestion.set(l.questionId, q);
		}
		if (l.choisiId !== null) q.choisiId = l.choisiId;
		q.options.push({
			id: l.choixId,
			texte: l.choixTexte,
			estCorrect: l.estCorrect,
			choisi: false
		});
	}

	const detail = [...parQuestion.values()].map((q) => {
		const options = q.options.map((o) => ({ ...o, choisi: o.id === q.choisiId }));
		const retenue = options.find((o) => o.choisi) ?? null;
		return {
			...q,
			options,
			reponseDonnee: retenue?.texte ?? null,
			bonneReponse: options.find((o) => o.estCorrect)?.texte ?? '',
			juste: Boolean(retenue?.estCorrect)
		};
	});

	return {
		copie,
		questions: detail,
		nbJustes: detail.filter((q) => q.juste).length,
		nbFausses: detail.filter((q) => !q.juste && q.reponseDonnee !== null).length,
		nbSansReponse: detail.filter((q) => q.reponseDonnee === null).length
	};
};
