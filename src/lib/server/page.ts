import type { ContentFieldsFragment } from '#lib/graphql/generated.ts'
import type { EditorBlock } from '#lib/types/wp-types.ts'
import { toImage } from '#lib/images/image.ts'
import { flatListToHierarchical, normalizeAssetUrlsInObject } from '#lib/server/utilities.ts'
import { pageSeo } from '#lib/server/seo.ts'
import { blockResolvers, extendPage } from '#site/server.ts'

/** What a block resolver or page extension knows about the request. */
export interface PageContext {
	/** The page's path, e.g. `/about`. `/` for previews. */
	uri: string
	/** True when rendering an editor's preview. */
	preview: boolean
	/** The preview token, to pass to `graphqlQuery` when fetching unpublished data. */
	token?: string
}

/**
 * A content node as the page query returns it: the ContentFields fragment,
 * including whatever the site adds through SiteNodeFields.
 */
export type ContentNode = ContentFieldsFragment

/**
 * Fetches extra data for one kind of block and attaches it to the block.
 * Registered per block name in src/site/server.ts.
 */
export type BlockResolver = (block: EditorBlock, context: PageContext) => void | Promise<void>

function walk(blocks: EditorBlock[], visit: (block: EditorBlock) => void): void {
	for (const block of blocks) {
		visit(block)
		if (block.children) walk(block.children, visit)
	}
}

/**
 * Turns a content node from WordPress into what the page components render.
 * Shared by the catch-all route and the preview route, so the two always build
 * a page the same way:
 *
 * 1. rewrite backend URLs (relative links, CDN for assets),
 * 2. nest the flat block list,
 * 3. give blocks the post's title, date and featured image,
 * 4. run the site's block resolvers,
 * 5. add whatever the site's `extendPage` returns.
 */
export async function buildPage(node: ContentNode, context: PageContext) {
	normalizeAssetUrlsInObject(node)

	// Not every content type has a title, blocks or a featured image, so each is
	// read only where the query returned it.
	const title = 'title' in node ? (node.title ?? undefined) : undefined
	const flatBlocks = 'editorBlocks' in node ? node.editorBlocks : undefined
	const image = 'featuredImage' in node ? node.featuredImage?.node : undefined

	const content: ContentNode = { ...node }
	if ('editorBlocks' in content) delete content.editorBlocks

	const editorBlocks: EditorBlock[] = flatBlocks
		? flatListToHierarchical(
				flatBlocks.filter((block) => block != null),
				{},
				{ nodeByUri: { title } }
			)
		: []

	// Post-level context for CorePostTitle, CorePostDate, CorePostFeaturedImage and friends.
	const postFeaturedImage = toImage(image) ?? undefined
	const postContext = {
		postTitle: title,
		postDate: node.date ?? undefined,
		postUri: context.uri,
		postFeaturedImage
	}
	if (postContext.postTitle || postContext.postDate || postContext.postFeaturedImage) {
		walk(editorBlocks, (block) => Object.assign(block, postContext))
	}

	// The page's main image: the first image block within the first few top-level
	// blocks. Image.svelte loads it first and, unless the site is strict, sharp.
	const imageBlocks = new Set(['core/image', 'core/post-featured-image'])
	let mainImage: EditorBlock | undefined
	walk(editorBlocks.slice(0, 3), (block) => {
		if (!mainImage && block.name && imageBlocks.has(block.name)) mainImage = block
	})
	if (mainImage) mainImage.priorityImage = true

	// Whether the content draws its own title. Titles inside a query loop are
	// other posts' titles, so the search doesn't go into one.
	const hasTitleBlock = (blocks: EditorBlock[]): boolean =>
		blocks.some(
			(block) =>
				block.name === 'core/post-title' ||
				(block.name !== 'core/query' && hasTitleBlock(block.children ?? []))
		)

	const pending: Promise<void>[] = []
	walk(editorBlocks, (block) => {
		const resolve = block.name ? blockResolvers[block.name] : undefined
		if (resolve) pending.push(Promise.resolve(resolve(block, context)))
	})
	await Promise.all(pending)

	const page = {
		/** The content node, without its blocks (those are in `editorBlocks`). */
		node: content,
		uri: context.uri,
		editorBlocks,
		/**
		 * True when the content has a post title block, which then draws the title.
		 * A site that draws titles itself (in PageBody) checks this first, so a
		 * title never shows twice.
		 */
		hasTitleBlock: hasTitleBlock(editorBlocks),
		seo: pageSeo(node.seo, context.uri),
		noindex: node.noindex === true
	}

	return { ...page, ...(await extendPage(page, context)) }
}

export type Page = Awaited<ReturnType<typeof buildPage>>
