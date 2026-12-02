import { describe, it, expect } from 'vitest'
import { buildPage, type ContentNode } from './page.ts'

const block = (name: string, clientId: string, parentClientId: string | null = null) => ({
	__typename: 'CoreParagraph',
	name,
	clientId,
	parentClientId,
	type: name,
	attributes: {}
})

const node = (editorBlocks: unknown[]) =>
	({ __typename: 'Post', id: 'x', title: 'Hello', editorBlocks }) as unknown as ContentNode

const context = { uri: '/hello', preview: false }

describe('buildPage: hasTitleBlock', () => {
	it('is false for content without a post title block', async () => {
		const page = await buildPage(node([block('core/paragraph', 'a')]), context)
		expect(page.hasTitleBlock).toBe(false)
	})

	it('is true when the block is in the content, at any depth', async () => {
		const top = await buildPage(node([block('core/post-title', 'a')]), context)
		expect(top.hasTitleBlock).toBe(true)

		const nested = await buildPage(
			node([block('core/group', 'g'), block('core/post-title', 'a', 'g')]),
			context
		)
		expect(nested.hasTitleBlock).toBe(true)
	})

	it("does not count the titles of a query loop's posts", async () => {
		const page = await buildPage(
			node([
				block('core/query', 'q'),
				block('core/post-template', 't', 'q'),
				block('core/post-title', 'a', 't')
			]),
			context
		)
		expect(page.hasTitleBlock).toBe(false)
	})

	it('gives the title block the post title', async () => {
		const page = await buildPage(node([block('core/post-title', 'a')]), context)
		expect(page.editorBlocks[0].postTitle).toBe('Hello')
	})
})
