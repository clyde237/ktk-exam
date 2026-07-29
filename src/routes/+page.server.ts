import { asc, count, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { evaluations, questions } from '$lib/server/db/schema';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const disponibles = await db
		.select({
			id: evaluations.id,
			slug: evaluations.slug,
			titre: evaluations.titre,
			description: evaluations.description,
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
