<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import Image from '#components/atoms/Image.svelte'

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

	let imgStyle = $derived(
		aspectRatio ? `aspect-ratio: ${aspectRatio}; object-fit: cover;` : undefined
	)
</script>

{#if postFeaturedImage}
	<figure class="{className} relative">
		{#if isLink && postUri}
			<a href={postUri}>
				<Image image={postFeaturedImage} priority={block.priorityImage} style={imgStyle} />
			</a>
		{:else}
			<Image image={postFeaturedImage} priority={block.priorityImage} style={imgStyle} />
		{/if}
	</figure>
{/if}
