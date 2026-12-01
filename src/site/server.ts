import type { BlockResolver, ContentNode, PageContext } from '#lib/server/page.ts'
import type { EditorBlock } from '#lib/types/wp-types.ts'
import type { Seo } from '#lib/server/seo.ts'

/**
 * SITE-OWNED. Server-side hooks into how pages are loaded. They run for both
 * published pages and previews. The template never changes this file.
 */

/**
 * Extra data for specific blocks, keyed by block name. A resolver receives the
 * block and attaches what its component needs:
 *
 *   'acf/latest-projects': async (block, { token }) => {
 *     const response = await graphqlQuery(LatestProjects, {}, { token })
 *     block.projects = (await response.json()).data.projects.nodes
 *   }
 */
export const blockResolvers: Record<string, BlockResolver> = {}

interface BasePage {
	node: ContentNode
	uri: string
	editorBlocks: EditorBlock[]
	seo: Seo
	noindex: boolean
}

/**
 * Extra page data, merged into what the page components receive. Return fields
 * to add them, or fields named like the base ones (`seo`, `noindex`) to replace
 * them. `throw error(404)` here to hide a page.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function extendPage(page: BasePage, context: PageContext) {
	return {}
}

/**
 * Extra layout data, available on every page as `page.data`: a footer menu,
 * site-wide settings. Fetch once and reuse where you can; this runs per page.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function extendLayout(context: { uri: string }) {
	return {}
}
