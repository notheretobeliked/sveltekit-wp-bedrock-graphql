<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { toImage } from '#lib/images/image.ts'
	import Image from '#components/atoms/Image.svelte'

	interface Props {
		block: BlockOf<'CoreLatestPosts'>
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let posts = $derived((block.resolvedPosts ?? []).filter((post) => post != null))
	let showDate = $derived(attrs?.displayPostDate ?? false)
	let showImage = $derived(attrs?.displayFeaturedImage ?? false)

	function formatDate(dateStr: string): string {
		const date = new Date(dateStr)
		return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
	}
</script>

{#if posts.length > 0}
	<ul class="m-0 list-none p-0 [&>li:last-child]:mb-0 {attrs?.className ?? ''}">
		{#each posts as post}
			<li class="mb-1 flex items-start gap-4">
				{#if showImage && post.featuredImage}
					<a href={post.uri} class="shrink-0 border-none" tabindex="-1" aria-hidden="true">
						<!-- Decorative: the post's title is the link beside it. -->
						<Image
							image={toImage(post.featuredImage, { alt: '' })}
							sizes="4rem"
							class="h-16 w-16 object-cover"
						/>
					</a>
				{/if}
				{#if showDate && post.date}
					<div>
						<a href={post.uri}>{@html post.title}</a>
						<span class="block text-sm opacity-50">{formatDate(post.date)}</span>
					</div>
				{:else}
					<a href={post.uri}>{@html post.title}</a>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
