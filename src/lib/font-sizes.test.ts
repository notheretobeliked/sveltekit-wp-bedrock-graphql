import { describe, it, expect } from 'vitest'
import {
	fontSizeClass,
	fontSizeRules,
	fontSizeTokens,
	presetSlug,
	withFontSizeRules
} from './font-sizes.js'

const theme = `
/* A comment that mentions --text-ghost: 1rem; is not a token. */
@theme {
	--color-black: #000;
	--text-*: initial;
	--text-sm: 0.875rem;
	--text-sm--line-height: 1.3;
	--text-2xl: 2.875rem;
	--text-2xl--line-height: 1.2;
	--text-2xl--letter-spacing: -0.01em;
	--text-display: 5rem;
	--text-shadow-lg: 0 2px 4px #000;
}`

describe('presetSlug', () => {
	it('writes a slug the way WordPress does in class names', () => {
		expect(presetSlug('lg')).toBe('lg')
		expect(presetSlug('2xl')).toBe('2-xl')
		expect(presetSlug('h1')).toBe('h-1')
		expect(presetSlug('extraLarge')).toBe('extra-large')
		expect(presetSlug('x-large')).toBe('x-large')
	})

	it('names the class', () => {
		expect(fontSizeClass('3xl')).toBe('has-3-xl-font-size')
	})
})

describe('fontSizeTokens', () => {
	it('finds the sizes, not their sub-tokens, resets, shadows or comments', () => {
		expect(fontSizeTokens(theme).map((token) => token.name)).toEqual(['sm', '2xl', 'display'])
	})

	it('knows which sizes come with a line height', () => {
		const sizes = Object.fromEntries(fontSizeTokens(theme).map((token) => [token.name, token]))
		expect(sizes.sm.lineHeight).toBe(true)
		expect(sizes.display.lineHeight).toBe(false)
		expect(sizes['2xl'].letterSpacing).toBe(true)
	})
})

describe('fontSizeRules', () => {
	const css = fontSizeRules(theme)

	it('writes one rule per size, in the utilities layer', () => {
		expect(css).toContain('@layer utilities {')
		expect(css.match(/\.has-[\w-]+-font-size \{/g)).toEqual([
			'.has-sm-font-size {',
			'.has-2-xl-font-size {',
			'.has-display-font-size {'
		])
	})

	it('draws the size from its token, adjustable per class', () => {
		expect(css).toContain('font-size: var(--block-font-size, var(--text-2xl));')
		expect(css).toContain(
			'line-height: var(--tw-leading, var(--block-line-height, var(--text-2xl--line-height)));'
		)
		expect(css).toContain('letter-spacing: var(--tw-tracking, var(--text-2xl--letter-spacing));')
	})

	it("points WordPress's preset property at the same value, for the editor", () => {
		expect(css).toContain('--wp--preset--font-size--2-xl: var(--block-font-size, var(--text-2xl));')
	})

	it('leaves the line height alone for a size without one', () => {
		const rule = css.slice(css.indexOf('.has-display-font-size'))
		expect(rule.slice(0, rule.indexOf('}'))).not.toContain('line-height')
	})

	it('registers the adjusters as non-inheriting', () => {
		expect(css).toMatch(/@property --block-font-size \{[^}]*inherits: false/)
		expect(css).toMatch(/@property --block-line-height \{[^}]*inherits: false/)
	})

	it('adds nothing for a theme without sizes', () => {
		expect(fontSizeRules('@theme { --color-black: #000; }')).toBe('')
		expect(withFontSizeRules('a {}', '@theme {}')).toBe('a {}')
	})

	it('appends to a stylesheet', () => {
		const out = withFontSizeRules("@import 'tailwindcss';", theme)
		expect(out.startsWith("@import 'tailwindcss';")).toBe(true)
		expect(out).toContain('.has-sm-font-size')
	})
})
