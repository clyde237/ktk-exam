/**
 * Importe les QCM de `scripts/seed-data/*.json` en base.
 *
 *   node scripts/seed.ts            # n'écrase pas une épreuve déjà passée
 *   node scripts/seed.ts --force    # réimporte quoi qu'il arrive
 *
 * Les JSON ont été produits à partir des .docx d'origine (une question par
 * ligne numérotée, 4 choix A–D, corrigé en fin de document).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { count, eq } from 'drizzle-orm';
import { choix, evaluations, questions, tentatives } from '../src/lib/server/db/schema.ts';

type ChoixSeed = { ordre: number; texte: string; estCorrect: boolean };
type QuestionSeed = { ordre: number; section: string; texte: string; choix: ChoixSeed[] };
type EvaluationSeed = {
	titre: string;
	slug: string;
	dureeMinutes: number;
	consignes: string;
	questions: QuestionSeed[];
};

try {
	process.loadEnvFile('.env');
} catch {
	// Variables déjà injectées.
}

if (!process.env.TURSO_DATABASE_URL) {
	throw new Error('TURSO_DATABASE_URL est absent — voir .env.example');
}

const force = process.argv.includes('--force');
const dossier = join(dirname(fileURLToPath(import.meta.url)), 'seed-data');

const client = createClient({
	url: process.env.TURSO_DATABASE_URL,
	authToken: process.env.TURSO_AUTH_TOKEN || undefined
});
const db = drizzle(client);

for (const fichier of readdirSync(dossier).filter((f) => f.endsWith('.json'))) {
	const data: EvaluationSeed = JSON.parse(readFileSync(join(dossier, fichier), 'utf8'));

	const [existante] = await db
		.select({ id: evaluations.id })
		.from(evaluations)
		.where(eq(evaluations.slug, data.slug));

	if (existante) {
		const [{ n }] = await db
			.select({ n: count() })
			.from(tentatives)
			.where(eq(tentatives.evaluationId, existante.id));

		// Supprimer l'évaluation supprimerait les tentatives en cascade : on ne
		// le fait pas sans y avoir été explicitement autorisé.
		if (n > 0 && !force) {
			console.log(
				`~ ${data.slug} : ignorée, ${n} tentative(s) enregistrée(s) (--force pour écraser)`
			);
			continue;
		}
		await db.delete(evaluations).where(eq(evaluations.id, existante.id));
		console.log(
			`- ${data.slug} : ancienne version supprimée${n > 0 ? ` (${n} tentative(s) perdue(s))` : ''}`
		);
	}

	await db.transaction(async (tx) => {
		const [evaluation] = await tx
			.insert(evaluations)
			.values({
				titre: data.titre,
				slug: data.slug,
				dureeMinutes: data.dureeMinutes,
				description: `${data.questions.length} questions à choix multiples · ${data.dureeMinutes} minutes`,
				consignes: data.consignes,
				actif: true
			})
			.returning({ id: evaluations.id });

		for (const q of data.questions) {
			const [question] = await tx
				.insert(questions)
				.values({
					evaluationId: evaluation.id,
					texte: q.texte,
					section: q.section,
					ordre: q.ordre
				})
				.returning({ id: questions.id });

			await tx.insert(choix).values(
				q.choix.map((c) => ({
					questionId: question.id,
					texte: c.texte,
					estCorrect: c.estCorrect,
					ordre: c.ordre
				}))
			);
		}
	});

	const sections = new Set(data.questions.map((q) => q.section)).size;
	console.log(
		`+ ${data.slug} : ${data.questions.length} questions, ${sections} sections, ${data.dureeMinutes} min`
	);
}

console.log('Seed terminé.');
