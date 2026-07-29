import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { env } from '$env/dynamic/private';
import * as schema from './schema';

if (!env.TURSO_DATABASE_URL) {
	throw new Error('TURSO_DATABASE_URL est absent — voir .env.example');
}

const client = createClient({
	url: env.TURSO_DATABASE_URL,
	// Inutile en local (`file:local.db`), requis sur Turso.
	authToken: env.TURSO_AUTH_TOKEN || undefined
});

export const db = drizzle(client, { schema });
