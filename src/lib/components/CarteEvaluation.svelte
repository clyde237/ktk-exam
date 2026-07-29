<script lang="ts">
	import MarqueKt from './MarqueKt.svelte';

	type Props = {
		titre: string;
		description: string | null;
		dureeMinutes: number;
		nbQuestions: number;
		terminee?: boolean;
		/** Fourni à partir de la phase 4 : ouvre le modal des modalités. */
		onSelectionner?: () => void;
	};

	let {
		titre,
		description,
		dureeMinutes,
		nbQuestions,
		terminee = false,
		onSelectionner
	}: Props = $props();

	// La bordure en dégradé signale une épreuve disponible, pas un contrôle
	// cliquable : une carte terminée reste grisée même si un handler est fourni.
	const enveloppe = $derived(
		`block w-full rounded-2xl p-px text-left ${terminee ? 'bg-neutral-200' : 'degrade-kt'}`
	);
	const interactive = $derived(!terminee && Boolean(onSelectionner));
</script>

{#snippet contenu()}
	<div class="flex items-start gap-4">
		<MarqueKt class="size-11 shrink-0 {terminee ? 'opacity-40' : ''}" degrade={!terminee} />
		<div class="min-w-0 flex-1">
			<h3
				class="font-titre text-lg font-bold uppercase {terminee
					? 'text-neutral-400'
					: 'text-kt-encre'}"
			>
				{titre}
			</h3>
			{#if description}
				<p class="mt-1 text-sm {terminee ? 'text-neutral-400' : 'text-neutral-600'}">
					{description}
				</p>
			{/if}
		</div>
		{#if terminee}
			<span
				class="shrink-0 rounded-full bg-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600"
			>
				Terminé
			</span>
		{/if}
	</div>

	<dl class="mt-5 flex gap-6 text-sm {terminee ? 'text-neutral-400' : 'text-neutral-700'}">
		<div>
			<dt class="sr-only">Durée</dt>
			<dd class="font-titre font-bold">
				{dureeMinutes} <span class="text-xs font-medium">min</span>
			</dd>
		</div>
		<div>
			<dt class="sr-only">Nombre de questions</dt>
			<dd class="font-titre font-bold">
				{nbQuestions} <span class="text-xs font-medium">questions</span>
			</dd>
		</div>
	</dl>
{/snippet}

{#snippet interieur()}
	<span class="block rounded-[calc(1rem-1px)] p-6 {terminee ? 'bg-neutral-50' : 'bg-white'}">
		{@render contenu()}
	</span>
{/snippet}

{#if interactive}
	<button
		type="button"
		onclick={onSelectionner}
		class="{enveloppe} group transition hover:halo-kt focus-visible:ring-2 focus-visible:ring-kt-magenta focus-visible:ring-offset-2 focus-visible:outline-none"
	>
		{@render interieur()}
	</button>
{:else}
	<article class={enveloppe} aria-label={terminee ? `${titre} — déjà terminé` : titre}>
		{@render interieur()}
	</article>
{/if}
