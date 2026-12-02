import { describe, it, expect } from 'vitest'
import { blockGap } from './block-attributes.ts'

describe('blockGap', () => {
	it('gives nothing when the block has no gap, leaving the default to CSS', () => {
		expect(blockGap(undefined)).toEqual({ classes: '', style: undefined })
		expect(blockGap(null)).toEqual({ classes: '', style: undefined })
		expect(blockGap('')).toEqual({ classes: '', style: undefined })
		expect(blockGap({})).toEqual({ classes: '', style: undefined })
	})

	it('maps a spacing preset to a gap utility', () => {
		expect(blockGap('var:preset|spacing|40').classes).toBe('gap-4')
		// As the server leaves it after stripping "var:preset|".
		expect(blockGap('spacing|60').classes).toBe('gap-6')
	})

	it('keeps an explicit zero', () => {
		expect(blockGap('0').classes).toBe('gap-0')
		expect(blockGap(0).classes).toBe('gap-0')
	})

	it('reads the { top, left } form as row and column gaps', () => {
		expect(blockGap({ top: 'spacing|60', left: 'spacing|60' }).classes).toBe('gap-6')
		expect(blockGap({ top: 'spacing|20', left: 'spacing|60' }).classes).toBe('gap-y-2 gap-x-6')
		expect(blockGap({ left: 'spacing|30' }).classes).toBe('gap-x-3')
	})

	it('passes a typed-in length through as an inline style', () => {
		expect(blockGap('24px')).toEqual({ classes: '', style: 'gap:24px' })
		expect(blockGap({ top: '1.5rem', left: 'spacing|40' })).toEqual({
			classes: 'gap-x-4',
			style: 'row-gap:1.5rem'
		})
	})

	it('drops anything that is not a preset or a plain length', () => {
		expect(blockGap('1rem; position: fixed')).toEqual({ classes: '', style: undefined })
		expect(blockGap('calc(1rem + 2px)')).toEqual({ classes: '', style: undefined })
	})
})
