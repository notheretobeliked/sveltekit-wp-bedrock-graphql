<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { classNames, textAlignClass } from '#lib/utilities/utilities.ts'
	import { extractBlockClasses } from '#lib/utilities/block-attributes.ts'
	import { blockReveal } from '#lib/actions/block-reveal.ts'

	interface Props {
		block: BlockOf<'CoreHeading'>
		animation?: { delay?: string }
	}

	let { block, animation }: Props = $props()
	let attrs = $derived(block.attributes)
	let bc = $derived(extractBlockClasses(block.attributes))

	let content = $derived(attrs?.content ?? '')
	let level = $derived(attrs?.level ?? 2)
	let tag = $derived(`h${Math.min(6, Math.max(1, Math.round(level)))}`)
	let customClassName = $derived(attrs?.className ?? '')
	let alignClass = $derived(textAlignClass(attrs?.textAlign, attrs?.cssClassName, customClassName))

	// Remove WordPress alignment classes since we're converting them
	let filteredClassName = $derived(
		customClassName.replace(/has-text-align-(center|right|left|justify)/g, '').trim()
	)

	let attrClasses = $derived(classNames(attrs?.fontSize, attrs?.textColor, null, attrs?.fontFamily))

	// wp-block-heading is the class the block has in the editor, so one rule in
	// the shared typography.css styles it there and here.
	let allClasses = $derived(
		[
			'wp-block-heading',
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

<!-- A heading left empty in the editor draws nothing, like an empty paragraph. -->
{#if content}
	<svelte:element
		this={tag}
		class={allClasses}
		style:border-radius={bc.borderRadius}
		use:blockReveal={animation}
	>
		{@html content}
	</svelte:element>
{/if}
