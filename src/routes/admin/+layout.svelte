<script lang="ts">
	import logo from '$lib/assets/logo-kore-teck.png';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: import('svelte').Snippet } = $props();
</script>

{#if data.connecte}
	<div class="min-h-screen bg-neutral-50">
		<header class="border-b border-neutral-200 bg-white">
			<div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
				<a href="/admin" class="flex items-center gap-3">
					<img src={logo} alt="Kore-Teck Academy" width="480" height="147" class="h-9 w-auto" />
					<span
						class="hidden font-titre text-xs font-bold tracking-[0.2em] text-neutral-400 uppercase sm:block"
					>
						Administration
					</span>
				</a>
				<div class="flex items-center gap-2">
					<a
						href="/admin/compte"
						class="rounded-xl px-4 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
					>
						Mon compte
					</a>
					<form method="POST" action="/admin?/deconnexion">
						<button
							type="submit"
							class="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium transition hover:bg-neutral-100"
						>
							Se déconnecter
						</button>
					</form>
				</div>
			</div>
		</header>

		{#if data.configurationParDefaut}
			<p class="border-b border-amber-200 bg-amber-50 px-6 py-3 text-center text-sm text-amber-900">
				<strong class="font-semibold">Configuration par défaut active.</strong>
				Changez le mot de passe depuis <a href="/admin/compte" class="underline">Mon compte</a> et
				définissez <code class="font-mono">ADMIN_SECRET</code> avant de déployer : cette page expose les
				noms et les notes des étudiants.
			</p>
		{/if}

		{@render children()}
	</div>
{:else}
	{@render children()}
{/if}
