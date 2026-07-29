<script lang="ts">
	// Motif circuit/nœuds posé sur un livre ouvert, repris du logo Kore-Teck.
	let { class: classe = '', degrade = true }: { class?: string; degrade?: boolean } = $props();

	// Un id unique par instance : plusieurs marques peuvent coexister sur la page.
	const id = $props.id();
</script>

<svg
	class={classe}
	viewBox="0 0 64 64"
	fill="none"
	stroke={degrade ? `url(#${id})` : 'currentColor'}
	stroke-width="2.4"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<defs>
		<linearGradient {id} x1="0" y1="0" x2="1" y2="0.4">
			<stop offset="0%" stop-color="var(--color-kt-violet)" />
			<stop offset="52%" stop-color="var(--color-kt-magenta)" />
			<stop offset="100%" stop-color="var(--color-kt-orange)" />
		</linearGradient>
	</defs>

	<!-- Livre ouvert -->
	<path d="M32 52 L8 45 V32 L32 39 Z" />
	<path d="M32 52 L56 45 V32 L32 39 Z" />
	<path d="M13 36 L27 40" opacity="0.55" />
	<path d="M51 36 L37 40" opacity="0.55" />

	<!-- Branches du circuit -->
	<path d="M14 15 V22 L26 27" />
	<path d="M50 17 L38 26" />
	<path d="M15 43 L25 33" />

	<!-- Nœuds : anneau central au cœur plein, comme sur le logo -->
	<circle cx="32" cy="28" r="7.5" />
	<circle cx="32" cy="28" r="4.1" fill={degrade ? `url(#${id})` : 'currentColor'} stroke="none" />
	<circle cx="14" cy="12" r="3.4" />
	<circle cx="52" cy="14" r="3.4" />
	<circle cx="13" cy="45" r="3.4" />
</svg>
