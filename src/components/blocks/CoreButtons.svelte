<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { blockGap, blockLayout, blockStyle } from '#lib/utilities/block-attributes.ts'
	import { blockComponent } from '#components/BlockRenderer.svelte'

	interface Props {
		block: BlockOf<'CoreButtons'>
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let children = $derived(block.children || [])
	let justifyContent = $derived(blockLayout(attrs?.layout)?.justifyContent ?? 'left')
	// A gap set in the editor. Without one, the gap is the site's default: the
	// --buttons-gap token (src/site/theme.css), applied in template.css.
	let gap = $derived(blockGap(blockStyle(attrs?.style)?.spacing?.blockGap))

	// Utility to generate CSS classes based on justifyContent value
	function justifyContentClass(
		value: 'space-between' | 'left' | 'right' | 'center' | string
	): string {
		switch (value) {
			case 'left':
				return 'justify-start'
			case 'center':
				return 'justify-center'
			case 'right':
				return 'justify-end'
			case 'space-between':
				return 'justify-between'
			default:
				return ''
		}
	}
</script>

<!-- The class Gutenberg gives the block, so one selector styles it here and in the editor. -->
<div
	class="wp-block-buttons flex flex-wrap items-center {justifyContentClass(
		justifyContent
	)} {gap.classes} {attrs?.className ?? ''}"
	style={gap.style}
>
	<!-- Looked up in the registry so a site's own CoreButton.svelte is used. -->
	{#each children as buttonBlock}
		{@const Button = blockComponent(buttonBlock.type ?? 'CoreButton')}
		{#if Button}
			<Button block={buttonBlock} />
		{/if}
	{/each}
</div>
