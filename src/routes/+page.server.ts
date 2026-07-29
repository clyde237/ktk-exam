import { fail } from '@sveltejs/kit';
import { and, asc, count, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { evaluations, questions, tentatives } from '$lib/server/db/schema';
import { nettoyerNom, nomEstValide, normaliserNom } from '$lib/noms';
import { COOKIE_TENTATIVE } from '$lib/server/tentative';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const disponibles = await db
		.select({
			id: evaluations.id,
			slug: evaluations.slug,
			titre: evaluations.titre,
			description: evaluations.description,
			consignes: evaluations.consignes,
			dureeMinutes: evaluations.dureeMinutes,
			nbQuestions: count(questions.id)
		})
		.from(evaluations)
		.leftJoin(questions, eq(questions.evaluationId, evaluations.id))
		.where(eq(evaluations.actif, true))
		.groupBy(evaluations.id)
		.orderBy(asc(evaluations.titre));

	return { evaluations: disponibles };
};

export const actions: Actions = {
	demarrer: async ({ request, cookies }) => {
		const data = await request.formData();
		const slug = String(data.get('slug') ?? '');
		const nom = nettoyerNom(String(data.get('nom') ?? ''));

		if (!nomEstValide(nom)) {
			return fail(400, {
				message: 'Indiquez votre nom et votre prénom complets, séparés par un espace.'
			});
		}

		const [evaluation] = await db
			.select({ id: evaluations.id })
			.from(evaluations)
			.where(and(eq(evaluations.slug, slug), eq(evaluations.actif, true)));

		if (!evaluation) {
			return fail(404, { message: "Cette évaluation n'est pas disponible." });
		}

		const nomNormalise = normaliserNom(nom);

		const [dejaPassee] = await db
			.select({ id: tentatives.id })
			.from(tentatives)
			.where(
				and(eq(tentatives.evaluationId, evaluation.id), eq(tentatives.nomNormalise, nomNormalise))
			);

		if (dejaPassee) {
			return fail(409, {
				message: `Une tentative a déjà été enregistrée au nom de « ${nom} » pour cette épreuve.`
			});
		}

		const token = crypto.randomUUID();

		try {
			// `demarre_le` est laissé au défaut SQL : l'heure du serveur fait foi,
			// jamais celle du navigateur.
			await db.insert(tentatives).values({
				evaluationId: evaluation.id,
				token,
				nomEtudiant: nom,
				nomNormalise
			});
		} catch (erreur) {
			// Deux onglets qui démarrent en même temps : l'index unique tranche.
			if (String(erreur).includes('UNIQUE constraint failed')) {
				return fail(409, {
					message: `Une tentative a déjà été enregistrée au nom de « ${nom} » pour cette épreuve.`
				});
			}
			throw erreur;
		}

		// Le cookie identifie la tentative au serveur ; le localStorage côté
		// client ne sert qu'à griser les cartes déjà faites.
		cookies.set(COOKIE_TENTATIVE, token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production',
			maxAge: 60 * 60 * 12
		});

		return { token, slug };
	}
};
