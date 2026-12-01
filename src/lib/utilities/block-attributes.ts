/**
 * Extracts Tailwind classes from WordPress block attributes.
 * Used by BlockRenderer (structural blocks) and prose components (unwrapped blocks).
 */

type Sides = {
	top?: string | null
	right?: string | null
	bottom?: string | null
	left?: string | null
}

/** A corner radius: one value, or one per corner. */
export type BorderRadius =
	| string
	| { topLeft?: string; topRight?: string; bottomRight?: string; bottomLeft?: string }

/** The parts of a block's `style` attribute the frontend reads. */
export interface BlockStyle {
	spacing?: {
		/** A preset or length; newer Gutenberg saves `{ top, left }`. */
		blockGap?: string | number | { top?: string | null; left?: string | null } | null
		padding?: Sides | null
		margin?: Sides | null
	} | null
	border?: { radius?: BorderRadius | null } | null
}

/** The parts of a block's `layout` attribute the frontend reads. */
export interface BlockLayout {
	type?: string
	justifyContent?: string
	columnCount?: number
}

/**
 * Reads a JSON block attribute (`style`, `layout`, `focalPoint`). WordPress
 * sends these as an object or, from older content, as a JSON string. Returns
 * null for anything else, and never throws.
 */
export function parseJsonAttribute<T>(raw: unknown): T | null {
	if (!raw) return null
	if (typeof raw === 'object') return raw as T
	if (typeof raw !== 'string') return null
	try {
		const parsed: unknown = JSON.parse(raw)
		return parsed && typeof parsed === 'object' ? (parsed as T) : null
	} catch {
		return null
	}
}

export const blockStyle = (raw: unknown) => parseJsonAttribute<BlockStyle>(raw)
export const blockLayout = (raw: unknown) => parseJsonAttribute<BlockLayout>(raw)

/** A border radius as a CSS value. */
export function radiusToCss(radius: BorderRadius | null | undefined): string | undefined {
	if (!radius) return undefined
	if (typeof radius === 'string') return radius
	// CSS shorthand order: top-left, top-right, bottom-right, bottom-left.
	const { topLeft, topRight, bottomRight, bottomLeft } = radius
	return `${topLeft ?? '0'} ${topRight ?? '0'} ${bottomRight ?? '0'} ${bottomLeft ?? '0'}`
}

const paddingSides = [
	['top', 'pt'],
	['right', 'pr'],
	['bottom', 'pb'],
	['left', 'pl']
] as const
const marginSides = [
	['top', 'mt'],
	['right', 'mr'],
	['bottom', 'mb'],
	['left', 'ml']
] as const

/** Tailwind classes (`pt-4 pb-6`) for a style's padding or margin presets. */
export function sideClasses(
	values: Sides | null | undefined,
	sides: typeof paddingSides | typeof marginSides
): string[] {
	const classes: string[] = []
	if (!values) return classes
	for (const [side, prefix] of sides) {
		const value = values[side]
		const tw = value ? presetToSpacing(value) : null
		if (tw) classes.push(`${prefix}-${tw}`)
	}
	return classes
}
export const paddingClasses = (padding: Sides | null | undefined) =>
	sideClasses(padding, paddingSides)

export interface BlockClasses {
	spacingClasses: string
	bgClasses: string
	textColorClasses: string
	alignClasses: string
	borderRadius: string | undefined
	className: string
}

/**
 * Extracts a Tailwind spacing value from a WordPress preset string.
 * After server normalization, format is "spacing|50" → 5 (50 / 10).
 * Also handles raw "var:preset|spacing|50" as a fallback.
 */
export function presetToSpacing(value: string): string | null {
	const match = value.match(/(?:var:preset\|)?spacing\|(\d+)/)
	if (match) return String(parseInt(match[1], 10) / 10)
	return null
}

export function extractBlockClasses(block: object | null | undefined): BlockClasses {
	const attributes = block as Record<string, unknown> | null | undefined
	const result: BlockClasses = {
		spacingClasses: '',
		bgClasses: '',
		textColorClasses: '',
		alignClasses: '',
		borderRadius: undefined,
		className: ''
	}

	if (!attributes) return result

	// className
	result.className = (attributes.className as string) ?? ''

	// backgroundColor / textColor
	const bgColor = attributes.backgroundColor as string | undefined
	if (bgColor) result.bgClasses = `bg-${bgColor}`

	const textColor = attributes.textColor as string | undefined
	if (textColor) result.textColorClasses = `text-${textColor}`

	// align
	const align = attributes.align as string | undefined
	if (align === 'full') result.alignClasses = 'alignfull'
	else if (align === 'wide') result.alignClasses = 'alignwide'

	// style (spacing + border radius)
	const style = blockStyle(attributes.style)
	if (style?.spacing) {
		result.spacingClasses = [
			...sideClasses(style.spacing.padding, paddingSides),
			...sideClasses(style.spacing.margin, marginSides)
		].join(' ')
	}
	result.borderRadius = radiusToCss(style?.border?.radius)

	return result
}
