/** Arrondit au demi-point le plus proche : 15,38 → 15,5. */
const auDemiPoint = (n: number) => Math.round(n * 2) / 2;

/**
 * Note sur 20, arrondie au demi-point.
 *
 * Les barèmes bruts des épreuves diffèrent (39 questions × 0,5 = 19,5 pour
 * Word, 31 × 0,5 = 15,5 pour PowerPoint). On ramène proportionnellement sur 20
 * pour que les deux épreuves soient comparables et qu'un sans-faute vaille bien
 * 20/20 — un barème brut plafonnerait PowerPoint à 15,5.
 *
 * Pour repasser au barème brut (0,5 point par question), remplacer le corps
 * par `auDemiPoint(bonnesReponses * 0.5)`.
 */
export function calculerNote(bonnesReponses: number, totalQuestions: number): number {
	if (totalQuestions <= 0) return 0;
	return auDemiPoint((bonnesReponses / totalQuestions) * 20);
}
