<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { extractBlockClasses } from '#lib/utilities/block-attributes.ts'
	import { blockReveal } from '#lib/actions/block-reveal.ts'
	import BlockRenderer from '#components/BlockRenderer.svelte'

	interface Props {
		block: BlockOf<'CoreList'>
		animation?: { delay?: string }
	}

	let { block, animation }: Props = $props()
	let attrs = $derived(block.attributes)
	let bc = $derived(extractBlockClasses(block.attributes))

	let isOrdered = $derived(attrs?.ordered)
	let children = $derived(block.children || [])
	let classes = $derived(
		['wp-block-list', bc.spacingClasses, bc.bgClasses, bc.textColorClasses, bc.className]
			.filter(Boolean)
			.join(' ')
	)
</script>

<!-- wp-block-list is the class the block has in the editor. Markers and
     indent come from the shared typography.css, not from classes added here. -->
<svelte:element
	this={isOrdered ? 'ol' : 'ul'}
	class={classes}
	style:border-radius={bc.borderRadius}
	use:blockReveal={animation}
>
	{#each children as childBlock}
		<BlockRenderer block={childBlock} />
	{/each}
</svelte:element>
