<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import {
		blockStyle,
		paddingClasses,
		parseJsonAttribute,
		presetToSpacing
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

	let spacingClasses = $derived.by(() => {
		const spacing = blockStyle(attrs?.style)?.spacing
		const tw = typeof spacing?.blockGap === 'string' ? presetToSpacing(spacing.blockGap) : null
		return {
			padding: paddingClasses(spacing?.padding).join(' '),
			gap: tw ? `gap-${tw}` : ''
		}
	})

	let paddingClass = $derived(spacingClasses.padding || 'p-4')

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

		return parts.join(' ')
	})

	let textColorClass = $derived(
		textColor ? `text-${textColor}` : isDark ? 'text-white' : 'text-black'
	)
</script>

<div
	class="core-cover relative flex items-center justify-center bg-cover h-full {textColorClass} {paddingClass} {spacingClasses.gap} {focalPoint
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
