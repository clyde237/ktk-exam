<script lang="ts">
	import logo from '$lib/assets/logo-kore-teck.png';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
	<title>Connexion — Espace administrateur</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-neutral-50 px-6">
	<div class="w-full max-w-sm">
		<img src={logo} alt="Kore-Teck Academy" width="480" height="147" class="mx-auto h-10 w-auto" />

		<div class="mt-8 rounded-2xl degrade-kt p-px">
			<div class="rounded-[calc(1rem-1px)] bg-white p-8">
				<h1 class="font-titre text-xl font-bold uppercase">Espace administrateur</h1>
				<p class="mt-1 text-sm text-neutral-500">Réservé au formateur.</p>

				<form method="POST" class="mt-6 space-y-4">
					<div>
						<label for="utilisateur" class="block text-sm font-medium">Identifiant</label>
						<input
							id="utilisateur"
							name="utilisateur"
							type="text"
							required
							autocomplete="username"
							class="mt-1.5 w-full rounded-xl border-neutral-300 focus:border-kt-magenta focus:ring-kt-magenta"
						/>
					</div>
					<div>
						<label for="motDePasse" class="block text-sm font-medium">Mot de passe</label>
						<input
							id="motDePasse"
							name="motDePasse"
							type="password"
							required
							autocomplete="current-password"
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
						Se connecter
					</button>
				</form>
			</div>
		</div>

		<a href="/" class="mt-6 block text-center text-sm text-neutral-500 hover:text-kt-encre">
			Retour au site
		</a>
	</div>
</div>
