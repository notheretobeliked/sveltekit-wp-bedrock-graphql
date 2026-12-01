/**
 * Images, in one shape, and the single place that decides which files a
 * visitor is served. Every image on the site goes through `toImage` and
 * `imageSources`, and is drawn by components/atoms/Image.svelte.
 */
import theme from '#site/theme.css?raw'

/**
 * How much image a visitor has asked for (the energy setting):
 * `none` shows no images, `low` only small ones, `high` the best fit.
 */
export type ImageMode = 'none' | 'low' | 'high'

export interface ImageSize {
	url: string
	/** 0 when WordPress didn't report dimensions. */
	width: number
	height: number
}

/** An image ready to render: alt text and every usable size, smallest first. */
export interface ImageData {
	alt: string
	sizes: ImageSize[]
}

type RawSize = {
	sourceUrl?: string | null
	width?: string | number | null
	height?: string | number | null
} | null

/**
 * Anything WordPress hands us that describes an image: a MediaItem (the
 * ImageFields fragment), a block's mediaDetails, a query-loop post's image.
 */
export interface ImageSource {
	altText?: string | null
	/** The original upload. */
	sourceUrl?: string | null
	sizes?: RawSize[] | null
	mediaDetails?: {
		width?: number | null
		height?: number | null
		sizes?: RawSize[] | null
	} | null
}

/** Only http(s) and site-relative addresses: never `javascript:` or `data:`. */
export function isSafeImageUrl(url: unknown): url is string {
	return typeof url === 'string' && /^(https?:\/\/|\/)/i.test(url.trim())
}

const toNumber = (value: string | number | null | undefined) => {
	const number = typeof value === 'number' ? value : parseInt(value ?? '', 10)
	return Number.isFinite(number) && number > 0 ? number : 0
}

/**
 * Normalises an image from WordPress. `extra` adds what the source itself
 * doesn't carry: a block's own alt text, or the URL an editor picked.
 * Returns null when there is nothing safe to show.
 */
export function toImage(
	source: ImageSource | null | undefined,
	extra: { alt?: string | null; url?: string | null } = {}
): ImageData | null {
	const byWidth = new Map<number, ImageSize>()
	const add = (url: unknown, width: number, height: number) => {
		if (!isSafeImageUrl(url) || !width || !height || byWidth.has(width)) return
		byWidth.set(width, { url, width, height })
	}

	const details = source?.mediaDetails
	for (const size of source?.sizes ?? details?.sizes ?? []) {
		if (size) add(size.sourceUrl, toNumber(size.width), toNumber(size.height))
	}
	// The original upload, when its dimensions are known.
	add(source?.sourceUrl, toNumber(details?.width), toNumber(details?.height))

	const sizes = [...byWidth.values()].sort((a, b) => a.width - b.width)

	// No size with dimensions: fall back to a bare address.
	if (!sizes.length) {
		const url = [extra.url, source?.sourceUrl].find(isSafeImageUrl)
		if (!url) return null
		sizes.push({ url, width: 0, height: 0 })
	}

	return { alt: extra.alt ?? source?.altText ?? '', sizes }
}

/** Where an image sits on the page, which decides how wide it can get. */
export type ImageLayout = 'content' | 'wide' | 'full'

const token = (name: string, fallback: string) =>
	theme.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim() ?? fallback

const contentWidth = token('container-content', '768px')
const wideWidth = token('container-wide', '1100px')

/** The `sizes` attribute for a layout, from the site's width tokens (src/site/theme.css). */
export function layoutSizes(layout: ImageLayout): string {
	if (layout === 'full') return '100vw'
	const width = layout === 'wide' ? wideWidth : contentWidth
	return `(min-width: ${width}) ${width}, 100vw`
}

/** The small file `low` mode serves, and every image starts as. */
const LOW_WIDTH = 300
/** Nothing wider than this is ever offered. */
const MAX_WIDTH = 2400
/** The `src` fallback for browsers that ignore `srcset`. */
const FALLBACK_WIDTH = 1600

export interface ImageSources {
	src: string
	srcset?: string
	sizes?: string
	/** The image's own dimensions, the same in every mode so nothing shifts when it sharpens. */
	width?: number
	height?: number
}

/**
 * The files to offer for an image in a given mode. This is the only place that
 * knows what the modes mean; change it here to change it everywhere.
 */
export function imageSources(
	image: ImageData,
	options: { mode: ImageMode; layout?: ImageLayout; sizes?: string; lazy?: boolean }
): ImageSources | null {
	if (options.mode === 'none' || !image.sizes.length) return null

	const known = image.sizes.filter((size) => size.width > 0)
	if (!known.length) return { src: image.sizes[0].url }

	const offered = known.filter((size) => size.width <= MAX_WIDTH)
	const candidates = offered.length ? offered : [known[0]]
	const largest = candidates[candidates.length - 1]
	const dimensions = { width: largest.width, height: largest.height }

	if (options.mode === 'low') {
		const small = candidates.find((size) => size.width >= LOW_WIDTH) ?? largest
		return { src: small.url, ...dimensions }
	}

	const fallback = candidates.findLast((size) => size.width <= FALLBACK_WIDTH) ?? candidates[0]
	if (candidates.length < 2) return { src: fallback.url, ...dimensions }

	const sizes = options.sizes ?? layoutSizes(options.layout ?? 'content')
	return {
		src: fallback.url,
		srcset: candidates.map((size) => `${size.url} ${size.width}w`).join(', '),
		// `auto` lets browsers that support it measure a lazy image's real box
		// (an image inside a column); the rest use the layout's estimate.
		sizes: options.lazy ? `auto, ${sizes}` : sizes,
		...dimensions
	}
}
