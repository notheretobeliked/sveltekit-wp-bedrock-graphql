import { defineConfig } from 'vitest/config'
import path from 'path'

// #lib, #components and #site resolve through package.json "imports". Only
// SvelteKit's virtual modules need stand-ins.
export default defineConfig({
	test: {
		include: ['src/**/*.test.ts'],
		environment: 'node'
	},
	resolve: {
		alias: {
			'$app/env/private': path.resolve('./src/lib/__mocks__/env.ts'),
			'$app/env/public': path.resolve('./src/lib/__mocks__/env-public.ts'),
			'$app/env': path.resolve('./src/lib/__mocks__/app-environment.ts')
		}
	}
})
