import { describe, it, expect, vi } from 'vitest'

describe('site config defaults', () => {
	it('a site that sets nothing publishes pages and posts, with the reveal on', async () => {
		vi.resetModules()
		vi.doMock('#site/config.ts', () => ({ lang: 'en' }))
		const config = await import('./site-config.ts')
		expect(config.contentTypes).toEqual(['PAGE', 'POST'])
		expect(config.reveal).toBe(true)
	})

	it("uses the site's own settings", async () => {
		vi.resetModules()
		vi.doMock('#site/config.ts', () => ({ contentTypes: ['PAGE', 'SUSPECTS'], reveal: false }))
		const config = await import('./site-config.ts')
		expect(config.contentTypes).toEqual(['PAGE', 'SUSPECTS'])
		expect(config.reveal).toBe(false)
	})
})
