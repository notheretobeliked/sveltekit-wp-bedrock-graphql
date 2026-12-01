<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'

	interface Props {
		block: BlockOf<'CoreHtml'>
	}

	let { block }: Props = $props()

	let html = $derived(block.renderedHtml ?? '')
</script>

{#if html}
	{@html html}
{/if}
