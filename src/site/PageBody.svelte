<script lang="ts">
	/**
	 * SITE-OWNED. The wrapper around a page's blocks, used for published pages
	 * and previews alike. Change the padding, add a page background, a title
	 * area or a sidebar here. The template never changes this file.
	 *
	 * Keep the `page-main` class on the element that holds the blocks: the
	 * content-width rules in app.css hang off it.
	 */
	import BlockRenderer from '#components/BlockRenderer.svelte'
	import type { Page } from '#lib/server/page.ts'

	interface Props {
		page: Page
		preview?: boolean
	}

	let { page, preview = false }: Props = $props()
	let isHomePage = $derived(!preview && page.uri === '/')
</script>

<div class="page-main {isHomePage ? 'pt-14 pb-0' : 'pt-24'} flex min-h-screen flex-col">
	{#each page.editorBlocks as block (block.clientId)}
		<BlockRenderer {block} />
	{/each}
</div>
