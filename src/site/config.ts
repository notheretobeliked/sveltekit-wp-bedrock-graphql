/**
 * SITE-OWNED. Settings the template reads. The template never changes this file.
 */

/** The `lang` attribute of every page. */
export const lang = 'en'

/**
 * The WordPress content types this site publishes: built ahead of time and
 * listed in the sitemap. GraphQL names in capitals; a custom post type goes by
 * its `graphql_plural_name` (`PROJECTS`). Leaving this out means pages and posts.
 */
export const contentTypes = ['PAGE', 'POST']

/**
 * Classes for the font sizes an editor can pick in WordPress. Keys are the size
 * slugs from theme.css (`--text-lg` is `lg`); values are the classes a block
 * with that size gets, so large sizes can step down on small screens.
 */
export const fontSizeClasses: Record<string, string> = {
	xs: 'text-xs',
	sm: 'text-sm',
	base: 'text-base',
	lg: 'text-base md:text-lg',
	xl: 'text-lg md:text-xl',
	'2xl': 'text-lg md:text-xl lg:text-2xl',
	'3xl': 'text-xl md:text-2xl lg:text-3xl',
	'4xl': 'text-2xl md:text-4xl'
}

/**
 * Classes for the font families an editor can pick. Keys are the family slugs
 * from theme.css (`--font-sans` is `sans`).
 */
export const fontFamilyClasses: Record<string, string> = {
	sans: 'font-sans'
}

/**
 * Blocks fade in as they scroll into view. `false` switches that off: every
 * block is simply there. Leaving this out means `true`.
 */
export const reveal = true

/**
 * Images. Every image starts small and sharpens once the page has loaded and
 * the visitor's energy setting is known. `strict: false` lets the one image a
 * block marks as the page's main image ship sharp in the page itself, which is
 * what search engines and most sites want. `strict: true` holds every image to
 * the visitor's setting. Leaving this out means `strict: false`.
 */
export const images = { strict: false }
