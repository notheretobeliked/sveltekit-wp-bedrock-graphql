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
</script>

{#if isOrdered}
	<ol
		class="list-decimal list-outside {bc.spacingClasses} {bc.bgClasses} {bc.textColorClasses} {bc.className}"
		style:border-radius={bc.borderRadius}
		use:blockReveal={animation}
	>
		{#each children as childBlock}
			<BlockRenderer block={childBlock} />
		{/each}
	</ol>
{:else}
	<ul
		class="list-disc list-outside {bc.spacingClasses} {bc.bgClasses} {bc.textColorClasses} {bc.className}"
		style:border-radius={bc.borderRadius}
		use:blockReveal={animation}
	>
		{#each children as childBlock}
			<BlockRenderer block={childBlock} />
		{/each}
	</ul>
{/if}
