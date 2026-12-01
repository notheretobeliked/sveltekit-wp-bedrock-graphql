import { describe, it, expect } from 'vitest'
import { classNames, textAlignClass } from './utilities'

describe('classNames', () => {
	it('returns empty string when all args are null/undefined', () => {
		expect(classNames(null, null, null, null)).toBe('')
		expect(classNames(undefined, undefined, undefined, undefined)).toBe('')
	})

	it('maps fontSize to responsive Tailwind classes', () => {
		expect(classNames('xs', null, null, null)).toBe('text-xs')
		expect(classNames('sm', null, null, null)).toBe('text-sm')
		expect(classNames('base', null, null, null)).toBe('text-base')
		expect(classNames('lg', null, null, null)).toBe('text-base md:text-lg')
		expect(classNames('xl', null, null, null)).toBe('text-lg md:text-xl')
		expect(classNames('2xl', null, null, null)).toBe('text-lg md:text-xl lg:text-2xl')
		expect(classNames('3xl', null, null, null)).toBe('text-xl md:text-2xl lg:text-3xl')
		expect(classNames('4xl', null, null, null)).toBe('text-2xl md:text-4xl')
	})

	it('ignores unknown fontSize values', () => {
		expect(classNames('unknown', null, null, null)).toBe('')
	})

	it('maps fontFamily to Tailwind class', () => {
		expect(classNames(null, null, null, 'sans')).toBe('font-sans')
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
		expect(result).toBe('text-base md:text-lg font-sans text-center text-white')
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
