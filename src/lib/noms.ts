/**
 * Nom affichable : espaces normalisés, sans espaces parasites.
 * « 	jean   DUPONT  » → « jean DUPONT »
 */
export function nettoyerNom(brut: string): string {
	return brut.replace(/\s+/g, ' ').trim();
}

/**
 * Clé de comparaison pour l'anti double-passage : minuscules, sans accents,
 * sans ponctuation d'espacement. « Jean-Éric  DUPONT » → « jean-eric dupont ».
 *
 * Reste contournable par un étudiant déterminé (ajouter un second prénom,
 * inverser nom et prénom) — c'est la limite assumée d'un dispositif sans
 * compte, signalée au §4 du plan.
 */
export function normaliserNom(brut: string): string {
	return nettoyerNom(brut)
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '') // marques diacritiques combinantes
		.toLowerCase();
}

/** Un nom complet plausible : au moins deux mots d'au moins deux lettres. */
export function nomEstValide(brut: string): boolean {
	const mots = nettoyerNom(brut).split(' ');
	return mots.length >= 2 && mots.every((m) => m.length >= 2) && nettoyerNom(brut).length <= 120;
}
