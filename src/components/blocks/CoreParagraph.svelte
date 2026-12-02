<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { classNames, textAlignClass } from '#lib/utilities/utilities.ts'
	import { extractBlockClasses } from '#lib/utilities/block-attributes.ts'
	import { blockReveal } from '#lib/actions/block-reveal.ts'

	interface Props {
		block: BlockOf<'CoreParagraph'>
		animation?: { delay?: string }
	}

	let { block, animation }: Props = $props()
	let attrs = $derived(block.attributes)
	let bc = $derived(extractBlockClasses(block.attributes))

	let content = $derived(attrs?.content ?? '')
	let className = $derived(attrs?.className ?? '')
	let alignClass = $derived(textAlignClass(attrs?.textAlign, attrs?.cssClassName, className))

	// Remove WordPress alignment classes since we're converting them
	let filteredClassName = $derived(
		className.replace(/has-text-align-(center|right|left|justify)/g, '').trim()
	)

	let attrClasses = $derived(
		classNames(attrs?.fontSize, attrs?.textColor, attrs?.align, attrs?.fontFamily)
	)

	// wp-block-paragraph is the class the block has in the editor, so one rule in
	// the shared typography.css styles it there and here.
	let classes = $derived(
		[
			'wp-block-paragraph',
			attrClasses,
			alignClass,
			filteredClassName,
			bc.spacingClasses,
			bc.bgClasses,
			bc.textColorClasses,
			bc.alignClasses
		]
			.filter(Boolean)
			.join(' ')
	)
</script>

{#if content}
	<p class={classes} style:border-radius={bc.borderRadius} use:blockReveal={animation}>
		{@html content}
	</p>
{/if}
