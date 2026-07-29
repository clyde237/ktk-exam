<script lang="ts">
	import { enhance } from '$app/forms';
	import Chronometre from '$lib/components/Chronometre.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// L'identifiant relie le bouton d'envoi, placé hors du formulaire dans la
	// barre fixe, au formulaire lui-même.
	const ID_FORMULAIRE = 'formulaire-epreuve';

	let formulaire = $state<HTMLFormElement>();
	let envoi = $state(false);
	let reponses = $state<Record<number, number>>({});

	const repondues = $derived(Object.keys(reponses).length);
	const total = $derived(data.questions.length);
	const complet = $derived(repondues === total);

	function soumettreMaintenant() {
		if (!envoi) formulaire?.requestSubmit();
	}

	// Regroupe les questions par section, en conservant l'ordre du sujet.
	const sections = $derived.by(() => {
		const groupes: { titre: string | null; questions: PageData['questions'] }[] = [];
		for (const q of data.questions) {
			const dernier = groupes.at(-1);
			if (dernier && dernier.titre === q.section) dernier.questions.push(q);
			else groupes.push({ titre: q.section, questions: [q] });
		}
		return groupes;
	});
</script>

<svelte:head>
	<title>{data.titre} — Kore-Teck Academy</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="min-h-screen bg-white pb-32">
	<header class="sticky top-0 z-10 border-b border-neutral-200 bg-white/95 backdrop-blur">
		<div class="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-3">
			<div class="min-w-0">
				<h1 class="truncate font-titre text-base font-bold uppercase">{data.titre}</h1>
				<p class="truncate text-xs text-neutral-500">{data.nomEtudiant}</p>
			</div>
			<Chronometre
				secondesInitiales={data.secondesRestantes}
				dureeMinutes={data.dureeMinutes}
				onExpiration={soumettreMaintenant}
			/>
		</div>
	</header>

	<form
		bind:this={formulaire}
		id={ID_FORMULAIRE}
		method="POST"
		action="?/soumettre"
		class="mx-auto max-w-3xl px-6"
		use:enhance={() => {
			envoi = true;
			return async ({ update }) => {
				await update();
				envoi = false;
			};
		}}
	>
		{#each sections as section (section.titre ?? section.questions[0].id)}
			{#if section.titre}
				<h2 class="mt-10 font-titre text-sm font-bold tracking-wide text-kt-violet uppercase">
					{section.titre}
				</h2>
			{/if}

			{#each section.questions as question (question.id)}
				<fieldset class="mt-6 rounded-2xl border border-neutral-200 p-5">
					<legend class="px-1 text-sm font-medium text-neutral-500">
						Question {question.ordre}
					</legend>
					<p class="font-medium">{question.texte}</p>

					<div class="mt-4 space-y-2">
						{#each question.choix as option (option.id)}
							<label
								class="flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition {reponses[
									question.id
								] === option.id
									? 'border-kt-magenta bg-kt-magenta/5'
									: 'border-neutral-200 hover:bg-neutral-50'}"
							>
								<input
									type="radio"
									name="q_{question.id}"
									value={option.id}
									bind:group={reponses[question.id]}
									class="mt-0.5 text-kt-magenta focus:ring-kt-magenta"
								/>
								<span class="text-sm">{option.texte}</span>
							</label>
						{/each}
					</div>
				</fieldset>
			{/each}
		{/each}
	</form>

	<div class="fixed inset-x-0 bottom-0 border-t border-neutral-200 bg-white/95 backdrop-blur">
		<div class="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4">
			<p class="text-sm text-neutral-600">
				<span class="font-titre font-bold text-kt-encre">{repondues}</span> / {total} répondues
				{#if !complet}
					<span class="ml-1 text-neutral-400">— les questions laissées vides comptent faux</span>
				{/if}
			</p>
			<button
				type="submit"
				form={ID_FORMULAIRE}
				disabled={envoi}
				class="shrink-0 rounded-xl degrade-kt px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
			>
				{envoi ? 'Envoi…' : 'Terminer et envoyer'}
			</button>
		</div>
	</div>
</div>
