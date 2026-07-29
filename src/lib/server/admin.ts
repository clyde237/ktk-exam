import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { eq } from 'drizzle-orm';
import { env } from '$env/dynamic/private';
import { db } from './db';
import { parametres } from './db/schema';

const scryptAsync = promisify(scrypt) as (
	motDePasse: string,
	sel: Buffer,
	longueur: number
) => Promise<Buffer>;

export const COOKIE_ADMIN = 'kt_admin';

const CLE_MOT_DE_PASSE = 'admin_mot_de_passe';
const CLE_SEL_SESSION = 'admin_sel_session';

/**
 * Identifiants de l'espace administrateur.
 *
 * Le mot de passe peut venir de trois endroits, dans cet ordre : celui défini
 * depuis l'interface (stocké haché en base), puis ADMIN_MOT_DE_PASSE, puis
 * `admin` en dernier recours. Les deux derniers ne conviennent qu'au
 * développement : cette page expose les noms et les notes des étudiants.
 */
const UTILISATEUR = env.ADMIN_UTILISATEUR || 'admin';
const MOT_DE_PASSE_ENV = env.ADMIN_MOT_DE_PASSE || 'admin';
const SECRET = env.ADMIN_SECRET || 'kore-teck-secret-de-developpement';

/** Comparaison à temps constant, insensible à la différence de longueur. */
function egalite(a: string, b: string): boolean {
	const ha = createHash('sha256').update(a).digest();
	const hb = createHash('sha256').update(b).digest();
	return timingSafeEqual(ha, hb);
}

async function lireParametre(cle: string): Promise<string | null> {
	const [ligne] = await db
		.select({ valeur: parametres.valeur })
		.from(parametres)
		.where(eq(parametres.cle, cle));
	return ligne?.valeur ?? null;
}

async function ecrireParametre(cle: string, valeur: string): Promise<void> {
	await db
		.insert(parametres)
		.values({ cle, valeur, misAJourLe: new Date() })
		.onConflictDoUpdate({ target: parametres.cle, set: { valeur, misAJourLe: new Date() } });
}

// --- Hachage du mot de passe ------------------------------------------------

async function hacher(motDePasse: string): Promise<string> {
	const sel = randomBytes(16);
	const cle = await scryptAsync(motDePasse, sel, 64);
	return `scrypt$${sel.toString('hex')}$${cle.toString('hex')}`;
}

async function verifierHachage(motDePasse: string, stocke: string): Promise<boolean> {
	const [algo, selHex, cleHex] = stocke.split('$');
	if (algo !== 'scrypt' || !selHex || !cleHex) return false;
	const attendu = Buffer.from(cleHex, 'hex');
	const calcule = await scryptAsync(motDePasse, Buffer.from(selHex, 'hex'), attendu.length);
	return timingSafeEqual(calcule, attendu);
}

// --- Identifiants -----------------------------------------------------------

/** Vrai tant qu'aucun mot de passe n'a été défini et qu'aucune variable ne l'a remplacé. */
export async function configurationParDefaut(): Promise<boolean> {
	if (await lireParametre(CLE_MOT_DE_PASSE)) return !env.ADMIN_SECRET;
	return !env.ADMIN_UTILISATEUR || !env.ADMIN_MOT_DE_PASSE || !env.ADMIN_SECRET;
}

export async function motDePasseValide(motDePasse: string): Promise<boolean> {
	const stocke = await lireParametre(CLE_MOT_DE_PASSE);
	return stocke ? verifierHachage(motDePasse, stocke) : egalite(motDePasse, MOT_DE_PASSE_ENV);
}

export async function identifiantsValides(
	utilisateur: string,
	motDePasse: string
): Promise<boolean> {
	// Les deux vérifications sont toujours évaluées : pas de court-circuit qui
	// révélerait par le temps de réponse si l'identifiant est bon.
	const nomOk = egalite(utilisateur, UTILISATEUR);
	const passeOk = await motDePasseValide(motDePasse);
	return nomOk && passeOk;
}

// --- Session ----------------------------------------------------------------

/**
 * Le jeton dérive d'un sel stocké en base. Le faire tourner au changement de
 * mot de passe déconnecte partout ailleurs.
 */
async function selSession(): Promise<string> {
	const existant = await lireParametre(CLE_SEL_SESSION);
	if (existant) return existant;
	const nouveau = randomBytes(32).toString('hex');
	await ecrireParametre(CLE_SEL_SESSION, nouveau);
	return nouveau;
}

export async function jetonSession(): Promise<string> {
	return createHmac('sha256', SECRET)
		.update(`${UTILISATEUR}|${await selSession()}`)
		.digest('hex');
}

export async function sessionValide(jeton: string | undefined): Promise<boolean> {
	if (!jeton) return false;
	return egalite(jeton, await jetonSession());
}

/** Enregistre un nouveau mot de passe et invalide toutes les sessions ouvertes. */
export async function changerMotDePasse(nouveau: string): Promise<void> {
	await ecrireParametre(CLE_MOT_DE_PASSE, await hacher(nouveau));
	await ecrireParametre(CLE_SEL_SESSION, randomBytes(32).toString('hex'));
}

/** Contraintes minimales, volontairement modestes pour un usage interne. */
export function motDePasseAcceptable(motDePasse: string): string | null {
	if (motDePasse.length < 8) return 'Le mot de passe doit faire au moins 8 caractères.';
	if (motDePasse.length > 200) return 'Le mot de passe est trop long.';
	if (!/[^a-zA-Z]/.test(motDePasse)) {
		return 'Ajoutez au moins un chiffre ou un caractère spécial.';
	}
	return null;
}
