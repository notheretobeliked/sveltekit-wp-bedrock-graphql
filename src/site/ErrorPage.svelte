<script lang="ts">
	/**
	 * SITE-OWNED. What a visitor sees when a page is missing or fails to load.
	 * Rendered by src/routes/+error.svelte. The template never changes this file.
	 */
	import { page } from '$app/state'
</script>

<div class="mx-auto mt-40 min-h-[calc(100vh-60vw)] max-w-screen-lg px-4">
	<h1 class="text-[10rem] leading-none">{page.status}</h1>
	{#if page.status === 404}
		<p class="mb-3 text-base">The page you're looking for doesn't exist.</p>
		<p class="mb-3 text-base">Go back to the <a href="/">homepage</a>.</p>
	{:else}
		<p class="text-base">{page.error?.message}</p>
	{/if}
</div>
