import { describe, expect, it } from 'vitest'
import { isNotAPage } from './not-a-page'

describe('isNotAPage', () => {
	it.each([
		'/wp-login.php',
		'/.env',
		'/.well-known/security.txt',
		'/favicon.ico',
		'/apple-touch-icon.png',
		'/wp-admin',
		'/wp-admin/install.php',
		'/wp-content/uploads/x',
		'/WP-INCLUDES/',
		'/about/config.json'
	])('rejects %s', (path) => {
		expect(isNotAPage(path)).toBe(true)
	})

	it.each(['/', '/about', '/about/team', '/news/2026/a-post', '/wp-tips', '/admin'])(
		'keeps %s',
		(path) => {
			expect(isNotAPage(path)).toBe(false)
		}
	)
})
