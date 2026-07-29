<script lang="ts">
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
	<title>Mon compte — Administration</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="mx-auto max-w-lg px-6 py-10">
	<a href="/admin" class="text-sm text-neutral-500 hover:text-kt-encre">← Retour aux résultats</a>
	<h1 class="mt-2 font-titre text-2xl font-bold uppercase">Mon compte</h1>

	<div class="mt-6 rounded-2xl border border-neutral-200 bg-white p-6">
		<h2 class="font-titre text-sm font-bold tracking-wide uppercase">Changer le mot de passe</h2>
		<p class="mt-2 text-sm text-neutral-600">
			Le nouveau mot de passe est enregistré haché en base. Toutes les autres sessions ouvertes
			seront déconnectées.
		</p>

		{#if form?.succes}
			<p
				role="status"
				class="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
			>
				Mot de passe modifié.
			</p>
		{/if}

		<form method="POST" class="mt-5 space-y-4">
			<div>
				<label for="actuel" class="block text-sm font-medium">Mot de passe actuel</label>
				<input
					id="actuel"
					name="actuel"
					type="password"
					required
					autocomplete="current-password"
					class="mt-1.5 w-full rounded-xl border-neutral-300 focus:border-kt-magenta focus:ring-kt-magenta"
				/>
			</div>
			<div>
				<label for="nouveau" class="block text-sm font-medium">Nouveau mot de passe</label>
				<input
					id="nouveau"
					name="nouveau"
					type="password"
					required
					minlength="8"
					autocomplete="new-password"
					aria-describedby="aide-nouveau"
					class="mt-1.5 w-full rounded-xl border-neutral-300 focus:border-kt-magenta focus:ring-kt-magenta"
				/>
				<p id="aide-nouveau" class="mt-1.5 text-xs text-neutral-500">
					8 caractères minimum, dont au moins un chiffre ou un caractère spécial.
				</p>
			</div>
			<div>
				<label for="confirmation" class="block text-sm font-medium">Confirmer</label>
				<input
					id="confirmation"
					name="confirmation"
					type="password"
					required
					minlength="8"
					autocomplete="new-password"
					class="mt-1.5 w-full rounded-xl border-neutral-300 focus:border-kt-magenta focus:ring-kt-magenta"
				/>
			</div>

			{#if form?.message}
				<p role="alert" class="text-sm font-medium text-red-600">{form.message}</p>
			{/if}

			<button
				type="submit"
				class="w-full rounded-xl degrade-kt px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
			>
				Enregistrer
			</button>
		</form>
	</div>

	<p class="mt-4 text-xs text-neutral-500">
		L'identifiant de connexion reste défini par la variable d'environnement
		<code class="font-mono">ADMIN_UTILISATEUR</code>.
	</p>
</main>
