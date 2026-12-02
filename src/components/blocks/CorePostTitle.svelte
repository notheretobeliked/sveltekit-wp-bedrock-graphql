<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { classNames, textAlignClass } from '#lib/utilities/utilities.ts'
	import { extractBlockClasses } from '#lib/utilities/block-attributes.ts'
	import { blockReveal } from '#lib/actions/block-reveal.ts'

	interface Props {
		block: BlockOf<'CorePostTitle'>
		animation?: { delay?: string }
	}

	let { block, animation }: Props = $props()
	let attrs = $derived(block.attributes)
	let bc = $derived(extractBlockClasses(block.attributes))

	let level = $derived(Math.min(6, Math.max(1, Math.round(attrs?.level ?? 1))))
	let title = $derived(block.postTitle ?? '')

	// A heading like any other: it renders bare, with the class the block has in
	// the editor, and takes its spacing and type from the site's heading styles
	// (typography.css) unless an editor set its own on the block.
	let classes = $derived(
		[
			'wp-block-post-title',
			classNames(attrs?.fontSize, attrs?.textColor, null, attrs?.fontFamily),
			textAlignClass(attrs?.textAlign, attrs?.className),
			attrs?.className,
			bc.spacingClasses,
			bc.bgClasses,
			bc.alignClasses
		]
			.filter(Boolean)
			.join(' ')
	)
</script>

{#if title}
	<svelte:element
		this={`h${level}`}
		class={classes}
		style:border-radius={bc.borderRadius}
		use:blockReveal={animation}
	>
		{@html title}
	</svelte:element>
{/if}
