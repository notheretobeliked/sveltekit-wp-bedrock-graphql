<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { blockGap, blockStyle } from '#lib/utilities/block-attributes.ts'
	import BlockRenderer from '#components/BlockRenderer.svelte'

	interface Props {
		block: BlockOf<'CoreColumn'>
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	// Map vertical alignment to CSS classes
	const getAlignmentClass = (alignment: string) => {
		switch (alignment) {
			case 'top':
				return 'self-start'
			case 'center':
				return 'self-center justify-center'
			case 'bottom':
				return 'self-end justify-end'
			case 'stretch':
				return 'self-stretch'
			default:
				return 'self-start'
		}
	}

	let verticalAlignment = $derived(attrs?.verticalAlignment || 'top')
	let alignmentClass = $derived(getAlignmentClass(verticalAlignment))
	let customClasses = $derived(attrs?.className || '')
	let children = $derived(block.children || [])
	// Gap only — padding is applied once on the wrapper by BlockRenderer.
	// Extracting it here as well produced doubled padding. No gap set: no class.
	let gap = $derived(blockGap(blockStyle(attrs?.style)?.spacing?.blockGap))
</script>

<div
	class="flex h-full min-w-0 grow flex-col {alignmentClass} {customClasses} {gap.classes}"
	style={gap.style}
>
	{#each children as childBlock}
		<BlockRenderer block={childBlock} />
	{/each}
</div>
