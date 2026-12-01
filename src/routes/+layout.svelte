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
	// The page's own SEO when it has one (the catch-all returns it), else the layout's defaults.
	let seo = $derived(($page.data.seo ?? data.seo) as Record<string, unknown>)
	let image = $derived((seo.opengraphImage ?? null) as ImageObject | null)
	let metadescription = $derived((seo.metaDesc ?? '') as string)
	let pageTitle = $derived(
		$page.error ? ($page.status === 404 ? 'Page not found' : 'Error') : ((seo.title ?? '') as string)
	)
	let siteUrl = $derived((seo.opengraphUrl ?? '') as string)
	let siteTitle = $derived((seo.opengraphSiteName ?? '') as string)
	// Optional: analytics are on only when the site sets this.
	const plausibleDomain = (publicEnv as Record<string, string | undefined>).PUBLIC_PLAUSIBLE_DOMAIN

</script>
<svelte:head>
	<!-- Not on previews: the script reports the page address, which there carries a token. -->
	{#if plausibleDomain && $page.url.pathname !== '/preview'}
		<script defer data-domain={plausibleDomain} data-api="/plas/event" src="/plas/script.js"></script>
	{/if}
	{#if $page.data.noindex || $page.error}
		<!-- Hidden page or error: reachable by URL, but kept out of search engines. -->
		<meta name="robots" content="noindex" />
	{:else if siteUrl}
		<link rel="canonical" href={siteUrl} />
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
