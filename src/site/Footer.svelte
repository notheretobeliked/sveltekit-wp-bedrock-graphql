<script lang="ts">
	/**
	 * SITE-OWNED. The footer, rendered below every page. Empty by default.
	 * It receives the layout data (menu, plus whatever src/site/server.ts
	 * `extendLayout` returns). The template never changes this file.
	 */
	import type { LayoutData } from '../routes/$types'

	interface Props {
		data: LayoutData
	}

	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	let { data }: Props = $props()
</script>
