<script lang="ts">
	import '../app.css'
	import { page, navigating } from '$app/stores'
	import type { LayoutData } from './$types'
	import type { ImageObject } from '$lib/types/wp-types'
	import Twitter from '$components/SEO/Twitter.svelte'
	import OpenGraph from '$components/SEO/OpenGraph.svelte'
	import Header from '$components/Header.svelte';
	import * as publicEnv from '$env/static/public'

	interface Props {
		data: LayoutData;
		children?: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();
	let menuItems = $derived(data.menu.menuItems?.nodes)
	let image = $derived((data.seo.opengraphImage ?? null) as ImageObject | null)
	let metadescription = $derived((data.seo.metaDesc ?? '') as string)
	let pageTitle = $derived((data.seo.title ?? '') as string)
	let siteUrl = $derived((data.seo.opengraphUrl ?? '') as string)
	let siteTitle = $derived((data.seo.opengraphSiteName ?? '') as string)
	// Optional: analytics are on only when the site sets this.
	const plausibleDomain = (publicEnv as Record<string, string | undefined>).PUBLIC_PLAUSIBLE_DOMAIN

</script>
<svelte:head>
	{#if plausibleDomain}
		<script defer data-domain={plausibleDomain} data-api="/plas/event" src="/plas/script.js"></script>
	{/if}
	{#if data.noindex}
		<!-- Hidden page: built and reachable by URL, but kept out of search engines. -->
		<meta name="robots" content="noindex" />
	{/if}
</svelte:head>
<Header {menuItems} {siteTitle}/>
{#key $page.url.pathname}
	<OpenGraph {image} {metadescription} {pageTitle} {siteTitle} {siteUrl} />
	<Twitter {image} {metadescription} {pageTitle} {siteUrl} />
{/key}


<main id="main-content" class="md:px-0">
	{@render children?.()}
</main>
