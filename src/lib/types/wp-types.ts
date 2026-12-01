import type {
	CommonBlockFieldsFragment,
	ResolvedPostFieldsFragment
} from '#lib/graphql/generated.ts'

/**
 * Block types come from the page query itself. `CommonBlockFieldsFragment` is
 * what codegen makes of lib/graphql/fragments/blocks.graphql plus the site's
 * src/site/fragments.graphql: one member per block type, holding exactly the
 * fields the query selects. A component that reads a field the query doesn't
 * ask for, or one WordPress has renamed, fails `pnpm check` after `pnpm codegen`.
 */
type QueriedBlock = CommonBlockFieldsFragment

/** Every block type name in the schema, e.g. 'CoreParagraph' or 'AcfHero'. */
export type BlockType = QueriedBlock['__typename']

/** What the server adds to a block after the query (lib/server/page.ts, CoreQuery, CorePostTemplate). */
export interface BlockExtras {
	/** Inner blocks, nested from the flat list by flatListToHierarchical. */
	children?: EditorBlock[]
	/** Pagination metadata for CoreQuery blocks. */
	paginationData?: {
		currentPage: number
		totalPages: number
		baseUri: string
		perPage: number
		totalPosts: number
	}
	/** Post context: the page's own, or the post of a CorePostTemplate iteration. */
	postTitle?: string
	postDate?: string
	postUri?: string
	postFeaturedImage?: PostImage
}

/** A post's featured image: its alt text and every size WordPress generated. */
export interface PostImage {
	altText?: string | null
	sizes: Array<{
		name?: string | null
		sourceUrl?: string | null
		width?: string | null
		height?: string | null
	}>
}

/**
 * One block type, as queried. A block component types its prop with this:
 *
 *   let { block }: { block: BlockOf<'CoreParagraph'> } = $props()
 *
 * and `block.attributes` then has the paragraph's queried attributes, no cast.
 */
export type BlockOf<T extends BlockType> = Extract<QueriedBlock, { __typename: T }> & BlockExtras

/** A post as CoreQuery and CoreLatestPosts receive it (the ResolvedPostFields fragment). */
export type ResolvedPost = ResolvedPostFieldsFragment

/**
 * Attributes of a block whose type isn't known: the handful BlockRenderer and
 * the shared utilities read on any block, and everything else as `unknown`.
 */
export interface BlockAttributes {
	align?: string | null
	backgroundColor?: string | null
	textColor?: string | null
	className?: string | null
	verticalAlignment?: string | null
	style?: unknown
	[key: string]: unknown
}

/**
 * Any block, when its type isn't known: what BlockRenderer receives and what a
 * container passes down as children. Every `BlockOf<...>` is assignable to it.
 */
export type EditorBlock = BlockExtras & {
	__typename?: string
	name?: string | null
	type?: string | null
	clientId?: string | null
	parentClientId?: string | null
	attributes?: BlockAttributes | null
}

/**
 * Menu item with `current` flag added by +layout.server.ts
 */
export interface MenuItem {
	label?: string | null
	order?: number | null
	uri?: string | null
	current?: boolean
}

/**
 * Image size data used by utilities (getSrcSet, findImageSizeData)
 * and the Image atom component.
 */
export type ImageSize = {
	name: string
	sourceUrl: string
	width: number
	height: number
}

/**
 * Image object from Yoast SEO data, used by OpenGraph and Twitter components.
 */
export type ImageObject = {
	altText?: string | null
	caption?: string | null
	mediaDetails?: {
		sizes?: Array<{
			name?: string | null
			sourceUrl?: string | null
			width?: string | null
			height?: string | null
		} | null> | null
	} | null
}
