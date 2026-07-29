<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { enregistrerTentative } from '$lib/tentatives-locales';

	type Props = {
		slug: string;
		titre: string;
		consignes: string | null;
		dureeMinutes: number;
		nbQuestions: number;
		onFermer: () => void;
	};

	let { slug, titre, consignes, dureeMinutes, nbQuestions, onFermer }: Props = $props();

	let dialogue: HTMLDialogElement;
	let envoi = $state(false);
	let erreur = $state<string | null>(null);

	// Le composant n'est monté que lorsqu'une carte est sélectionnée : on ouvre
	// dès le montage. showModal() donne le piège à focus et Échap nativement.
	$effect(() => {
		if (!dialogue.open) dialogue.showModal();
	});

	const lignesConsignes = $derived(consignes?.split('\n').filter(Boolean) ?? []);

	// Clic sur le fond : <dialog> reçoit l'événement quand la cible est
	// lui-même et non son contenu.
	function clicFond(event: MouseEvent) {
		if (event.target === dialogue && !envoi) onFermer();
	}
</script>

<dialog
	bind:this={dialogue}
	onclose={onFermer}
	onclick={clicFond}
	oncancel={(e) => {
		if (envoi) e.preventDefault();
	}}
	aria-labelledby="modal-titre"
	class="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl p-0 backdrop:bg-kt-encre/50 backdrop:backdrop-blur-sm"
>
	<div class="rounded-2xl degrade-kt p-px">
		<div class="rounded-[calc(1rem-1px)] bg-white p-6 sm:p-8">
			<h2 id="modal-titre" class="font-titre text-xl font-bold uppercase">{titre}</h2>

			<dl class="mt-5 grid grid-cols-2 gap-3">
				<div class="rounded-xl bg-neutral-50 px-4 py-3">
					<dt class="text-xs text-neutral-500">Durée</dt>
					<dd class="font-titre text-lg font-bold">
						{dureeMinutes} <span class="text-sm font-medium">min</span>
					</dd>
				</div>
				<div class="rounded-xl bg-neutral-50 px-4 py-3">
					<dt class="text-xs text-neutral-500">Questions</dt>
					<dd class="font-titre text-lg font-bold">{nbQuestions}</dd>
				</div>
			</dl>

			{#if lignesConsignes.length}
				<ul class="mt-5 space-y-1.5 text-sm text-neutral-700">
					{#each lignesConsignes as ligne (ligne)}
						<li class="flex gap-2">
							<span aria-hidden="true" class="text-kt-magenta">•</span>
							<span>{ligne}</span>
						</li>
					{/each}
				</ul>
			{/if}

			<p
				class="mt-5 rounded-xl border border-kt-orange/40 bg-kt-orange/5 px-4 py-3 text-sm text-neutral-800"
			>
				<strong class="font-semibold">Une seule tentative.</strong> Le chronomètre démarre dès la validation
				et continue même si vous fermez la page.
			</p>

			<form
				method="POST"
				action="/?/demarrer"
				class="mt-6"
				use:enhance={() => {
					envoi = true;
					erreur = null;
					return async ({ result }) => {
						envoi = false;
						if (result.type === 'success' && result.data?.token) {
							enregistrerTentative({
								slug,
								token: String(result.data.token),
								terminee: false
							});
							await goto(`/evaluation/${slug}`);
						} else if (result.type === 'failure') {
							erreur = String(result.data?.message ?? 'Une erreur est survenue.');
						} else if (result.type === 'error') {
							erreur = 'Le serveur est injoignable. Vérifiez votre connexion.';
						}
					};
				}}
			>
				<input type="hidden" name="slug" value={slug} />

				<label for="nom" class="block text-sm font-medium">Nom et prénom</label>
				<input
					id="nom"
					name="nom"
					type="text"
					required
					autocomplete="name"
					autocapitalize="words"
					placeholder="Jean Dupont"
					disabled={envoi}
					aria-describedby={erreur ? 'nom-erreur' : undefined}
					aria-invalid={erreur ? 'true' : undefined}
					class="mt-1.5 w-full rounded-xl border-neutral-300 focus:border-kt-magenta focus:ring-kt-magenta"
				/>

				{#if erreur}
					<p id="nom-erreur" role="alert" class="mt-2 text-sm font-medium text-red-600">
						{erreur}
					</p>
				{/if}

				<div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
					<button
						type="button"
						onclick={onFermer}
						disabled={envoi}
						class="rounded-xl px-5 py-2.5 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-50"
					>
						Annuler
					</button>
					<button
						type="submit"
						disabled={envoi}
						class="rounded-xl degrade-kt px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
					>
						{envoi ? 'Démarrage…' : 'Commencer'}
					</button>
				</div>
			</form>
		</div>
	</div>
</dialog>
