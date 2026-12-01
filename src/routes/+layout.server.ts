import { PrimaryMenu } from '#lib/graphql/documents.ts'
import type { PrimaryMenuQuery } from '#lib/graphql/generated.ts'
import { checkResponse, graphqlQuery, reportGraphQLErrors } from '#lib/utilities/graphql.ts'
import { fallbackSeo, type Seo } from '#lib/server/seo.ts'
import { extendLayout } from '#site/server.ts'
import type { LayoutServerLoad } from './$types'

interface MenuItemWithCurrent {
	label?: string | null
	order?: number | null
	uri?: string | null
	current?: boolean
}

interface NormalizedMenu {
	menuItems?: {
		nodes: MenuItemWithCurrent[]
	} | null
}

const emptyMenu: NormalizedMenu = {
	menuItems: {
		nodes: []
	}
}

interface LoadReturn {
	menu: NormalizedMenu
	/**
	 * Defaults for routes without WordPress content (error pages, preview). The
	 * catch-all page returns the page's own `seo` and `noindex`, which take
	 * precedence in `page.data`.
	 */
	seo: Seo
	noindex: boolean
	uri: string
}

/** Normalize a path by stripping trailing slash (except root) */
function normalizePath(path: string): string {
	if (path === '/') return path
	return path.endsWith('/') ? path.slice(0, -1) : path
}

async function fetchMenu(): Promise<NormalizedMenu> {
	const response = await graphqlQuery(PrimaryMenu, {})
	checkResponse(response)
	const json = await response.json()

	// Partial failures come back as HTTP 200 with a populated `errors` array.
	reportGraphQLErrors(json, 'menu')

	const menu = (json?.data as PrimaryMenuQuery | undefined)?.menus?.nodes?.[0]
	if (!menu) {
		console.warn(
			'No menu found in WordPress. Using empty menu fallback. Create a menu in WordPress under Appearance > Menus.'
		)
	}
	return menu ?? emptyMenu
}

let menuRequest: Promise<NormalizedMenu> | null = null

/**
 * The menu is the same on every page, so it is fetched once per build (and once
 * per server instance for pages rendered on request) rather than once per page.
 * A failed request isn't kept, so the next page tries again.
 */
function loadMenu(): Promise<NormalizedMenu> {
	if (!menuRequest) {
		menuRequest = fetchMenu()
		menuRequest.catch(() => {
			menuRequest = null
		})
	}
	return menuRequest
}

export const load: LayoutServerLoad = async function load({ url }) {
	const uri = url.pathname || '/'
	const [menu, siteData] = await Promise.all([loadMenu(), extendLayout({ uri })])

	const layout: LoadReturn = {
		menu: {
			...menu,
			menuItems: {
				nodes: (menu.menuItems?.nodes ?? []).map((node) => ({
					...node,
					current: normalizePath(node?.uri ?? '') === normalizePath(uri)
				}))
			}
		},
		seo: fallbackSeo(uri),
		noindex: false,
		uri
	}

	// The site's own layout data (src/site/server.ts) rides along.
	return { ...layout, ...siteData }
}
