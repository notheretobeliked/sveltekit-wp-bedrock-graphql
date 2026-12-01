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
		'/about/config.json',
		'/about?x=123',
		'/?p=12',
		'/a&b',
		'/a=b',
		'/a b',
		'/a/b/c/d/e/f/g/h/i',
		'/' + 'a'.repeat(201)
	])('rejects %s', (path) => {
		expect(isNotAPage(path)).toBe(true)
	})

	it.each([
		'/',
		'/about',
		'/about/team',
		'/news/2026/a-post',
		'/wp-tips',
		'/admin',
		'/مرحبا/عن',
		'/a/b/c/d/e/f/g/h'
	])(
		'keeps %s',
		(path) => {
			expect(isNotAPage(path)).toBe(false)
		}
	)
})
