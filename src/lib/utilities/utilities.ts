import { fontFamilyClasses } from '#site/config.ts'
import { fontSizeClass } from '#lib/font-sizes.js'

/**
 * Classes for a block's explicitly set attributes. Unset values add nothing,
 * leaving the defaults to CSS.
 *
 * A font size becomes the class WordPress itself uses, `has-{size}-font-size`.
 * The rule for each size is generated from the site's --text-* tokens
 * (lib/font-sizes.js); a site adjusts a size in its shared typography.css.
 */
export const classNames = (
	fontSize: string | null | undefined,
	textColor: string | null | undefined,
	align: string | null | undefined,
	fontFamily: string | null | undefined
) => {
	const classes: string[] = []

	if (fontSize) {
		classes.push(fontSizeClass(fontSize))
	}

	// Families are the site's (src/site/config.ts); unknown slugs add nothing.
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
