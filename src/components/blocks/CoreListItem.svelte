<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { classNames } from '#lib/utilities/utilities.ts'

	interface Props {
		block: BlockOf<'CoreListItem'>
		animation?: { delay?: string }
	}

	let { block }: Props = $props()
	let attrs = $derived(block.attributes)

	let content = $derived(attrs?.content ?? '')
	let attrClasses = $derived(classNames(attrs?.fontSize, attrs?.textColor, null, attrs?.fontFamily))
</script>

{#if content}
	<li class="wp-block-list-item {attrClasses}">
		{@html content}
	</li>
{/if}
