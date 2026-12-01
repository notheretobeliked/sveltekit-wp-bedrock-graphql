/** Backend and scanner paths that a WordPress page can never live at. */
const BACKEND_PATHS = /^\/(wp-admin|wp-content|wp-includes|wp-json|cgi-bin)(\/|$)/i

/**
 * Characters no page address contains. Dots: WordPress slugs never have them
 * (sanitize_title turns them into dashes), so a dot means a file or a probe.
 * The rest would let one page be requested under endless different addresses
 * (`/about?x=1` arriving percent-encoded as a path) or are simply junk.
 */
const NOT_IN_A_PATH = /[.?#&=<>"'`\\{}|^\s\x00-\x1f]/

const MAX_LENGTH = 200
const MAX_SEGMENTS = 8

/**
 * Addresses that can never be a WordPress page, so they can 404 without asking
 * WordPress. Pages published since the last build render on request, so without
 * this every bot probe (/wp-login.php, /.env, /wp-admin/) would cost a GraphQL
 * round trip. Non-Latin slugs are fine: only specific characters are refused.
 */
export function isNotAPage(path: string): boolean {
	return (
		path.length > MAX_LENGTH ||
		path.split('/').filter(Boolean).length > MAX_SEGMENTS ||
		NOT_IN_A_PATH.test(path) ||
		BACKEND_PATHS.test(path)
	)
}
