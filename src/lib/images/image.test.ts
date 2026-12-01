import { describe, expect, it } from 'vitest'
import { imageSources, isSafeImageUrl, layoutSizes, toImage } from './image.ts'

const size = (width: number, height = width / 2) => ({
	sourceUrl: `/uploads/photo-${width}x${height}.jpg`,
	width: String(width),
	height: String(height)
})

describe('isSafeImageUrl', () => {
	it.each(['https://cms.example.com/a.jpg', 'http://x.test/a.jpg', '/uploads/a.jpg'])(
		'accepts %s',
		(url) => expect(isSafeImageUrl(url)).toBe(true)
	)
	it.each(['javascript:alert(1)', 'data:image/png;base64,AAAA', 'uploads/a.jpg', '', null, 5])(
		'rejects %s',
		(url) => expect(isSafeImageUrl(url)).toBe(false)
	)
})

describe('toImage', () => {
	it('reads a media item: sizes sorted, the original included', () => {
		const image = toImage({
			altText: 'A photo',
			sourceUrl: '/uploads/photo.jpg',
			mediaDetails: { width: 3000, height: 1500, sizes: [size(1200), size(300), null] }
		})
		expect(image?.alt).toBe('A photo')
		expect(image?.sizes.map((s) => s.width)).toEqual([300, 1200, 3000])
	})

	it('reads a query-loop image, whose sizes sit at the top level', () => {
		const image = toImage({ altText: 'x', sourceUrl: '/a.jpg', sizes: [size(600), size(300)] })
		expect(image?.sizes.map((s) => s.width)).toEqual([300, 600])
	})

	it('drops duplicate widths, unsafe addresses and sizes without dimensions', () => {
		const image = toImage({
			sizes: [
				size(300),
				size(300),
				{ sourceUrl: 'javascript:alert(1)', width: '900', height: '450' },
				{ sourceUrl: '/no-dimensions.jpg', width: null, height: null }
			]
		})
		expect(image?.sizes).toEqual([{ url: '/uploads/photo-300x150.jpg', width: 300, height: 150 }])
	})

	it('lets the caller set the alt text, including an empty one', () => {
		expect(toImage({ altText: 'from WordPress', sizes: [size(300)] }, { alt: '' })?.alt).toBe('')
	})

	it('falls back to a bare address when no size has dimensions', () => {
		expect(toImage({ sizes: [] }, { url: '/uploads/a.jpg' })?.sizes).toEqual([
			{ url: '/uploads/a.jpg', width: 0, height: 0 }
		])
	})

	it('returns null when there is nothing safe to show', () => {
		expect(toImage(null)).toBeNull()
		expect(toImage({ sizes: [] }, { url: 'javascript:alert(1)' })).toBeNull()
	})
})

describe('imageSources', () => {
	const image = toImage({ sizes: [300, 600, 900, 1600, 2400, 4000].map((w) => size(w)) })!

	it('offers nothing when images are off', () => {
		expect(imageSources(image, { mode: 'none' })).toBeNull()
	})

	it('serves one small file in low mode', () => {
		const low = imageSources(image, { mode: 'low' })
		expect(low?.src).toBe('/uploads/photo-300x150.jpg')
		expect(low?.srcset).toBeUndefined()
	})

	it('offers every size up to the cap in high mode', () => {
		const high = imageSources(image, { mode: 'high', layout: 'full' })
		expect(high?.srcset).toContain('photo-2400x1200.jpg 2400w')
		expect(high?.srcset).not.toContain('4000')
		expect(high?.src).toBe('/uploads/photo-1600x800.jpg')
		expect(high?.sizes).toBe('100vw')
	})

	it('reports the same dimensions in every mode, so nothing shifts when an image sharpens', () => {
		const low = imageSources(image, { mode: 'low' })
		const high = imageSources(image, { mode: 'high' })
		expect([low?.width, low?.height]).toEqual([2400, 1200])
		expect([high?.width, high?.height]).toEqual([2400, 1200])
	})

	it('lets a lazy image measure its own box where the browser can', () => {
		expect(imageSources(image, { mode: 'high', lazy: true })?.sizes).toMatch(/^auto, /)
	})

	it('uses a sizes attribute the caller gives', () => {
		expect(imageSources(image, { mode: 'high', sizes: '4rem' })?.sizes).toBe('4rem')
	})

	it('still serves an image that is larger than the cap in every size', () => {
		const huge = toImage({ sizes: [size(3000), size(5000)] })!
		expect(imageSources(huge, { mode: 'high' })?.src).toBe('/uploads/photo-3000x1500.jpg')
	})

	it('serves a bare address as it is', () => {
		const bare = toImage({ sizes: [] }, { url: '/uploads/a.svg' })!
		expect(imageSources(bare, { mode: 'high' })).toEqual({ src: '/uploads/a.svg' })
	})
})

describe('layoutSizes', () => {
	it("caps at the site's content and wide widths", () => {
		expect(layoutSizes('content')).toMatch(/^\(min-width: \S+\) \S+, 100vw$/)
		expect(layoutSizes('wide')).not.toBe(layoutSizes('content'))
		expect(layoutSizes('full')).toBe('100vw')
	})
})
