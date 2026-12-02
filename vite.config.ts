import adapter from '@sveltejs/adapter-auto'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig, type Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import { withFontSizeRules } from './src/lib/font-sizes.js'

/**
 * Appends a `.has-{size}-font-size` rule for every --text-* token in
 * src/site/theme.css to the stylesheet (see src/lib/font-sizes.js), before
 * Tailwind compiles it. The backend build does the same for the block editor.
 */
function fontSizes(): Plugin {
	const stylesheet = path.resolve(import.meta.dirname, 'src/app.css')
	const tokens = path.resolve(import.meta.dirname, 'src/site/theme.css')

	return {
		name: 'site-font-sizes',
		enforce: 'pre',
		transform(code, id) {
			if (path.normalize(id.split('?')[0]) !== stylesheet) return null
			this.addWatchFile(tokens)
			return { code: withFontSizeRules(code, fs.readFileSync(tokens, 'utf8')), map: null }
		}
	}
}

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
		// Before Tailwind, which compiles what this adds.
		fontSizes(),
		tailwindcss()
	]
})
