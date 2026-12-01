<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'

	interface Props {
		block: BlockOf<'CoreSpacer'>
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let height = $derived(attrs?.height ?? '5px')
</script>

<div style="height:{height}"></div>
