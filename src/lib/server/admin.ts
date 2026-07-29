import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '$env/dynamic/private';

export const COOKIE_ADMIN = 'kt_admin';

/**
 * Identifiants de l'espace administrateur.
 *
 * Les valeurs par défaut (`admin` / `admin`) ne conviennent qu'au
 * développement : cette page expose les noms et les notes des étudiants.
 * Définir ADMIN_UTILISATEUR, ADMIN_MOT_DE_PASSE et ADMIN_SECRET dans les
 * variables d'environnement avant tout déploiement.
 */
const UTILISATEUR = env.ADMIN_UTILISATEUR || 'admin';
const MOT_DE_PASSE = env.ADMIN_MOT_DE_PASSE || 'admin';
const SECRET = env.ADMIN_SECRET || 'kore-teck-secret-de-developpement';

/** Vrai si l'installation tourne encore sur les identifiants par défaut. */
export const identifiantsParDefaut =
	!env.ADMIN_UTILISATEUR || !env.ADMIN_MOT_DE_PASSE || !env.ADMIN_SECRET;

/** Comparaison à temps constant, insensible à la différence de longueur. */
function egalite(a: string, b: string): boolean {
	const ha = createHash('sha256').update(a).digest();
	const hb = createHash('sha256').update(b).digest();
	return timingSafeEqual(ha, hb);
}

export function identifiantsValides(utilisateur: string, motDePasse: string): boolean {
	// Les deux comparaisons sont toujours évaluées : pas de court-circuit qui
	// révélerait par le temps de réponse si le nom d'utilisateur est bon.
	const nomOk = egalite(utilisateur, UTILISATEUR);
	const passeOk = egalite(motDePasse, MOT_DE_PASSE);
	return nomOk && passeOk;
}

/**
 * Jeton de session sans état : un HMAC des identifiants courants. Changer le
 * mot de passe invalide donc automatiquement les sessions ouvertes.
 */
export function jetonSession(): string {
	return createHmac('sha256', SECRET).update(`${UTILISATEUR}|${MOT_DE_PASSE}`).digest('hex');
}

export function sessionValide(jeton: string | undefined): boolean {
	return Boolean(jeton) && egalite(jeton!, jetonSession());
}
