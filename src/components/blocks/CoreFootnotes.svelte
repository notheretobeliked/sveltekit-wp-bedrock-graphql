<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'

	interface Props {
		block: BlockOf<'CoreFootnotes'>
	}

	let { block }: Props = $props()

	let renderedHtml = $derived(block.renderedHtml ?? '')
</script>

{#if renderedHtml}
	<div class="footnotes">
		{@html renderedHtml}
	</div>
{/if}
