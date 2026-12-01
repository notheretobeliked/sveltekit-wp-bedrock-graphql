<script lang="ts">
	import type { BlockOf, ResolvedPost } from '#lib/types/wp-types.ts'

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

	function getThumbnail(
		image: NonNullable<ResolvedPost['featuredImage']>
	): string | null | undefined {
		const medium = image.sizes?.find((size) => size?.name === 'MEDIUM')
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
