import { defineConfig } from 'drizzle-kit';

// drizzle-kit tourne hors de SvelteKit : on charge `.env` à la main.
try {
	process.loadEnvFile('.env');
} catch {
	// Pas de .env (CI, ou variables déjà injectées) — on continue.
}

if (!process.env.TURSO_DATABASE_URL) {
	throw new Error('TURSO_DATABASE_URL est absent — voir .env.example');
}

export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	out: './drizzle',
	dialect: 'turso',
	dbCredentials: {
		url: process.env.TURSO_DATABASE_URL,
		authToken: process.env.TURSO_AUTH_TOKEN || undefined
	},
	strict: true,
	verbose: true
});
