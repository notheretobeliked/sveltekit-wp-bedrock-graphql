import type { Handle } from '@sveltejs/kit/hooks'
import { lang } from '#site/config.ts'

/**
 * Security headers for responses the server generates: pages rendered on
 * request, previews, API routes and error pages. Prerendered pages and static
 * files never pass through here; on Cloudflare they get the same headers from
 * static/_headers. Keep the two lists in sync.
 */
const securityHeaders: Record<string, string> = {
	'x-content-type-options': 'nosniff',
	'referrer-policy': 'strict-origin-when-cross-origin',
	'x-frame-options': 'SAMEORIGIN',
	'permissions-policy': 'camera=(), microphone=(), geolocation=()',
	'strict-transport-security': 'max-age=31536000'
}

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event, {
		// The page language is the site's (src/site/config.ts), not hard-coded in app.html.
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	})

	for (const [name, value] of Object.entries(securityHeaders)) {
		// A route's own choice wins (the preview route sets a stricter referrer policy).
		if (!response.headers.has(name)) {
			response.headers.set(name, value)
		}
	}

	return response
}
