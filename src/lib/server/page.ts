import type { EditorBlock } from '#lib/types/wp-types.ts'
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

/** A content node as returned by the ContentFields fragment. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- shaped by the query; sites add their own fields
export type ContentNode = Record<string, any>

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

	const { editorBlocks: flatBlocks, ...content } = node
	const editorBlocks: EditorBlock[] = flatBlocks
		? flatListToHierarchical(flatBlocks, {}, { nodeByUri: node })
		: []

	// Post-level context for CorePostDate, CorePostFeaturedImage and friends.
	const featuredImage = node.featuredImage as Record<string, unknown> | undefined
	const postContext = {
		postTitle: node.title as string | undefined,
		postDate: node.date as string | undefined,
		postUri: context.uri,
		postFeaturedImage: (featuredImage?.node ?? featuredImage) as Record<string, unknown> | undefined
	}
	if (postContext.postDate || postContext.postFeaturedImage) {
		walk(editorBlocks, (block) => Object.assign(block, postContext))
	}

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
		seo: pageSeo(node.seo, context.uri),
		noindex: node.noindex === true
	}

	return { ...page, ...(await extendPage(page, context)) }
}

export type Page = Awaited<ReturnType<typeof buildPage>>
