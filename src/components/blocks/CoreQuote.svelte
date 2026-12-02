<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { classNames } from '#lib/utilities/utilities.ts'
	import { extractBlockClasses } from '#lib/utilities/block-attributes.ts'
	import { blockReveal } from '#lib/actions/block-reveal.ts'
	import BlockRenderer from '#components/BlockRenderer.svelte'

	interface Props {
		block: BlockOf<'CoreQuote'>
		animation?: { delay?: string }
	}

	let { block, animation }: Props = $props()
	let attrs = $derived(block.attributes)
	let bc = $derived(extractBlockClasses(block.attributes))

	let children = $derived(block.children || [])
	let citation = $derived(attrs?.citation ?? '')
	let customClasses = $derived(attrs?.className ?? '')
	let attrClasses = $derived(
		classNames(attrs?.fontSize, attrs?.textColor, attrs?.textAlign, attrs?.fontFamily)
	)
</script>

<blockquote
	class="wp-block-quote {attrClasses} {customClasses} {bc.spacingClasses} {bc.bgClasses} {bc.textColorClasses}"
	style:border-radius={bc.borderRadius}
	use:blockReveal={animation}
>
	{#each children as childBlock}
		<BlockRenderer block={childBlock} forceFull />
	{/each}
	{#if citation}
		<cite class="wp-block-quote__citation">
			{@html citation}
		</cite>
	{/if}
</blockquote>
