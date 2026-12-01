import { describe, expect, it } from 'vitest'
import { fallbackSeo, pageSeo } from './seo.ts'

// The mock env sets PUBLIC_SITE_URL = 'https://example.com'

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
