import js from '@eslint/js'
import ts from 'typescript-eslint'
import svelte from 'eslint-plugin-svelte'
import prettier from 'eslint-config-prettier'
import globals from 'globals'

/** @type {import('eslint').Linter.FlatConfig[]} */
export default [
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	prettier,
	...svelte.configs['flat/prettier'],
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		}
	},
	{
		files: ['**/*.svelte'],
		languageOptions: {
			parserOptions: {
				parser: ts.parser
			}
		},
		// Add rules configuration to disable a11y rules
		rules: {
			'svelte/a11y-click-events-have-key-events': 'off',
			'svelte/a11y-missing-attribute': 'off',
			'svelte/a11y-missing-content': 'off',
			'svelte/a11y-label-has-associated-control': 'off',
			// Every image goes through components/atoms/Image.svelte, so the right
			// size is served and the visitor's energy setting is respected.
			'svelte/no-restricted-html-elements': [
				'error',
				{ elements: ['img'], message: 'Use #components/atoms/Image.svelte.' }
			]
			// Add any other a11y rules you want to disable
		}
	},
	{
		// The one component that may draw an image.
		files: ['src/components/atoms/Image.svelte'],
		rules: { 'svelte/no-restricted-html-elements': 'off' }
	},
	{
		ignores: [
			'build/',
			'.svelte-kit/',
			'dist/',
			'.vercel/',
			'.wrangler/',
			'src/lib/graphql/generated.ts'
		]
	}
]
