<script lang="ts">
	/**
	 * SITE-OWNED. The footer, rendered below every page. By default it holds
	 * only the energy selector, which lets a visitor choose how much image the
	 * site sends them; move it (to the header, say) or restyle it freely.
	 * It receives the layout data (menu, plus whatever src/site/server.ts
	 * `extendLayout` returns). The template never changes this file.
	 */
	import type { LayoutData } from '../routes/$types'
	import EnergySelector from '#components/EnergySelector.svelte'

	interface Props {
		data: LayoutData
	}

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	let { data }: Props = $props()
</script>

<footer class="mx-auto w-full max-w-content px-3 py-8 text-sm">
	<EnergySelector class="flex flex-wrap items-center gap-x-4 gap-y-1 border-0 p-0" />
</footer>
