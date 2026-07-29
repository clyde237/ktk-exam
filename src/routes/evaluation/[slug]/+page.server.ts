import { redirect } from '@sveltejs/kit';
import { and, eq, inArray } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { choix, questions, reponses, tentatives } from '$lib/server/db/schema';
import { COOKIE_TENTATIVE, chargerQuestions, chargerTentative } from '$lib/server/tentative';
import { calculerNote } from '$lib/server/notation';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, cookies }) => {
	const etat = await chargerTentative(cookies.get(COOKIE_TENTATIVE), params.slug);

	// Pas de tentative en cours pour cette épreuve : on repart de l'accueil.
	if (!etat) redirect(303, '/');
	if (etat.statut !== 'en_cours') redirect(303, `/evaluation/${params.slug}/resultat`);

	return {
		nomEtudiant: etat.nomEtudiant,
		titre: etat.titre,
		dureeMinutes: etat.dureeMinutes,
		secondesRestantes: etat.secondesRestantes,
		questions: await chargerQuestions(etat.evaluationId)
	};
};

export const actions: Actions = {
	soumettre: async ({ params, request, cookies }) => {
		const etat = await chargerTentative(cookies.get(COOKIE_TENTATIVE), params.slug);
		if (!etat) redirect(303, '/');
		if (etat.statut !== 'en_cours') redirect(303, `/evaluation/${params.slug}/resultat`);

		const data = await request.formData();

		// Les questions de l'épreuve font foi : on ignore tout id envoyé par le
		// client qui n'en ferait pas partie.
		const listeQuestions = await db
			.select({ id: questions.id })
			.from(questions)
			.where(eq(questions.evaluationId, etat.evaluationId));
		const idsQuestions = new Set(listeQuestions.map((q) => q.id));

		const choisis = new Map<number, number>();
		for (const [cle, valeur] of data.entries()) {
			const idQuestion = Number(cle.replace(/^q_/, ''));
			const idChoix = Number(valeur);
			if (cle.startsWith('q_') && idsQuestions.has(idQuestion) && Number.isInteger(idChoix)) {
				choisis.set(idQuestion, idChoix);
			}
		}

		// Un choix n'est retenu que s'il appartient bien à sa question.
		const choixValides = choisis.size
			? await db
					.select({ id: choix.id, questionId: choix.questionId, estCorrect: choix.estCorrect })
					.from(choix)
					.where(inArray(choix.id, [...choisis.values()]))
			: [];

		const retenus = choixValides.filter((c) => choisis.get(c.questionId) === c.id);
		const bonnesReponses = retenus.filter((c) => c.estCorrect).length;
		const note = calculerNote(bonnesReponses, idsQuestions.size);

		await db.transaction(async (tx) => {
			if (retenus.length) {
				await tx.insert(reponses).values(
					retenus.map((c) => ({
						tentativeId: etat.tentativeId,
						questionId: c.questionId,
						choixId: c.id
					}))
				);
			}
			await tx
				.update(tentatives)
				.set({
					soumisLe: new Date(),
					note,
					bonnesReponses,
					// Le serveur recalcule l'expiration : le timer du client n'est
					// qu'indicatif (§4 du plan). La copie est acceptée dans les deux
					// cas, seul le statut en garde la trace.
					statut: etat.expiree ? 'expire' : 'soumis'
				})
				.where(and(eq(tentatives.id, etat.tentativeId), eq(tentatives.statut, 'en_cours')));
		});

		redirect(303, `/evaluation/${params.slug}/resultat`);
	}
};
