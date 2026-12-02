import { describe, it, expect, vi } from 'vitest'

describe('site config defaults', () => {
	it('a site that sets nothing publishes pages and posts', async () => {
		vi.resetModules()
		vi.doMock('#site/config.ts', () => ({ lang: 'en' }))
		const config = await import('./site-config.ts')
		expect(config.contentTypes).toEqual(['PAGE', 'POST'])
	})

	it("uses the site's own settings", async () => {
		vi.resetModules()
		vi.doMock('#site/config.ts', () => ({ contentTypes: ['PAGE', 'SUSPECTS'] }))
		const config = await import('./site-config.ts')
		expect(config.contentTypes).toEqual(['PAGE', 'SUSPECTS'])
	})
})
