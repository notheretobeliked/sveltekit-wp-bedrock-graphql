import adapter from '@sveltejs/adapter-auto'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter(),
			prerender: {
				handleMissingId: 'warn',
				// A site route (src/routes/(site)/) at the address of a WordPress page
				// takes that address. Say so instead of failing the build.
				handleEntryGeneratorMismatch: 'warn',
				entries: ['/', '/sitemap.xml', '/robots.txt']
			}
		}),
		tailwindcss()
	]
})
