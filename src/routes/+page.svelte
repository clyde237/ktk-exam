<script lang="ts">
	import logo from '$lib/assets/logo-kore-teck.png';
	import CarteEvaluation from '$lib/components/CarteEvaluation.svelte';
	import ModalModalites from '$lib/components/ModalModalites.svelte';
	import { lireTentatives } from '$lib/tentatives-locales';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// Le localStorage n'existe pas au rendu serveur : la liste se remplit à
	// l'hydratation, les cartes passent alors en « Terminé ».
	let terminees = $state<Set<string>>(new Set());
	$effect(() => {
		terminees = new Set(
			lireTentatives()
				.filter((t) => t.terminee)
				.map((t) => t.slug)
		);
	});

	let selection = $state<PageData['evaluations'][number] | null>(null);
</script>

<svelte:head>
	<title>Évaluations — Kore-Teck Academy</title>
	<meta name="description" content="Plateforme d'évaluation de Kore-Teck Academy." />
</svelte:head>

<div class="min-h-screen bg-white">
	<header class="border-b border-neutral-200">
		<div class="mx-auto flex max-w-5xl items-center px-6 py-5">
			<img
				src={logo}
				alt="Kore-Teck Academy"
				width="480"
				height="147"
				class="h-11 w-auto"
				fetchpriority="high"
			/>
		</div>
	</header>

	<main class="mx-auto max-w-5xl px-6 py-12">
		<h1 class="font-titre text-3xl font-bold uppercase sm:text-4xl">Évaluations disponibles</h1>
		<p class="mt-3 max-w-2xl text-neutral-600">
			Chaque épreuve se passe <strong class="font-semibold text-kt-encre">une seule fois</strong> et est
			chronométrée. Choisissez une évaluation pour consulter ses modalités avant de commencer.
		</p>

		{#if data.evaluations.length === 0}
			<p
				class="mt-10 rounded-2xl border border-dashed border-neutral-300 p-10 text-center text-neutral-500"
			>
				Aucune évaluation n'est ouverte pour le moment.
			</p>
		{:else}
			<ul class="mt-10 grid gap-5 sm:grid-cols-2">
				{#each data.evaluations as evaluation (evaluation.id)}
					<li>
						<CarteEvaluation
							titre={evaluation.titre}
							description={evaluation.description}
							dureeMinutes={evaluation.dureeMinutes}
							nbQuestions={evaluation.nbQuestions}
							terminee={terminees.has(evaluation.slug)}
							onSelectionner={() => (selection = evaluation)}
						/>
					</li>
				{/each}
			</ul>
		{/if}
	</main>
</div>

{#if selection}
	<ModalModalites
		slug={selection.slug}
		titre={selection.titre}
		consignes={selection.consignes}
		dureeMinutes={selection.dureeMinutes}
		nbQuestions={selection.nbQuestions}
		onFermer={() => (selection = null)}
	/>
{/if}
