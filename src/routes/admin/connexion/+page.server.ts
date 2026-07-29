import { fail, redirect } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { COOKIE_ADMIN, identifiantsValides, jetonSession } from '$lib/server/admin';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const utilisateur = String(data.get('utilisateur') ?? '');
		const motDePasse = String(data.get('motDePasse') ?? '');

		if (!(await identifiantsValides(utilisateur, motDePasse))) {
			// Message volontairement identique pour les deux champs : ne pas
			// indiquer lequel est faux.
			return fail(401, { message: 'Identifiants incorrects.' });
		}

		cookies.set(COOKIE_ADMIN, await jetonSession(), {
			path: '/',
			httpOnly: true,
			sameSite: 'strict',
			secure: !dev,
			maxAge: 60 * 60 * 8
		});

		redirect(303, '/admin');
	}
};
