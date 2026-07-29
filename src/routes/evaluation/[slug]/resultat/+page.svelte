<script lang="ts">
	import logo from '$lib/assets/logo-kore-teck.png';
	import { enregistrerTentative, tentativePour } from '$lib/tentatives-locales';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// La carte d'accueil doit passer en « Terminé ».
	$effect(() => {
		const locale = tentativePour(data.slug);
		if (locale && !locale.terminee) {
			enregistrerTentative({ ...locale, terminee: true });
		}
	});

	const note = $derived(data.note.toFixed(1).replace('.', ',').replace(',0', ''));
</script>

<svelte:head>
	<title>Résultat — {data.titre}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="min-h-screen bg-white">
	<header class="border-b border-neutral-200">
		<div class="mx-auto flex max-w-3xl items-center px-6 py-5">
			<img src={logo} alt="Kore-Teck Academy" width="480" height="147" class="h-11 w-auto" />
		</div>
	</header>

	<main class="mx-auto max-w-3xl px-6 py-12">
		<p class="text-sm text-neutral-500">{data.titre}</p>
		<h1 class="mt-1 font-titre text-3xl font-bold uppercase">{data.nomEtudiant}</h1>

		<div class="mt-8 rounded-2xl degrade-kt p-px">
			<div class="rounded-[calc(1rem-1px)] bg-white px-6 py-8 text-center">
				<p class="text-sm text-neutral-500">Note finale</p>
				<p class="mt-1 texte-degrade-kt font-titre text-6xl font-bold">
					{note}<span class="text-3xl">/20</span>
				</p>
				<p class="mt-3 text-sm text-neutral-600">
					{data.justes} bonnes réponses sur {data.total}
				</p>
			</div>
		</div>

		{#if data.horsDelai}
			<p
				class="mt-4 rounded-xl border border-kt-orange/40 bg-kt-orange/5 px-4 py-3 text-sm text-neutral-800"
			>
				Copie remise après la fin du temps imparti. Elle a été corrigée normalement, mais le
				dépassement est enregistré.
			</p>
		{/if}

		{#if data.erreurs.length === 0}
			<p class="mt-10 rounded-2xl border border-neutral-200 p-8 text-center text-neutral-600">
				Aucune erreur. Sans faute sur l'ensemble de l'épreuve.
			</p>
		{:else}
			<h2 class="mt-12 font-titre text-lg font-bold uppercase">
				À revoir ({data.erreurs.length})
			</h2>
			<ul class="mt-5 space-y-4">
				{#each data.erreurs as erreur (erreur.id)}
					<li class="rounded-2xl border border-neutral-200 p-5">
						{#if erreur.section}
							<p class="text-xs text-neutral-400">{erreur.section}</p>
						{/if}
						<p class="mt-1 font-medium">
							<span class="text-neutral-400">{erreur.ordre}.</span>
							{erreur.texte}
						</p>
						<dl class="mt-3 space-y-1.5 text-sm">
							<div class="flex gap-2">
								<dt class="shrink-0 text-neutral-500">Votre réponse</dt>
								<dd class="text-red-600">
									{erreur.reponseDonnee ?? 'Aucune réponse'}
								</dd>
							</div>
							<div class="flex gap-2">
								<dt class="shrink-0 text-neutral-500">Bonne réponse</dt>
								<dd class="font-medium text-green-700">{erreur.bonneReponse}</dd>
							</div>
						</dl>
					</li>
				{/each}
			</ul>
		{/if}

		<a
			href="/"
			class="mt-10 inline-block rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-medium transition hover:bg-neutral-50"
		>
			Retour aux évaluations
		</a>
	</main>
</div>
