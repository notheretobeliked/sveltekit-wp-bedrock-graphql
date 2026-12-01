import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { buildSchema, parse, validate } from 'graphql'
import { documents } from './documents.ts'

/**
 * Validates every query document against a snapshot of the WordPress GraphQL
 * schema (`pnpm schema` regenerates it).
 *
 * This is the guard against WordPress core changing block attributes underneath
 * us. WP 7.0, for example, dropped `textAlign` from core/heading and
 * core/paragraph and moved `openByDefault` from core/accordion-panel to
 * core/accordion-item — each of which silently returned null rather than
 * failing, so the only symptom was a block rendering wrong.
 *
 * Documents are validated as they are sent: assembled with the shared fragments
 * and the site's own (src/site/fragments.graphql). Runs offline.
 */

const schema = buildSchema(readFileSync(resolve(__dirname, 'schema.graphql'), 'utf8'))

describe('GraphQL query documents', () => {
	it.each(Object.entries(documents))('%s is valid against the schema', (name, source) => {
		const errors = validate(schema, parse(source))

		expect(
			errors.map((e) => {
				const line = e.locations?.[0]?.line
				return line ? `${name}:${line} ${e.message}` : `${name} ${e.message}`
			})
		).toEqual([])
	})
})
