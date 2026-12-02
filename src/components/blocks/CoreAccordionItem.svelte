<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'
	import type { CoreAccordionHeadingAttributes } from '#lib/graphql/generated.ts'
	import BlockRenderer from '#components/BlockRenderer.svelte'
	import { classNames } from '#lib/utilities/utilities.ts'

	interface Props {
		block: BlockOf<'CoreAccordionItem'>
	}

	let { block }: Props = $props()

	let children = $derived(block.children ?? [])
	let heading = $derived(children.find((c) => c.type === 'CoreAccordionHeading'))
	let panel = $derived(children.find((c) => c.type === 'CoreAccordionPanel'))

	let headingAttrs = $derived(
		heading?.attributes as
			| (CoreAccordionHeadingAttributes & { headingLevel?: number | null })
			| undefined
	)

	let title = $derived(headingAttrs?.title ?? '')
	let showIcon = $derived(headingAttrs?.showIcon ?? true)
	// WordPress's accordion heading is an h3 unless the editor picks another level.
	let level = $derived(Math.min(6, Math.max(1, Math.round(headingAttrs?.headingLevel ?? 3))))
	let fontSize = $derived(headingAttrs?.fontSize ?? '')
	let fontFamily = $derived(headingAttrs?.fontFamily ?? '')
	let openByDefault = $derived(block.attributes?.openByDefault ?? false)
	let panelChildren = $derived(panel?.children ?? [])

	// Seeded rather than assigned from an $effect so the server-rendered markup
	// already reflects openByDefault. An effect only runs after hydration, which
	// left every item collapsed in the prerendered HTML and for anyone without JS.
	// Capturing only the initial value is the intent here.
	// svelte-ignore state_referenced_locally
	let isOpen = $state(openByDefault)

	let typographyClasses = $derived(classNames(fontSize, null, null, fontFamily))
</script>

<!-- A heading, so the site's heading styles apply as they do in the editor. -->
<!-- Closed, the heading's own margin goes: nothing follows it inside the item. -->
<svelte:element
	this={`h${level}`}
	class="wp-block-accordion-heading {typographyClasses} {isOpen ? '' : 'mb-0'}"
>
	<button
		type="button"
		onclick={() => (isOpen = !isOpen)}
		aria-expanded={isOpen}
		class="flex w-full cursor-pointer items-center justify-between gap-4 py-[10px] text-left"
	>
		<span>{@html title}</span>
		{#if showIcon}
			<span
				class="shrink-0 transition-transform duration-300 {isOpen ? 'rotate-45' : ''}"
				aria-hidden="true">+</span
			>
		{/if}
	</button>
</svelte:element>
<div
	class="grid transition-[grid-template-rows] duration-300 ease-in-out"
	style="grid-template-rows: {isOpen ? '1fr' : '0fr'}"
>
	<!-- The grid row animates between 0fr and 1fr; this child clips the content.
	     No bottom padding, and the last block's margin is dropped: the gap below
	     the accordion is the block spacing alone, as in the editor. -->
	<div class="overflow-hidden [&>*:last-child]:mb-0">
		{#each panelChildren as childBlock}
			<BlockRenderer block={childBlock} forceFull />
		{/each}
	</div>
</div>
