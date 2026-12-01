import * as siteConfig from '#site/config.ts'

/**
 * Image settings, with the template's defaults. A site overrides them by
 * exporting `images` from src/site/config.ts; a site that doesn't gets these.
 */
export interface ImageConfig {
	/**
	 * Every image starts as a small file and sharpens once the page has loaded
	 * and the visitor's energy setting is known. With `strict: false` (the
	 * default) an image marked `priority` (a hero) is the one exception: it
	 * ships at full quality in the page itself, so it is sharp immediately. Set
	 * `strict: true` and nothing ever loads above the visitor's setting, at the
	 * cost of the main image sharpening a moment later.
	 */
	strict: boolean
}

const defaults: ImageConfig = { strict: false }

export const imageConfig: ImageConfig = {
	...defaults,
	...(siteConfig as { images?: Partial<ImageConfig> }).images
}
