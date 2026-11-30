/** Backend and scanner paths that a WordPress page can never live at. */
const BACKEND_PATHS = /^\/(wp-admin|wp-content|wp-includes|wp-json|cgi-bin)(\/|$)/i

/**
 * Addresses that can never be a WordPress page, so they can 404 without asking
 * WordPress. Pages published since the last build render on request, so without
 * this every bot probe (/wp-login.php, /.env, /wp-admin/) would cost a GraphQL
 * round trip. WordPress slugs never contain dots (sanitize_title turns them into
 * dashes), so anything with one is a file or a probe.
 */
export function isNotAPage(path: string): boolean {
	return path.includes('.') || BACKEND_PATHS.test(path)
}
