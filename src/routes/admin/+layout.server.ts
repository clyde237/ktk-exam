import { redirect } from '@sveltejs/kit';
import { COOKIE_ADMIN, identifiantsParDefaut, sessionValide } from '$lib/server/admin';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ cookies, url }) => {
	const connecte = sessionValide(cookies.get(COOKIE_ADMIN));

	// La page de connexion est le seul point d'entrée ouvert.
	if (!connecte && url.pathname !== '/admin/connexion') {
		redirect(303, '/admin/connexion');
	}
	// Déjà connecté : inutile de repasser par le formulaire.
	if (connecte && url.pathname === '/admin/connexion') {
		redirect(303, '/admin');
	}

	return { connecte, identifiantsParDefaut };
};
