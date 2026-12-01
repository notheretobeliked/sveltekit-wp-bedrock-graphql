<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import { blockStyle, radiusToCss } from '#lib/utilities/block-attributes.ts'
	import Button from '#components/atoms/Button.svelte'
	import { textAlignClass } from '#lib/utilities/utilities.ts'

	interface Props {
		block: BlockOf<'CoreButton'>
	}

	let { block }: Props = $props()

	let attrs = $derived(block.attributes)
	// A radius set on the block; undefined leaves the Button's own default.
	let borderRadius = $derived(radiusToCss(blockStyle(attrs?.style)?.border?.radius))
</script>

<Button
	label={attrs?.text ?? ''}
	url={attrs?.url ?? '/'}
	linkTarget={attrs?.linkTarget ?? undefined}
	backgroundColor={attrs?.backgroundColor ?? undefined}
	textColor={attrs?.textColor ?? undefined}
	{borderRadius}
	fontSize={attrs?.fontSize ?? undefined}
	fontFamily={attrs?.fontFamily ?? undefined}
	className={[textAlignClass(attrs?.textAlign, attrs?.className), attrs?.className]
		.filter(Boolean)
		.join(' ')}
/>
