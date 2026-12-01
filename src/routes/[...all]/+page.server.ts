/**
 * Every published page is prerendered (see `entries`). 'auto' also keeps the route
 * in the server build, so a page published since the last build renders on
 * request instead of 404ing while the rebuild it triggered is still running.
 */
export const prerender = 'auto'

import { fetchPublishedContent, uriToParam } from '#lib/server/content-index.ts'
import type { EntryGenerator } from './$types'

/**
 * Prerender every published page and post, not just the ones the crawler reaches
 * by following links from '/' — so an unlinked ("hidden") page is still built.
 */
export const entries: EntryGenerator = async () =>
	(await fetchPublishedContent()).map((item) => ({ all: uriToParam(item.uri) }))

import { PageContent } from '#lib/graphql/documents.ts'
import {
	assertGraphQLSucceeded,
	checkResponse,
	failRequest,
	graphqlQuery,
	reportGraphQLErrors
} from '#lib/utilities/graphql.ts'
import { error, isHttpError } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import { isNotAPage } from '#lib/server/not-a-page.ts'
import { buildPage } from '#lib/server/page.ts'

export const load: PageServerLoad = async function load({ params }) {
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

		// 404 unless the address resolved to content we render. Author and term
		// archives resolve to a node too, but with none of the fields queried here
		// (no id), and would otherwise render as an empty page.
		if (!pageData?.data?.nodeByUri?.id) {
			error(404, 'Not found')
		}

		return await buildPage(pageData.data.nodeByUri, { uri, preview: false })
	} catch (err: unknown) {
		// 404s and deliberate HTTP errors pass through as they are.
		if (isHttpError(err)) {
			throw err
		}

		// Anything else (timeout, network, bad JSON) is a backend failure.
		failRequest(500, `Failed to load ${uri}: ${err instanceof Error ? err.message : String(err)}`)
	}
}
