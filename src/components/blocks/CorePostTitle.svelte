<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { classNames, textAlignClass } from '#lib/utilities/utilities.ts'

	interface Props {
		block: BlockOf<'CorePostTitle'>
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let level = $derived(attrs?.level ?? 1)
	let fontSize = $derived(attrs?.fontSize ?? '')
	let textColor = $derived(attrs?.textColor ?? '')
	let fontFamily = $derived(attrs?.fontFamily ?? '')
	let className = $derived(attrs?.className ?? '')
	let title = $derived(block.postTitle ?? '')

	// wp-block-post-title is the class the block has in the editor.
	let classes = $derived(
		[
			'wp-block-post-title',
			classNames(fontSize, textColor, null, fontFamily),
			textAlignClass(attrs?.textAlign, className),
			className
		]
			.filter(Boolean)
			.join(' ')
	)
</script>

{#if level === 1}
	<h1 class="mb-0 {classes}">{@html title}</h1>
{:else if level === 2}
	<h2 class="mb-0 {classes}">{@html title}</h2>
{:else if level === 3}
	<h3 class="mb-0 {classes}">{@html title}</h3>
{:else if level === 4}
	<h4 class="mb-0 {classes}">{@html title}</h4>
{:else if level === 5}
	<h5 class="mb-0 {classes}">{@html title}</h5>
{:else if level === 6}
	<h6 class="mb-0 {classes}">{@html title}</h6>
{/if}
