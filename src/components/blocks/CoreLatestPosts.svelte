<script lang="ts">
	import type { EditorBlock } from '#lib/types/wp-types.ts'
	import type { CoreLatestPostsAttributes } from '#lib/graphql/generated.ts'

	interface ResolvedPostImageSize {
		sourceUrl: string
		width: string
		height: string
		name: string
		mimeType?: string
	}

	interface ResolvedPostImage {
		sourceUrl: string
		altText: string
		sizes: ResolvedPostImageSize[]
	}

	interface ResolvedPost {
		title: string
		date: string
		uri: string
		excerpt?: string
		featuredImage?: ResolvedPostImage
	}

	interface Props {
		block: EditorBlock
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes as CoreLatestPostsAttributes | undefined)

	let posts = $derived((block.resolvedPosts ?? []) as ResolvedPost[])
	let showDate = $derived(attrs?.displayPostDate ?? false)
	let showImage = $derived(attrs?.displayFeaturedImage ?? false)

	function formatDate(dateStr: string): string {
		const date = new Date(dateStr)
		return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
	}

	function getThumbnail(image: ResolvedPostImage): string {
		const medium = image.sizes?.find((s) => s.name === 'MEDIUM')
		return medium?.sourceUrl ?? image.sourceUrl
	}
</script>

{#if posts.length > 0}
	<ul class="m-0 list-none p-0 [&>li:last-child]:mb-0 {attrs?.className ?? ''}">
		{#each posts as post}
			<li class="flex items-start gap-4">
				{#if showImage && post.featuredImage}
					<a href={post.uri} class="shrink-0 border-none" tabindex="-1" aria-hidden="true">
						<img
							src={getThumbnail(post.featuredImage)}
							alt=""
							class="h-16 w-16 object-cover"
							loading="lazy"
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
