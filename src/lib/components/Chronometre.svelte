<script lang="ts">
	type Props = {
		/** Temps restant calculé par le serveur au chargement de la page. */
		secondesInitiales: number;
		dureeMinutes: number;
		/** Appelé une seule fois quand le compte à rebours atteint zéro. */
		onExpiration: () => void;
	};

	let { secondesInitiales, dureeMinutes, onExpiration }: Props = $props();

	// Ancré sur une échéance absolue plutôt que décrémenté seconde par seconde :
	// un onglet en arrière-plan ralentit les minuteurs, pas l'horloge.
	const echeance = $derived(Date.now() + secondesInitiales * 1000);
	let maintenant = $state(Date.now());

	$effect(() => {
		const minuteur = setInterval(() => (maintenant = Date.now()), 1000);
		return () => clearInterval(minuteur);
	});

	const restantes = $derived(Math.max(0, Math.round((echeance - maintenant) / 1000)));

	let declenche = false;
	$effect(() => {
		if (restantes === 0 && !declenche) {
			declenche = true;
			onExpiration();
		}
	});

	const minutes = $derived(Math.floor(restantes / 60));
	const secondes = $derived(restantes % 60);
	const proportion = $derived(Math.min(1, restantes / (dureeMinutes * 60)));
	const urgent = $derived(restantes <= 60);
	const attention = $derived(restantes <= 300 && !urgent);
</script>

<div
	class="flex items-center gap-3"
	role="timer"
	aria-label="Temps restant"
	aria-live={urgent ? 'assertive' : 'off'}
>
	<div class="min-w-0">
		<p class="text-xs text-neutral-500">Temps restant</p>
		<p
			class="font-titre text-2xl font-bold tabular-nums {urgent
				? 'text-red-600'
				: attention
					? 'text-kt-orange'
					: 'text-kt-encre'}"
		>
			{minutes}:{String(secondes).padStart(2, '0')}
		</p>
	</div>
	<div
		class="h-2 w-24 overflow-hidden rounded-full bg-neutral-200 sm:w-40"
		role="progressbar"
		aria-valuemin={0}
		aria-valuemax={dureeMinutes * 60}
		aria-valuenow={restantes}
	>
		<div
			class="h-full rounded-full transition-[width] duration-1000 ease-linear {urgent
				? 'bg-red-600'
				: 'degrade-kt'}"
			style="width: {proportion * 100}%"
		></div>
	</div>
</div>
