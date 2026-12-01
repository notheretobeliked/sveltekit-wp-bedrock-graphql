<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { blockLayout } from '#lib/utilities/block-attributes.ts'
	import BlockRenderer from '#components/BlockRenderer.svelte'

	interface Props {
		block: BlockOf<'CoreQueryPagination'>
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let children = $derived(block.children ?? [])
	let paginationData = $derived(block.paginationData)
	let layout = $derived(
		blockLayout(attrs?.layout) ?? { type: 'flex', justifyContent: 'space-between' }
	)

	let justifyClass = $derived.by(() => {
		switch (layout.justifyContent) {
			case 'left':
				return 'justify-start'
			case 'center':
				return 'justify-center'
			case 'right':
				return 'justify-end'
			case 'space-between':
			default:
				return 'justify-between'
		}
	})
</script>

<nav class="flex items-center gap-2 {justifyClass}" aria-label="Pagination">
	{#each children as childBlock}
		<BlockRenderer block={paginationData ? { ...childBlock, paginationData } : childBlock} />
	{/each}
</nav>
