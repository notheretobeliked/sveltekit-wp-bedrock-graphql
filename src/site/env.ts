import type { EnvVarConfig } from '@sveltejs/kit/env'

/**
 * SITE-OWNED. Environment variables this site reads beyond the template's.
 * Import them from '$app/env/private' or '$app/env/public' as usual.
 *
 *   NEWSLETTER_API_KEY: { static: true },
 *   PUBLIC_MAP_TOKEN: { public: true, static: true },
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches defineEnvVars' own constraint
export const siteVariables = {} satisfies Record<string, EnvVarConfig<any>>
