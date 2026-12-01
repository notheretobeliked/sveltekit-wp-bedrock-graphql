/**
 * The GraphQL documents sent to WordPress, assembled from their parts.
 *
 * The page and preview queries share every fragment (the template's and the
 * site's), so a block or field added once is fetched in both.
 */
import pageQuery from './query/page.graphql?raw'
import previewQuery from './query/preview-by-id.graphql?raw'
import menuQuery from './query/menu.graphql?raw'
import sitemapQuery from './query/sitemap.graphql?raw'
import contentFragments from './fragments/content.graphql?raw'
import blockFragments from './fragments/blocks.graphql?raw'
import siteFragments from '#site/fragments.graphql?raw'

const withFragments = (query: string) =>
	[query, contentFragments, blockFragments, siteFragments].join('\n')

export const PageContent = withFragments(pageQuery)
export const PreviewById = withFragments(previewQuery)
export const PrimaryMenu = menuQuery
export const Sitemap = sitemapQuery

/** Every document, by name, for validating against the schema snapshot. */
export const documents = { PageContent, PreviewById, PrimaryMenu, Sitemap }
