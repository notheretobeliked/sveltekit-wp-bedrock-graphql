import { WORDPRESS_URL } from '$env/static/private'
import PreviewById from '$lib/graphql/query/preview-by-id.graphql?raw'
import { checkResponse, graphqlQuery, reportGraphQLErrors } from '$lib/utilities/graphql'
import { error, isHttpError, isRedirect, redirect } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import type { EditorBlock } from '$lib/types/wp-types'
import { flatListToHierarchical, normalizeAssetUrlsInObject } from '$lib/server/utilities'

export const prerender = false // Disable prerendering for preview functionality

/**
 * The backend's own preview URL for a post. WordPress checks the editor is
 * signed in (sending them to log in if not), mints a fresh token and redirects
 * back here, so it is where to go whenever we have no usable token.
 */
function backendPreviewUrl(url: URL, id: string): string {
	const backend = new URL(WORDPRESS_URL)
	backend.pathname = '/'
	if (url.searchParams.has('page_id')) {
		backend.searchParams.set('page_id', id)
	} else {
		backend.searchParams.set('p', id)
		const postType = url.searchParams.get('post_type')
		if (postType) backend.searchParams.set('post_type', postType)
	}
	backend.searchParams.set('preview', 'true')
	return backend.href
}

/** Whether the backend still recognises a preview token (they last an hour). */
async function tokenIsValid(token: string): Promise<boolean> {
	try {
		const response = await fetch(new URL('/wp-json/sveltekit/v1/validate-token', WORDPRESS_URL), {
			method: 'POST',
			headers: { 'X-Preview-Token': token },
			cache: 'no-store'
		})
		// Only a clear "no" counts: if the check itself fails, fall through to the 404.
		return response.status !== 401
	} catch {
		return true
	}
}

export const load: PageServerLoad = async function load({ url }) {
	// Check if this is a preview request
	const isPreview = url.searchParams.has('preview') || url.searchParams.has('p') || url.searchParams.has('page_id')
	const previewId = url.searchParams.get('p') || url.searchParams.get('page_id')
	const previewToken = url.searchParams.get('token')

	// Handle authentication for previews
	let authResult: { authenticated: boolean; token?: string } = { authenticated: false }
	if (isPreview) {
		if (previewToken) {
			authResult = {
				authenticated: true,
				token: previewToken
			}
		} else {
			// No token: the backend signs the editor in and sends them back with one.
			// (wp-login.php can't do this itself, it refuses to redirect to another host.)
			if (!previewId) error(400, 'Preview requires a post ID')
			throw redirect(302, backendPreviewUrl(url, previewId))
		}
	}

	try {
		let pageResponse: Response

		if (isPreview && previewId && previewToken) {
			// Use preview query by ID with token authentication
			pageResponse = await graphqlQuery(
				PreviewById,
				{ id: previewId },
				{ token: previewToken }
			)
		} else {
			// Fallback - shouldn't normally reach here
			error(400, 'Preview requires a post ID and token')
		}

		checkResponse(pageResponse)
		const pageData = await pageResponse.json()

		// Handle GraphQL errors. Preview is not prerendered and is the surface where
		// a broken query needs to be obvious, so any error here is fatal.
		if (reportGraphQLErrors(pageData, 'preview').length > 0) {
			error(500, 'GraphQL query failed')
		}

		// Check if we have content - try both page and post
		const node = pageData?.data?.page || pageData?.data?.post

		if (!node) {
			// An expired token looks the same as a missing post: the backend answers
			// null. Editors hit this from a tab left open for over an hour. Ask the
			// backend for a fresh token; a fresh one is valid, so this can't loop.
			if (previewId && previewToken && !(await tokenIsValid(previewToken))) {
				throw redirect(302, backendPreviewUrl(url, previewId))
			}
			error(404, `Preview not found for post ID: ${previewId}`)
		}

		// Validate preview status
		if (node.status && !['publish', 'draft', 'auto-draft', 'private', 'pending', 'future', 'inherit'].includes(node.status)) {
			error(404, 'Preview not available')
		}

		// Normalize asset URLs
		normalizeAssetUrlsInObject(pageData)

		let editorBlocks: EditorBlock[] = node?.editorBlocks
			? flatListToHierarchical(node.editorBlocks, {}, pageData.data)
			: []

		return {
			data: pageData.data,
			uri: '/',
			editorBlocks: editorBlocks,
			isPreview: true,
			// Previews are reachable by URL with a token; keep them out of search engines.
			noindex: true,
			authenticated: authResult.authenticated,
			previewData: {
				status: node.status || 'unknown',
				lastModified: node.modified || node.date,
				canEdit: authResult.authenticated
			}
		}
	} catch (err: unknown) {
		// Check if it's already an HTTP error (like a 404) or a redirect
		if (isHttpError(err) || isRedirect(err)) {
			throw err
		}

		// Check if it's a response with status
		if (err instanceof Response) {
			const status = err.status
			error(status || 500, `Error fetching preview: ${await err.text()}`)
		}

		// For errors with status property
		const httpError = err as { status?: number; message?: string }
		if (httpError.status) {
			error(httpError.status, httpError.message || 'Preview error')
		}

		// For any other error
		const errorMessage = err instanceof Error ? err.message : 'Internal Server Error'
		error(500, errorMessage)
	}
}
