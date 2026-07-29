import { redirect } from '@sveltejs/kit';
import { and, asc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { choix, questions, reponses } from '$lib/server/db/schema';
import { COOKIE_TENTATIVE, chargerTentative } from '$lib/server/tentative';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, cookies }) => {
	const etat = await chargerTentative(cookies.get(COOKIE_TENTATIVE), params.slug);

	if (!etat) redirect(303, '/');
	// Copie encore ouverte : le résultat n'existe pas tant qu'elle n'est pas rendue.
	if (etat.statut === 'en_cours') redirect(303, `/evaluation/${params.slug}`);

	const lignes = await db
		.select({
			questionId: questions.id,
			questionTexte: questions.texte,
			ordre: questions.ordre,
			section: questions.section,
			choixId: choix.id,
			choixTexte: choix.texte,
			estCorrect: choix.estCorrect,
			choisiId: reponses.choixId
		})
		.from(questions)
		.innerJoin(choix, eq(choix.questionId, questions.id))
		.leftJoin(
			reponses,
			and(eq(reponses.questionId, questions.id), eq(reponses.tentativeId, etat.tentativeId))
		)
		.where(eq(questions.evaluationId, etat.evaluationId))
		.orderBy(asc(questions.ordre), asc(choix.ordre));

	const parQuestion = new Map<
		number,
		{
			id: number;
			ordre: number;
			section: string | null;
			texte: string;
			choisiId: number | null;
			bonneReponse: string;
			reponseDonnee: string | null;
			juste: boolean;
		}
	>();

	for (const l of lignes) {
		let q = parQuestion.get(l.questionId);
		if (!q) {
			q = {
				id: l.questionId,
				ordre: l.ordre,
				section: l.section,
				texte: l.questionTexte,
				choisiId: l.choisiId,
				bonneReponse: '',
				reponseDonnee: null,
				juste: false
			};
			parQuestion.set(l.questionId, q);
		}
		if (l.choisiId !== null) q.choisiId = l.choisiId;
		if (l.estCorrect) q.bonneReponse = l.choixTexte;
		if (q.choisiId === l.choixId) {
			q.reponseDonnee = l.choixTexte;
			q.juste = l.estCorrect;
		}
	}

	const detail = [...parQuestion.values()];

	return {
		titre: etat.titre,
		nomEtudiant: etat.nomEtudiant,
		slug: etat.slug,
		note: etat.note ?? 0,
		total: detail.length,
		justes: detail.filter((q) => q.juste).length,
		horsDelai: etat.statut === 'expire',
		erreurs: detail.filter((q) => !q.juste)
	};
};
