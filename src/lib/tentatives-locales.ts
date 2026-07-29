import { browser } from '$app/environment';

/**
 * Trace locale des passages, pour retrouver une tentative après un
 * rechargement et griser les épreuves déjà faites sur la page d'accueil.
 *
 * Le serveur reste la seule source de vérité (§4 du plan) : vider le
 * localStorage ne débloque pas une seconde tentative, le contrôle
 * `evaluation_id + nom_etudiant` s'y oppose.
 */
export type TentativeLocale = {
	slug: string;
	token: string;
	terminee: boolean;
};

const CLE = 'kt-tentatives';

export function lireTentatives(): TentativeLocale[] {
	if (!browser) return [];
	try {
		const brut = localStorage.getItem(CLE);
		return brut ? (JSON.parse(brut) as TentativeLocale[]) : [];
	} catch {
		// Stockage indisponible (navigation privée) ou JSON corrompu.
		return [];
	}
}

export function tentativePour(slug: string): TentativeLocale | undefined {
	return lireTentatives().find((t) => t.slug === slug);
}

export function enregistrerTentative(tentative: TentativeLocale): void {
	if (!browser) return;
	const autres = lireTentatives().filter((t) => t.slug !== tentative.slug);
	try {
		localStorage.setItem(CLE, JSON.stringify([...autres, tentative]));
	} catch {
		// Sans stockage, la reprise après rechargement est perdue — pas bloquant.
	}
}
