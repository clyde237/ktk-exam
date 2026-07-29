import { fail } from '@sveltejs/kit';
import { dev } from '$app/environment';
import {
	COOKIE_ADMIN,
	changerMotDePasse,
	jetonSession,
	motDePasseAcceptable,
	motDePasseValide
} from '$lib/server/admin';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const actuel = String(data.get('actuel') ?? '');
		const nouveau = String(data.get('nouveau') ?? '');
		const confirmation = String(data.get('confirmation') ?? '');

		if (!(await motDePasseValide(actuel))) {
			return fail(401, { message: 'Le mot de passe actuel est incorrect.' });
		}
		if (nouveau !== confirmation) {
			return fail(400, { message: 'Les deux nouveaux mots de passe ne correspondent pas.' });
		}
		const probleme = motDePasseAcceptable(nouveau);
		if (probleme) return fail(400, { message: probleme });

		if (await motDePasseValide(nouveau)) {
			return fail(400, { message: 'Le nouveau mot de passe est identique à l’actuel.' });
		}

		// Fait tourner le sel de session : toutes les sessions ouvertes tombent,
		// y compris celle-ci. On la rétablit aussitôt pour ne pas éjecter
		// l'administrateur qui vient de faire le changement.
		await changerMotDePasse(nouveau);
		cookies.set(COOKIE_ADMIN, await jetonSession(), {
			path: '/',
			httpOnly: true,
			sameSite: 'strict',
			secure: !dev,
			maxAge: 60 * 60 * 8
		});

		return { succes: true };
	}
};
