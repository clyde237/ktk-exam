<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const dateFr = new Intl.DateTimeFormat('fr-FR', {
		dateStyle: 'short',
		timeStyle: 'short'
	});

	function note(n: number | null) {
		return n === null ? '—' : n.toFixed(1).replace('.', ',').replace(',0', '');
	}

	function duree(debut: Date, fin: Date | null) {
		if (!fin) return '—';
		const minutes = Math.round((fin.getTime() - debut.getTime()) / 60_000);
		return `${minutes} min`;
	}

	const libelleStatut = {
		en_cours: 'En cours',
		soumis: 'Rendue',
		expire: 'Hors délai'
	} as const;
</script>

<svelte:head>
	<title>Administration — Kore-Teck Academy</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="mx-auto max-w-6xl px-6 py-10">
	<h1 class="font-titre text-2xl font-bold uppercase">Résultats</h1>

	<section class="mt-6 grid gap-4 sm:grid-cols-2">
		{#each data.epreuves as epreuve (epreuve.id)}
			<a
				href="/admin/evaluation/{epreuve.slug}"
				class="block rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-kt-magenta"
			>
				<div class="flex items-start justify-between gap-3">
					<h2 class="font-titre text-base font-bold uppercase">{epreuve.titre}</h2>
					{#if !epreuve.actif}
						<span class="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-500">
							Fermée
						</span>
					{/if}
				</div>
				<p class="mt-1 text-sm text-neutral-500">
					{epreuve.nbQuestions} questions · {epreuve.dureeMinutes} min
				</p>

				<dl class="mt-4 grid grid-cols-4 gap-3 text-center">
					<div>
						<dt class="text-xs text-neutral-500">Rendues</dt>
						<dd class="font-titre text-lg font-bold">{epreuve.nbRendues}</dd>
					</div>
					<div>
						<dt class="text-xs text-neutral-500">Moyenne</dt>
						<dd class="font-titre text-lg font-bold">{note(epreuve.moyenne)}</dd>
					</div>
					<div>
						<dt class="text-xs text-neutral-500">Min</dt>
						<dd class="font-titre text-lg font-bold">{note(epreuve.noteMin)}</dd>
					</div>
					<div>
						<dt class="text-xs text-neutral-500">Max</dt>
						<dd class="font-titre text-lg font-bold">{note(epreuve.noteMax)}</dd>
					</div>
				</dl>

				{#if epreuve.nbEnCours > 0}
					<p class="mt-3 text-xs text-kt-orange">
						{epreuve.nbEnCours} tentative(s) en cours, non comptée(s) dans la moyenne
					</p>
				{/if}
				<p class="mt-3 text-sm font-medium text-kt-violet">Détail par question →</p>
			</a>
		{/each}
	</section>

	<h2 class="mt-12 font-titre text-lg font-bold uppercase">
		Étudiants ({data.copies.length})
	</h2>

	{#if data.copies.length === 0}
		<p
			class="mt-4 rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-neutral-500"
		>
			Aucune tentative enregistrée pour le moment.
		</p>
	{:else}
		<div class="mt-4 overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
			<table class="w-full text-left text-sm">
				<thead class="border-b border-neutral-200 text-xs text-neutral-500 uppercase">
					<tr>
						<th scope="col" class="px-4 py-3 font-medium">Étudiant</th>
						<th scope="col" class="px-4 py-3 font-medium">Épreuve</th>
						<th scope="col" class="px-4 py-3 font-medium">Note</th>
						<th scope="col" class="px-4 py-3 font-medium">Bonnes réponses</th>
						<th scope="col" class="px-4 py-3 font-medium">Durée</th>
						<th scope="col" class="px-4 py-3 font-medium">Rendue le</th>
						<th scope="col" class="px-4 py-3 font-medium">Statut</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-neutral-100">
					{#each data.copies as copie (copie.id)}
						<tr class="hover:bg-neutral-50">
							<td class="px-4 py-3 font-medium whitespace-nowrap">
								<a
									href="/admin/tentative/{copie.id}"
									class="underline decoration-neutral-300 underline-offset-2 hover:decoration-kt-magenta"
								>
									{copie.nomEtudiant}
								</a>
							</td>
							<td class="px-4 py-3 whitespace-nowrap text-neutral-600">{copie.epreuve}</td>
							<td class="px-4 py-3 font-titre font-bold whitespace-nowrap">
								{note(copie.note)}<span class="text-xs font-medium text-neutral-400">/20</span>
							</td>
							<td class="px-4 py-3 whitespace-nowrap text-neutral-600">
								{copie.bonnesReponses ?? '—'}
							</td>
							<td class="px-4 py-3 whitespace-nowrap text-neutral-600">
								{duree(copie.demarreLe, copie.soumisLe)}
							</td>
							<td class="px-4 py-3 whitespace-nowrap text-neutral-600">
								{copie.soumisLe ? dateFr.format(copie.soumisLe) : '—'}
							</td>
							<td class="px-4 py-3 whitespace-nowrap">
								<span
									class="rounded-full px-2.5 py-1 text-xs font-medium {copie.statut === 'soumis'
										? 'bg-green-100 text-green-800'
										: copie.statut === 'expire'
											? 'bg-amber-100 text-amber-800'
											: 'bg-neutral-100 text-neutral-600'}"
								>
									{libelleStatut[copie.statut]}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</main>
