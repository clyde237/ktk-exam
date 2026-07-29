<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function pourcent(taux: number | null) {
		return taux === null ? '—' : `${Math.round(taux * 100)} %`;
	}

	// Vert au-dessus de 70 %, ambre entre 40 et 70, rouge en dessous.
	function couleur(taux: number | null) {
		if (taux === null) return 'bg-neutral-300';
		if (taux >= 0.7) return 'bg-green-600';
		if (taux >= 0.4) return 'bg-amber-500';
		return 'bg-red-600';
	}
</script>

<svelte:head>
	<title>{data.epreuve.titre} — Administration</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="mx-auto max-w-4xl px-6 py-10">
	<a href="/admin" class="text-sm text-neutral-500 hover:text-kt-encre">← Retour aux résultats</a>
	<h1 class="mt-2 font-titre text-2xl font-bold uppercase">{data.epreuve.titre}</h1>
	<p class="mt-1 text-sm text-neutral-500">
		{data.questions.length} questions · {data.nbRendues} copie(s) rendue(s)
	</p>

	{#if data.nbRendues === 0}
		<p
			class="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-neutral-500"
		>
			Aucune copie rendue : les statistiques apparaîtront après le premier passage.
		</p>
	{:else}
		<section class="mt-8 rounded-2xl border border-neutral-200 bg-white p-5">
			<h2 class="font-titre text-sm font-bold tracking-wide uppercase">Les plus ratées</h2>
			<ol class="mt-3 space-y-2 text-sm">
				{#each data.plusRatees as q (q.id)}
					<li class="flex items-baseline gap-3">
						<span
							class="w-12 shrink-0 font-titre font-bold {q.taux !== null && q.taux < 0.4
								? 'text-red-600'
								: 'text-amber-600'}"
						>
							{pourcent(q.taux)}
						</span>
						<span class="text-neutral-700">
							<span class="text-neutral-400">{q.ordre}.</span>
							{q.texte}
						</span>
					</li>
				{/each}
			</ol>
		</section>

		<h2 class="mt-10 font-titre text-lg font-bold uppercase">Détail par question</h2>
		<ul class="mt-4 space-y-3">
			{#each data.questions as q (q.id)}
				<li class="rounded-2xl border border-neutral-200 bg-white p-5">
					{#if q.section}
						<p class="text-xs text-neutral-400">{q.section}</p>
					{/if}
					<div class="mt-1 flex items-start justify-between gap-4">
						<p class="font-medium">
							<span class="text-neutral-400">{q.ordre}.</span>
							{q.texte}
						</p>
						<span class="shrink-0 font-titre text-lg font-bold">{pourcent(q.taux)}</span>
					</div>

					<div class="mt-3 h-2 overflow-hidden rounded-full bg-neutral-200">
						<div
							class="h-full rounded-full {couleur(q.taux)}"
							style="width: {(q.taux ?? 0) * 100}%"
						></div>
					</div>
					<p class="mt-2 text-xs text-neutral-500">
						{q.nbJustes} réussite(s) sur {data.nbRendues}
						{#if q.nbSansReponse > 0}
							· {q.nbSansReponse} sans réponse
						{/if}
					</p>

					<ul class="mt-4 space-y-1.5 text-sm">
						{#each q.choix as option (option.id)}
							<li class="flex items-center gap-3">
								<span
									class="w-10 shrink-0 text-right tabular-nums {option.estCorrect
										? 'font-semibold text-green-700'
										: 'text-neutral-500'}"
								>
									{option.nbChoisi}
								</span>
								<span class="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-neutral-100">
									<span
										class="block h-full rounded-full {option.estCorrect
											? 'bg-green-600'
											: 'bg-neutral-400'}"
										style="width: {data.nbRendues ? (option.nbChoisi / data.nbRendues) * 100 : 0}%"
									></span>
								</span>
								<span class={option.estCorrect ? 'font-medium text-green-800' : 'text-neutral-600'}>
									{option.texte}
									{#if option.estCorrect}
										<span class="ml-1 text-xs text-green-700">(bonne réponse)</span>
									{/if}
								</span>
							</li>
						{/each}
					</ul>
				</li>
			{/each}
		</ul>
	{/if}
</main>
