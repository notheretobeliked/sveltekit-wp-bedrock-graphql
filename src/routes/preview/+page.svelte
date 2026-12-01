<script lang="ts">
	import PageBody from '#site/PageBody.svelte'
	import PreviewBanner from '#components/PreviewBanner.svelte'
	import type { PageData } from './$types'

	interface Props {
		data: PageData
	}

	let { data }: Props = $props()
</script>

<PreviewBanner
	isPreview={data.isPreview}
	lastModified={data.previewData?.lastModified}
	canEdit={data.previewData?.canEdit}
/>

<PageBody page={data} preview />
