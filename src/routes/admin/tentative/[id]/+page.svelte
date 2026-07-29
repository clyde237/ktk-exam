<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const dateFr = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

	const note = $derived(
		data.copie.note === null ? '—' : data.copie.note.toFixed(1).replace('.', ',').replace(',0', '')
	);

	const duree = $derived(
		data.copie.soumisLe
			? `${Math.round((data.copie.soumisLe.getTime() - data.copie.demarreLe.getTime()) / 60_000)} min`
			: '—'
	);

	// Filtre d'affichage : tout, ou seulement ce qui n'est pas acquis.
	let filtre = $state<'tout' | 'erreurs'>('tout');
	const visibles = $derived(
		filtre === 'tout' ? data.questions : data.questions.filter((q) => !q.juste)
	);
</script>

<svelte:head>
	<title>{data.copie.nomEtudiant} — {data.copie.epreuve}</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="mx-auto max-w-3xl px-6 py-10">
	<a href="/admin" class="text-sm text-neutral-500 hover:text-kt-encre">← Retour aux résultats</a>
	<h1 class="mt-2 font-titre text-2xl font-bold uppercase">{data.copie.nomEtudiant}</h1>
	<p class="mt-1 text-sm text-neutral-500">
		{data.copie.epreuve} · démarrée le {dateFr.format(data.copie.demarreLe)}
		{#if data.copie.soumisLe}
			· rendue le {dateFr.format(data.copie.soumisLe)} en {duree}
		{/if}
	</p>

	<dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
		<div class="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
			<dt class="text-xs text-neutral-500">Note</dt>
			<dd class="font-titre text-2xl font-bold">
				{note}<span class="text-sm font-medium text-neutral-400">/20</span>
			</dd>
		</div>
		<div class="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
			<dt class="text-xs text-neutral-500">Justes</dt>
			<dd class="font-titre text-2xl font-bold text-green-700">{data.nbJustes}</dd>
		</div>
		<div class="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
			<dt class="text-xs text-neutral-500">Fausses</dt>
			<dd class="font-titre text-2xl font-bold text-red-600">{data.nbFausses}</dd>
		</div>
		<div class="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
			<dt class="text-xs text-neutral-500">Sans réponse</dt>
			<dd class="font-titre text-2xl font-bold text-neutral-500">{data.nbSansReponse}</dd>
		</div>
	</dl>

	{#if data.copie.statut === 'en_cours'}
		<p class="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm">
			Copie encore en cours : aucune réponse n'est enregistrée avant la remise.
		</p>
	{:else if data.copie.statut === 'expire'}
		<p class="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
			Copie remise après la fin du temps imparti.
		</p>
	{/if}

	<div class="mt-8 flex items-center justify-between gap-4">
		<h2 class="font-titre text-lg font-bold uppercase">Copie</h2>
		<div class="flex gap-1 rounded-xl border border-neutral-200 bg-white p-1 text-sm">
			<button
				type="button"
				onclick={() => (filtre = 'tout')}
				class="rounded-lg px-3 py-1.5 font-medium transition {filtre === 'tout'
					? 'bg-kt-encre text-white'
					: 'text-neutral-600 hover:bg-neutral-100'}"
			>
				Tout ({data.questions.length})
			</button>
			<button
				type="button"
				onclick={() => (filtre = 'erreurs')}
				class="rounded-lg px-3 py-1.5 font-medium transition {filtre === 'erreurs'
					? 'bg-kt-encre text-white'
					: 'text-neutral-600 hover:bg-neutral-100'}"
			>
				Non acquis ({data.nbFausses + data.nbSansReponse})
			</button>
		</div>
	</div>

	<ul class="mt-4 space-y-3">
		{#each visibles as q (q.id)}
			<li
				class="rounded-2xl border bg-white p-5 {q.juste ? 'border-neutral-200' : 'border-red-200'}"
			>
				{#if q.section}
					<p class="text-xs text-neutral-400">{q.section}</p>
				{/if}
				<div class="mt-1 flex items-start justify-between gap-4">
					<p class="font-medium">
						<span class="text-neutral-400">{q.ordre}.</span>
						{q.texte}
					</p>
					<span
						class="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium {q.juste
							? 'bg-green-100 text-green-800'
							: q.reponseDonnee === null
								? 'bg-neutral-100 text-neutral-600'
								: 'bg-red-100 text-red-800'}"
					>
						{q.juste ? 'Juste' : q.reponseDonnee === null ? 'Sans réponse' : 'Faux'}
					</span>
				</div>

				<ul class="mt-4 space-y-1.5 text-sm">
					{#each q.options as option (option.id)}
						<li
							class="flex items-start gap-2.5 rounded-xl px-3 py-2 {option.choisi &&
							option.estCorrect
								? 'bg-green-50'
								: option.choisi
									? 'bg-red-50'
									: option.estCorrect
										? 'bg-green-50/50'
										: ''}"
						>
							<span aria-hidden="true" class="w-4 shrink-0 text-center">
								{#if option.choisi && option.estCorrect}
									<span class="text-green-700">✓</span>
								{:else if option.choisi}
									<span class="text-red-600">✗</span>
								{:else if option.estCorrect}
									<span class="text-green-600">·</span>
								{/if}
							</span>
							<span
								class={option.estCorrect
									? 'font-medium text-green-800'
									: option.choisi
										? 'text-red-700'
										: 'text-neutral-600'}
							>
								{option.texte}
								{#if option.choisi}
									<span class="ml-1 text-xs text-neutral-500">— sa réponse</span>
								{/if}
								{#if option.estCorrect && !option.choisi}
									<span class="ml-1 text-xs text-green-700">— bonne réponse</span>
								{/if}
							</span>
						</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ul>

	{#if visibles.length === 0}
		<p class="mt-4 rounded-2xl border border-neutral-200 bg-white p-8 text-center text-neutral-600">
			Aucune question non acquise : sans faute sur l'ensemble de l'épreuve.
		</p>
	{/if}
</main>
