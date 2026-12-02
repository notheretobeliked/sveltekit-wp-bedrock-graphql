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
	// A radius set on the block; undefined leaves the default in src/site/buttons.css.
	let borderRadius = $derived(radiusToCss(blockStyle(attrs?.style)?.border?.radius))
</script>

<!-- WordPress's markup: the block carries the style an editor picked
     (is-style-outline) and any extra class; the link inside is the button. -->
<div class="wp-block-button {attrs?.className ?? ''}">
	<Button
		label={attrs?.text ?? ''}
		url={attrs?.url ?? '/'}
		linkTarget={attrs?.linkTarget ?? undefined}
		backgroundColor={attrs?.backgroundColor ?? undefined}
		textColor={attrs?.textColor ?? undefined}
		{borderRadius}
		fontSize={attrs?.fontSize ?? undefined}
		fontFamily={attrs?.fontFamily ?? undefined}
		className={textAlignClass(attrs?.textAlign, attrs?.className)}
	/>
</div>
