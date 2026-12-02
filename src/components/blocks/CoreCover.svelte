<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import {
		blockGap,
		blockStyle,
		paddingClasses,
		parseJsonAttribute
	} from '#lib/utilities/block-attributes.ts'
	import BlockRenderer from '#components/BlockRenderer.svelte'

	interface Props {
		block: BlockOf<'CoreCover'>
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let children = $derived(block.children ?? [])
	let url = $derived(attrs?.url ?? '')
	let isDark = $derived(attrs?.isDark ?? false)
	let hasParallax = $derived(attrs?.hasParallax ?? false)
	let textColor = $derived(attrs?.textColor ?? '')
	let backgroundType = $derived(attrs?.backgroundType ?? 'image')
	let gradient = $derived(attrs?.gradient ?? '')
	let hasImage = $derived(backgroundType === 'image' && !!url)

	let focalPoint = $derived(parseJsonAttribute<{ x?: number; y?: number }>(attrs?.focalPoint))

	// Padding and gap set in the editor. Without a padding of its own the cover
	// takes the default in template.css (.wp-block-cover).
	let spacing = $derived(blockStyle(attrs?.style)?.spacing)
	let paddingClass = $derived(paddingClasses(spacing?.padding).join(' '))
	let gap = $derived(blockGap(spacing?.blockGap))

	let inlineStyle = $derived.by(() => {
		const parts: string[] = []

		if (hasImage) {
			parts.push(`background-image: url(${url});`)
			if (typeof focalPoint?.x === 'number' && typeof focalPoint.y === 'number') {
				parts.push(`background-position: ${focalPoint.x * 100}% ${focalPoint.y * 100}%;`)
			}
		} else if (backgroundType === 'gradient' && gradient) {
			parts.push(`background: ${gradient};`)
		}

		const minHeight = attrs?.minHeight
		if (minHeight != null) {
			const unit = attrs?.minHeightUnit ?? 'px'
			parts.push(`min-height: ${minHeight}${unit};`)
		}

		if (gap.style) parts.push(`${gap.style};`)

		return parts.join(' ')
	})

	let textColorClass = $derived(
		textColor ? `text-${textColor}` : isDark ? 'text-white' : 'text-black'
	)
</script>

<div
	class="wp-block-cover core-cover relative flex h-full items-center justify-center bg-cover {textColorClass} {paddingClass} {gap.classes} {focalPoint
		? ''
		: 'bg-center'}"
	style={inlineStyle}
	class:bg-fixed={hasParallax}
>
	{#if hasImage}
		<div class="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent"></div>
	{:else if isDark}
		<div class="absolute inset-0 bg-black/50"></div>
	{/if}
	<div class="relative z-10 w-full max-w-screen-xl mx-auto">
		{#each children as childBlock}
			<BlockRenderer block={childBlock} />
		{/each}
	</div>
</div>
