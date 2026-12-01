<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'

	interface Props {
		block: BlockOf<'CorePostFeaturedImage'>
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let className = $derived(attrs?.className ?? '')
	let aspectRatio = $derived(attrs?.aspectRatio ?? '')
	let isLink = $derived(attrs?.isLink ?? false)
	let postUri = $derived(block.postUri)
	let postFeaturedImage = $derived(block.postFeaturedImage)

	let sizes = $derived(postFeaturedImage?.sizes ?? [])
	let altText = $derived(postFeaturedImage?.altText ?? '')

	let largestSize = $derived.by(() => {
		if (!sizes || sizes.length === 0) return null
		return sizes.reduce((largest, current) => {
			const currentWidth = parseInt(current?.width ?? '0')
			const largestWidth = parseInt(largest?.width ?? '0')
			return currentWidth > largestWidth ? current : largest
		})
	})

	let srcset = $derived.by(() => {
		if (!sizes || sizes.length === 0) return ''
		return sizes
			.filter((size) => size.sourceUrl && size.width)
			.map((size) => `${size.sourceUrl} ${size.width}w`)
			.join(', ')
	})

	let src = $derived(largestSize?.sourceUrl ?? '')
</script>

{#if postFeaturedImage}
	<figure class="{className} relative">
		{#if isLink && postUri}
			<a href={postUri}>
				<img
					{src}
					{srcset}
					sizes="100vw"
					alt={altText}
					loading="lazy"
					style={aspectRatio ? `aspect-ratio: ${aspectRatio}; object-fit: cover;` : ''}
				/>
			</a>
		{:else}
			<img
				{src}
				{srcset}
				sizes="100vw"
				alt={altText}
				loading="lazy"
				style={aspectRatio ? `aspect-ratio: ${aspectRatio}; object-fit: cover;` : ''}
			/>
		{/if}
	</figure>
{/if}
