<script lang="ts">
	/**
	 * The one place an image is drawn. Give it an `image` from `toImage()` and
	 * say where it sits (`layout`); it works out which files to offer.
	 *
	 * Every image is served small first and sharpens once the page has loaded and
	 * the visitor's energy setting is known (lib/images/energy.svelte.ts), so a
	 * prebuilt page never sends more than a visitor asked for. Mark the main
	 * image of a page `priority` and, unless the site is strict
	 * (lib/images/config.ts), it ships sharp in the page itself.
	 */
	import { energy } from '#lib/images/energy.svelte.ts'
	import { imageConfig } from '#lib/images/config.ts'
	import { imageSources, type ImageData, type ImageLayout } from '#lib/images/image.ts'

	interface Props {
		image: ImageData | null | undefined
		/** Where it sits: capped at the content width, the wide width, or the full window. */
		layout?: ImageLayout
		/** A `sizes` attribute of your own, when none of the layouts fits. */
		sizes?: string
		/** The main image of the page: loaded first, never lazily. */
		priority?: boolean
		/** Override the image's own dimensions (a block with a custom width). */
		width?: string | number
		height?: string | number
		class?: string
		style?: string
		/** Lay a transparent image over it, which discourages saving it with a right-click. */
		protect?: boolean
	}

	let {
		image,
		layout = 'content',
		sizes,
		priority = false,
		width,
		height,
		class: className = '',
		style,
		protect = false
	}: Props = $props()

	$effect(() => energy.init())

	// Until the saved setting is known (on the server, and before the page
	// hydrates), serve the small file. Only a priority image on a non-strict
	// site starts sharp.
	let mode = $derived(energy.ready ? energy.mode : priority && !imageConfig.strict ? 'high' : 'low')
	let sources = $derived(
		image ? imageSources(image, { mode, layout, sizes, lazy: !priority }) : null
	)
	let ratio = $derived.by(() => {
		const largest = image?.sizes.findLast((size) => size.width > 0)
		return largest ? `${largest.width} / ${largest.height}` : undefined
	})
</script>

{#snippet picture(source: NonNullable<typeof sources>)}
	<img
		data-image
		src={source.src}
		srcset={source.srcset}
		sizes={source.sizes}
		width={width ?? source.width}
		height={height ?? source.height}
		alt={image?.alt ?? ''}
		class={className}
		{style}
		loading={priority ? 'eager' : 'lazy'}
		fetchpriority={priority ? 'high' : undefined}
		decoding="async"
	/>
{/snippet}

{#if image && sources}
	{#if protect}
		<span class="relative inline-block max-w-full">
			{@render picture(sources)}
			<img
				src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
				class="absolute inset-0 h-full w-full"
				alt=""
			/>
		</span>
	{:else}
		{@render picture(sources)}
	{/if}
{:else if image}
	<!-- The visitor has images switched off: keep the space and say what was there. -->
	<span
		class="image-placeholder {className}"
		style:aspect-ratio={ratio}
		{style}
		role="img"
		aria-label={image.alt || 'Image not loaded'}
	>
		{image.alt}
	</span>
{/if}
