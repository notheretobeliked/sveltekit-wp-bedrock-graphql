import * as siteModule from '#site/config.ts'

/**
 * The optional settings a site can export from src/site/config.ts, with the
 * template's defaults. A setting added to the template later has its default
 * here, so a site whose config.ts predates it keeps working unchanged.
 */
interface SiteConfig {
	contentTypes?: string[]
	reveal?: boolean
}

// Copied, so a missing export is an absent key rather than a build warning.
const site: SiteConfig = { ...siteModule }

/**
 * The WordPress content types the site publishes, as GraphQL names (`PAGE`,
 * `POST`, a custom post type's `graphql_plural_name` in capitals). They are
 * built ahead of time and listed in the sitemap.
 */
export const contentTypes: string[] = site.contentTypes ?? ['PAGE', 'POST']

/**
 * Whether blocks fade in as they scroll into view. Sections an editor gave
 * their own reveal or parallax in WordPress are not affected.
 */
export const reveal: boolean = site.reveal ?? true
