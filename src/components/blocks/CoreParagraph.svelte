<script lang="ts">
	import type { EditorBlock } from '$lib/types/wp-types'
	import type { CoreParagraphAttributes } from '$lib/graphql/generated'
	import { classNames, textAlignClass } from '$lib/utilities/utilities'
	import { extractBlockClasses } from '$lib/utilities/block-attributes'
	import { blockReveal } from '$lib/actions/block-reveal'

	interface Props {
		block: EditorBlock
		animation?: { delay?: string }
	}

	let { block, animation }: Props = $props()
	let attrs = $derived(block.attributes as CoreParagraphAttributes | undefined)
	let bc = $derived(extractBlockClasses(block.attributes as Record<string, unknown>))

	let content = $derived(attrs?.content ?? '')
	let className = $derived(attrs?.className ?? '')
	let alignClass = $derived(textAlignClass(attrs?.textAlign, attrs?.cssClassName, className))

	// Remove WordPress alignment classes since we're converting them
	let filteredClassName = $derived(
		className
			.replace(/has-text-align-(center|right|left|justify)/g, '')
			.trim()
	)

	let attrClasses = $derived(
		classNames(
			attrs?.fontSize,
			attrs?.textColor,
			attrs?.align,
			attrs?.fontFamily
		)
	)
</script>

{#if content}
	<p
		class="{attrClasses} {alignClass} {filteredClassName} {bc.spacingClasses} {bc.bgClasses} {bc.textColorClasses} {bc.alignClasses}"
		style:border-radius={bc.borderRadius}
		use:blockReveal={animation}
	>
		{@html content}
	</p>
{/if}
