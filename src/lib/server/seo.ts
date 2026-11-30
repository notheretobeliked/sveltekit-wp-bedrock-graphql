import { PUBLIC_SITE_URL } from '$env/static/public'

export type Seo = Record<string, unknown>

/** SEO for a route with no WordPress content behind it (error pages, previews). */
export function fallbackSeo(uri: string): Seo {
	return {
		title: '',
		metaDesc: '',
		opengraphUrl: `${PUBLIC_SITE_URL}${uri}`,
		opengraphImage: null
	}
}

/**
 * A page's Yoast SEO, with its URL on the site's host rather than the backend's.
 * Accepts the URL absolute or already made relative by normalizeAssetUrlsInObject.
 * Falls back to fallbackSeo when the page has none.
 */
export function pageSeo(seo: Seo | null | undefined, uri: string): Seo {
	const ogUrl = typeof seo?.opengraphUrl === 'string' ? seo.opengraphUrl : undefined
	if (!seo || !ogUrl) {
		return fallbackSeo(uri)
	}
	const { pathname, search } = new URL(ogUrl, PUBLIC_SITE_URL)
	return { ...seo, opengraphUrl: `${PUBLIC_SITE_URL.replace(/\/$/, '')}${pathname}${search}` }
}
