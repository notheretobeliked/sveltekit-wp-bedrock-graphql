import { defineEnvVars } from '@sveltejs/kit/env'
import { siteVariables } from './site/env.ts'

/** An unset or empty variable becomes `undefined` instead of failing the build. */
const optional = (value: string | undefined) => value || undefined

/**
 * Every environment variable the app reads. `static` values are inlined at
 * build time; `public` ones may reach the browser. A site's own variables go in
 * src/site/env.ts, not here.
 */
export const variables = defineEnvVars({
	/** WordPress GraphQL URL, e.g. https://cms.example.com/wp/graphql */
	GRAPHQL_ENDPOINT: { static: true },
	/** WordPress base URL. Links to it are rewritten to relative paths. */
	WORDPRESS_URL: { static: true },
	/** Shared secret the backend requires on GraphQL requests. Optional only against a development backend. */
	GRAPHQL_SECRET: { static: true, schema: optional },
	/** Optional CDN that serves the backend's uploads. */
	CDN_URL: { static: true, schema: optional },
	/** Public URL of this frontend, for canonical links and share tags. */
	PUBLIC_SITE_URL: { public: true, static: true },
	/** Optional Plausible site domain; adds analytics, proxied through /plas/*. */
	PUBLIC_PLAUSIBLE_DOMAIN: { public: true, static: true, schema: optional },

	...siteVariables
})
