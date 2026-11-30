/**
 * Every published page is prerendered (see `entries`). 'auto' also keeps the route
 * in the server build, so a page published since the last build renders on
 * request instead of 404ing while the rebuild it triggered is still running.
 */
export const prerender = 'auto'

import { fetchPublishedContent, uriToParam } from '$lib/server/content-index'
import type { EntryGenerator } from './$types'

/**
 * Prerender every published page and post, not just the ones the crawler reaches
 * by following links from '/' — so an unlinked ("hidden") page is still built.
 */
export const entries: EntryGenerator = async () =>
	(await fetchPublishedContent()).map((item) => ({ all: uriToParam(item.uri) }))

import PageContent from '$lib/graphql/query/page.graphql?raw'
import {
	assertGraphQLSucceeded,
	checkResponse,
	graphqlQuery,
	reportGraphQLErrors
} from '$lib/utilities/graphql'
import { error, isHttpError } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import type { EditorBlock } from '$lib/types/wp-types'
import { flatListToHierarchical, normalizeAssetUrlsInObject } from '$lib/server/utilities'
import { isNotAPage } from '$lib/server/not-a-page'
import { pageSeo } from '$lib/server/seo'

export const load: PageServerLoad = async function load({ params, url, fetch }) {
	const uri = `/${params.all || ''}`.replace(/\/+/g, '/') // Normalize multiple slashes

	// Files, dot-paths and backend probes: answer without asking WordPress.
	if (isNotAPage(uri)) {
		error(404, 'Not a page route')
	}

	try {
		const pageResponse = await graphqlQuery(PageContent, { uri: uri })
		checkResponse(pageResponse)
		const pageData = await pageResponse.json()

		// A rejected query has no `data` at all; that is a broken contract with the
		// backend, not a missing page, so it must not fall through to the 404 below.
		assertGraphQLSucceeded(pageData, `page ${uri}`)

		// Partial failures come back as HTTP 200 with a populated `errors` array;
		// surface them rather than silently rendering blocks with missing attributes.
		reportGraphQLErrors(pageData, `page ${uri}`)

		// Only throw 404 if we truly have no page data to work with
		if (!pageData?.data?.nodeByUri) {
			error(404, `Page not found for URI: ${uri}`)
		}

		// Normalize asset URLs in page data if CDN is configured
		normalizeAssetUrlsInObject(pageData)

		const node = pageData.data.nodeByUri

		let editorBlocks: EditorBlock[] = node.editorBlocks
			? flatListToHierarchical(node.editorBlocks, {}, pageData.data)
			: []

		// Attach post-level context to blocks (for CorePostDate, CorePostFeaturedImage on single pages)
		const rawFeaturedImage = node.featuredImage as Record<string, unknown> | undefined
		const postContext = {
			postTitle: node.title as string | undefined,
			postDate: node.date as string | undefined,
			postUri: uri,
			postFeaturedImage: (rawFeaturedImage?.node ?? rawFeaturedImage) as Record<string, unknown> | undefined,
		}

		function attachPostContext(blocks: EditorBlock[]): void {
			for (const block of blocks) {
				Object.assign(block, postContext)
				if (block.children) attachPostContext(block.children)
			}
		}

		if (postContext.postDate || postContext.postFeaturedImage) {
			attachPostContext(editorBlocks)
		}

		return {
			data: pageData.data,
			uri: uri,
			editorBlocks: editorBlocks,
			seo: pageSeo(node.seo, uri),
			noindex: node.noindex === true
		}
	} catch (err: unknown) {
		console.error('Server Error:', err)

		// Check if it's already an HTTP error (like a 404)
		if (isHttpError(err)) {
			throw err
		}

		// Check if it's a response with status
		if (err instanceof Response) {
			const status = err.status
			if (status === 404) {
				error(404, `Page not found for URI: ${uri}`)
			}
			error(status || 500, `Error fetching page: ${await err.text()}`)
		}

		// For errors with status property (from GraphQL or other sources)
		const httpError = err as { status?: number; message?: string }
		if (httpError.status === 404 ||
		    (httpError.message && httpError.message.includes('not found'))) {
			error(404, httpError.message || `Page not found for URI: ${uri}`)
		}

		// For any other error
		const errorMessage = err instanceof Error ? err.message : 'Internal Server Error'
		error(500, errorMessage)
	}
}
