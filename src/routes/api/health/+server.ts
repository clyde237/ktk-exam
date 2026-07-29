import { json } from '@sveltejs/kit';
import { sql } from 'drizzle-orm';
import { db } from '$lib/server/db';
import type { RequestHandler } from './$types';

// Sert à valider la chaîne complète (Vercel → Turso) dès le déploiement initial.
export const GET: RequestHandler = async () => {
	try {
		await db.run(sql`select 1`);
		return json({ status: 'ok', db: 'up' });
	} catch (error) {
		console.error('[health] connexion Turso impossible', error);
		return json({ status: 'error', db: 'down' }, { status: 503 });
	}
};
