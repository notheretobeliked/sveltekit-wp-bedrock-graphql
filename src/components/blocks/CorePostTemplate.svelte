<script lang="ts">
	import type { BlockOf, EditorBlock, PostImage, ResolvedPost } from '#lib/types/wp-types.ts'
	import { blockLayout } from '#lib/utilities/block-attributes.ts'
	import BlockRenderer from '#components/BlockRenderer.svelte'

	interface Props {
		/** CoreQuery hands its posts to the template to iterate over. */
		block: BlockOf<'CorePostTemplate'> & { resolvedPosts?: ResolvedPost[] }
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let resolvedPosts = $derived((block.resolvedPosts ?? []).filter((post) => post != null))
	let children = $derived(block.children ?? [])

	let layout = $derived(blockLayout(attrs?.layout) ?? { type: 'default', columnCount: 1 })

	let columnCount = $derived(layout.columnCount ?? 1)
	let isGrid = $derived(layout.type === 'grid')

	let gridClasses = $derived.by(() => {
		if (!isGrid || columnCount === 1) return 'grid grid-cols-1 gap-4'
		if (columnCount === 2) return 'grid grid-cols-1 md:grid-cols-2 gap-4'
		if (columnCount === 3) return 'grid grid-cols-1 md:grid-cols-3 gap-4'
		if (columnCount === 4) return 'grid grid-cols-1 md:grid-cols-4 gap-4'
		if (columnCount === 5) return 'grid grid-cols-1 md:grid-cols-5 gap-4'
		if (columnCount === 6) return 'grid grid-cols-1 md:grid-cols-6 gap-4'
		return 'grid grid-cols-1 gap-4'
	})

	/** Recursively attach current post context onto a block and all its descendants */
	/** The post's featured image in the shape CorePostFeaturedImage reads. */
	function postImage(post: ResolvedPost): PostImage | undefined {
		const image = post.featuredImage
		if (!image) return undefined
		const sizes = (image.sizes ?? []).filter((size) => size != null)
		return {
			altText: image.altText,
			sizes: sizes.length ? sizes : [{ sourceUrl: image.sourceUrl }]
		}
	}

	function withPostContext(childBlock: EditorBlock, post: ResolvedPost): EditorBlock {
		return {
			...childBlock,
			postTitle: post.title ?? undefined,
			postDate: post.date ?? undefined,
			postUri: post.uri ?? undefined,
			postFeaturedImage: postImage(post),
			children: childBlock.children?.map((child) => withPostContext(child, post))
		}
	}
</script>

<div class="{gridClasses} max-w-none">
	{#each resolvedPosts as post}
		<div class="post-item flex flex-col gap-1 md:gap-2">
			<a href={post.uri} class="contents cursor-pointer">
				{#each children as childBlock}
					<BlockRenderer block={withPostContext(childBlock, post)} forceFull />
				{/each}
			</a>
		</div>
	{/each}
</div>
