import { and, asc, eq } from 'drizzle-orm';
import { db } from './db';
import { choix, evaluations, questions, tentatives } from './db/schema';

/** Identifie la tentative en cours auprès du serveur. */
export const COOKIE_TENTATIVE = 'kt_tentative';

export type EtatTentative = Awaited<ReturnType<typeof chargerTentative>>;

/**
 * Charge une tentative et son épreuve à partir du token.
 *
 * Le temps restant est calculé ici, à partir de `demarre_le` stocké en base et
 * de l'heure du serveur : le client ne fait qu'afficher un compte à rebours
 * indicatif (§4 du plan).
 */
export async function chargerTentative(token: string | undefined, slug: string) {
	if (!token) return null;

	const [ligne] = await db
		.select({
			tentativeId: tentatives.id,
			nomEtudiant: tentatives.nomEtudiant,
			demarreLe: tentatives.demarreLe,
			soumisLe: tentatives.soumisLe,
			statut: tentatives.statut,
			note: tentatives.note,
			evaluationId: evaluations.id,
			slug: evaluations.slug,
			titre: evaluations.titre,
			dureeMinutes: evaluations.dureeMinutes
		})
		.from(tentatives)
		.innerJoin(evaluations, eq(evaluations.id, tentatives.evaluationId))
		.where(and(eq(tentatives.token, token), eq(evaluations.slug, slug)));

	if (!ligne) return null;

	const finPrevue = new Date(ligne.demarreLe.getTime() + ligne.dureeMinutes * 60_000);
	const secondesRestantes = Math.max(0, Math.floor((finPrevue.getTime() - Date.now()) / 1000));

	return { ...ligne, finPrevue, secondesRestantes, expiree: secondesRestantes === 0 };
}

/** Questions et choix d'une épreuve, sans jamais exposer `est_correct`. */
export async function chargerQuestions(evaluationId: number) {
	const lignes = await db
		.select({
			questionId: questions.id,
			section: questions.section,
			texte: questions.texte,
			ordre: questions.ordre,
			choixId: choix.id,
			choixTexte: choix.texte,
			choixOrdre: choix.ordre
		})
		.from(questions)
		.innerJoin(choix, eq(choix.questionId, questions.id))
		.where(eq(questions.evaluationId, evaluationId))
		.orderBy(asc(questions.ordre), asc(choix.ordre));

	const parQuestion = new Map<
		number,
		{
			id: number;
			section: string | null;
			texte: string;
			ordre: number;
			choix: { id: number; texte: string }[];
		}
	>();

	for (const l of lignes) {
		let q = parQuestion.get(l.questionId);
		if (!q) {
			q = { id: l.questionId, section: l.section, texte: l.texte, ordre: l.ordre, choix: [] };
			parQuestion.set(l.questionId, q);
		}
		q.choix.push({ id: l.choixId, texte: l.choixTexte });
	}

	return [...parQuestion.values()];
}
