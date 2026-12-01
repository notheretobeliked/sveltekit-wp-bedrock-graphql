<script lang="ts">
	import PageBody from '#site/PageBody.svelte'
	import type { PageData } from './$types'

	interface Props {
		data: PageData
	}

	let { data }: Props = $props()
</script>

<PageBody page={data} />
