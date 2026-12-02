import { describe, it, expect, vi } from 'vitest'

// Font families are the site's (src/site/config.ts). The test brings its own,
// so it holds whatever a site configures.
vi.mock('#site/config.ts', () => ({
	fontFamilyClasses: { sans: 'font-sans', serif: 'font-serif' }
}))

const { classNames, textAlignClass } = await import('./utilities')

describe('classNames', () => {
	it('returns empty string when all args are null/undefined', () => {
		expect(classNames(null, null, null, null)).toBe('')
		expect(classNames(undefined, undefined, undefined, undefined)).toBe('')
	})

	it("maps fontSize to WordPress's own class for that size", () => {
		expect(classNames('sm', null, null, null)).toBe('has-sm-font-size')
		expect(classNames('lg', null, null, null)).toBe('has-lg-font-size')
		// WordPress separates digits from letters in the class name.
		expect(classNames('2xl', null, null, null)).toBe('has-2-xl-font-size')
	})

	it("maps fontFamily to the site's class for that family", () => {
		expect(classNames(null, null, null, 'sans')).toBe('font-sans')
		expect(classNames(null, null, null, 'serif')).toBe('font-serif')
	})

	it('ignores unknown fontFamily values', () => {
		expect(classNames(null, null, null, 'comic-sans')).toBe('')
	})

	it('maps text alignment (skips left as default)', () => {
		expect(classNames(null, null, 'left', null)).toBe('')
		expect(classNames(null, null, 'center', null)).toBe('text-center')
		expect(classNames(null, null, 'right', null)).toBe('text-right')
	})

	it('maps textColor to text-{color} class', () => {
		expect(classNames(null, 'white', null, null)).toBe('text-white')
		expect(classNames(null, 'primary', null, null)).toBe('text-primary')
	})

	it('combines multiple attributes', () => {
		const result = classNames('lg', 'white', 'center', 'sans')
		expect(result).toBe('has-lg-font-size font-sans text-center text-white')
	})
})

describe('textAlignClass', () => {
	it('maps the textAlign attribute', () => {
		expect(textAlignClass('center')).toBe('text-center')
		expect(textAlignClass('justify')).toBe('text-justify')
	})

	it('falls back to a has-text-align-* class', () => {
		expect(textAlignClass(null, 'wp-block-heading has-text-align-right')).toBe('text-right')
		expect(textAlignClass(undefined, null, 'has-text-align-left custom')).toBe('text-left')
	})

	it('prefers the attribute over a class', () => {
		expect(textAlignClass('center', 'has-text-align-right')).toBe('text-center')
	})

	it('is empty when nothing is set', () => {
		expect(textAlignClass(null, '', null)).toBe('')
		expect(textAlignClass('unknown')).toBe('')
	})
})
