import { describe, expect, it, vi } from 'vitest'

vi.mock('$env/static/public', () => ({ PUBLIC_SITE_URL: 'https://example.com' }))

const { fallbackSeo, pageSeo } = await import('./seo')

describe('pageSeo', () => {
	it('moves an absolute backend URL onto the site host', () => {
		expect(
			pageSeo({ title: 'A', opengraphUrl: 'http://backend.test/about/' }, '/about').opengraphUrl
		).toBe('https://example.com/about/')
	})

	it('accepts a URL already made relative', () => {
		expect(pageSeo({ opengraphUrl: '/' }, '/').opengraphUrl).toBe('https://example.com/')
	})

	it('falls back when there is no SEO or no URL', () => {
		expect(pageSeo(null, '/x')).toEqual(fallbackSeo('/x'))
		expect(pageSeo({ title: 'A' }, '/x')).toEqual(fallbackSeo('/x'))
	})
})
