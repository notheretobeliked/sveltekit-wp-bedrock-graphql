import type { ImageSize } from '#lib/types/wp-types.ts'
import { fontFamilyClasses, fontSizeClasses } from '#site/config.ts'

export const findImageSizeData = (
	property: keyof ImageSize,
	sizes: ImageSize[],
	name: string
): string => {
	const size = sizes.find((size) => size.name === name)
	if (size && property in size) {
		return String(size[property])
	}
	return ''
}

export const getSrcSet = (sizes: ImageSize[]): string => {
	return sizes.map(({ sourceUrl, width }) => `${sourceUrl} ${width}w`).join(', ')
}

/**
 * Generates Tailwind classes only for explicitly set block attributes.
 * Returns empty strings for unset values, allowing global CSS to handle defaults.
 */
export const classNames = (
	fontSize: string | null | undefined,
	textColor: string | null | undefined,
	align: string | null | undefined,
	fontFamily: string | null | undefined
) => {
	const classes: string[] = []

	// Sizes and families are the site's (src/site/config.ts); unknown slugs add nothing.
	if (fontSize && fontSizeClasses[fontSize]) {
		classes.push(fontSizeClasses[fontSize])
	}

	if (fontFamily && fontFamilyClasses[fontFamily]) {
		classes.push(fontFamilyClasses[fontFamily])
	}

	// Only add alignment class if explicitly set (and not default 'left')
	if (align && align !== 'left') {
		switch (align) {
			case 'center':
				classes.push('text-center')
				break
			case 'right':
				classes.push('text-right')
				break
		}
	}

	// Only add color class if explicitly set
	if (textColor) {
		classes.push(`text-${textColor}`)
	}

	return classes.join(' ')
}

const textAlignClasses: Record<string, string> = {
	left: 'text-left',
	center: 'text-center',
	right: 'text-right',
	justify: 'text-justify'
}

/**
 * Tailwind class for a block's text alignment. Reads the `textAlign` attribute
 * (style.typography.textAlign, exposed again by wp-graphql-content-blocks 4.8.9)
 * and falls back to a has-text-align-* class in the block's rendered or custom
 * class names, for content saved before the attribute came back.
 */
export const textAlignClass = (
	textAlign: string | null | undefined,
	...classNames: (string | null | undefined)[]
): string => {
	if (textAlign && textAlignClasses[textAlign]) {
		return textAlignClasses[textAlign]
	}
	const match = classNames.join(' ').match(/has-text-align-(left|center|right|justify)/)
	return match ? textAlignClasses[match[1]] : ''
}
