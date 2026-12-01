import { building } from '$app/environment'
import * as privateEnv from '$env/static/private'
import { error } from '@sveltejs/kit'

const { GRAPHQL_ENDPOINT } = privateEnv
// Optional in development; the backend requires it everywhere else.
const GRAPHQL_SECRET = (privateEnv as Record<string, string | undefined>).GRAPHQL_SECRET

/**
 * Throws an HTTP error whose detail is only shown where it is safe to.
 *
 * During a build the full message is thrown, so the build log says what broke.
 * At runtime the detail goes to the server log and visitors get a generic
 * message: backend errors name schema fields and internals.
 */
export function failRequest(status: number, detail: string): never {
	if (building) {
		error(status, detail)
	}
	console.error(detail)
	error(status, status === 502 ? 'Bad Gateway' : 'Internal Error')
}

export function checkResponse(response: Response) {
	const { headers, ok } = response
	if (response.status === 401) {
		failRequest(502, 'GraphQL backend refused the request: GRAPHQL_SECRET is missing or wrong')
	}
	if (!ok) {
		error(502, 'Bad Gateway')
	}

	if (!headers.get('content-type')?.includes('application/json')) {
		error(502, 'Bad Gateway: expected JSON data from GraphQL backend')
	}
}

interface GraphQLError {
	message?: string
	path?: (string | number)[]
}

interface GraphQLResponse {
	data?: unknown
	errors?: GraphQLError[]
}

/**
 * Formats the `errors` array of a GraphQL response into readable lines.
 *
 * WordPress answers a partially failed query with HTTP 200: the failing field
 * is null, everything else resolves, and `errors` carries the reason. Without
 * this the failure is invisible — the block just renders with a missing
 * attribute, which is far harder to trace than an outright error.
 */
export function describeGraphQLErrors(json: unknown): string[] {
	const errors = (json as GraphQLResponse | null | undefined)?.errors

	if (!Array.isArray(errors)) {
		return []
	}

	return errors.map((err) => {
		const message = err?.message ?? 'Unknown GraphQL error'
		const path = err?.path?.join('.')

		return path ? `${message} (at ${path})` : message
	})
}

/**
 * Logs any GraphQL errors on an otherwise successful response.
 *
 * Deliberately does not throw: the catch-all route is prerendered, so a single
 * bad field should not fail an entire build. Returns the messages so callers
 * can escalate if they want to.
 */
export function reportGraphQLErrors(json: unknown, context: string): string[] {
	const messages = describeGraphQLErrors(json)

	if (messages.length > 0) {
		console.error(`GraphQL errors (${context}):\n  ${messages.join('\n  ')}`)
	}

	return messages
}

/**
 * Throws 502 when the backend rejected the query outright.
 *
 * A rejected query — a field that no longer exists, a malformed document — comes
 * back as HTTP 200 with `errors` and no `data`, which is indistinguishable from
 * "no such page" and surfaces as a 404. WordPress keeps moving block attributes
 * between releases (7.0 dropped `textAlign` from core/heading, 7.1 dropped it from
 * core/post-title), and because the queries share one fragment a single removed
 * field takes down every route at once.
 *
 * Unlike reportGraphQLErrors this does throw, including during prerendering. That
 * is deliberate: a query the backend refuses yields no page to build, so failing
 * the build beats shipping a site of 404s. Partial failures — `errors` alongside
 * usable `data` — remain non-fatal and stay with reportGraphQLErrors.
 */
export function assertGraphQLSucceeded(json: unknown, context: string): void {
	const payload = json as GraphQLResponse | null | undefined
	const messages = describeGraphQLErrors(payload)

	if (messages.length > 0 && payload?.data == null) {
		failRequest(502, `GraphQL backend rejected the query (${context}): ${messages.join('; ')}`)
	}
}

interface GraphQLOptions {
	/** Preview token from WordPress */
	token?: string
	/** Give up after this long. Defaults to 20s while building, 5s at runtime. */
	timeoutMs?: number
}

export async function graphqlQuery(
	query: string,
	variables: Record<string, unknown>,
	options?: GraphQLOptions
): Promise<Response> {
	const headers: HeadersInit = {
		'content-type': 'application/json'
	}

	// Add preview token if provided
	if (options?.token) {
		headers['X-Preview-Token'] = options.token
	}

	// The backend only answers GraphQL requests that carry the shared secret.
	if (GRAPHQL_SECRET) {
		headers['X-GraphQL-Secret'] = GRAPHQL_SECRET
	}

	return fetch(GRAPHQL_ENDPOINT, {
		method: 'POST',
		headers,
		body: JSON.stringify({
			query,
			variables
		}),
		// 'no-store', not 'no-cache': Cloudflare Workers reject the latter.
		cache: 'no-store',
		// A stalled backend fails the request instead of hanging the render (or build).
		// Shorter at runtime: a visitor's request shouldn't hold a backend worker for long.
		signal: AbortSignal.timeout(options?.timeoutMs ?? (building ? 20_000 : 5_000))
	})
}
