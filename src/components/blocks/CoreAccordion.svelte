<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import BlockRenderer from '#components/BlockRenderer.svelte'

	interface Props {
		block: BlockOf<'CoreAccordion'>
	}

	let { block }: Props = $props()

	let children = $derived(block.children ?? [])
</script>

{#each children as childBlock}
	<BlockRenderer block={childBlock} forceFull />
{/each}
