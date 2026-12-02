<script module lang="ts">
	import type { Component } from 'svelte'
	import { dev } from '$app/env'
	import type { EditorBlock } from '#lib/types/wp-types.ts'
	import { extractBlockClasses } from '#lib/utilities/block-attributes.ts'
	import { reveal } from '#lib/site-config.ts'

	// Block component imports
	import CoreButton from './blocks/CoreButton.svelte'
	import CoreButtons from './blocks/CoreButtons.svelte'
	import CoreColumn from './blocks/CoreColumn.svelte'
	import CoreColumns from './blocks/CoreColumns.svelte'
	import CoreCover from './blocks/CoreCover.svelte'
	import CoreEmbed from './blocks/CoreEmbed.svelte'
	import CoreFootnotes from './blocks/CoreFootnotes.svelte'
	import CoreGroup from './blocks/CoreGroup.svelte'
	import CoreHeading from './blocks/CoreHeading.svelte'
	import CoreHtml from './blocks/CoreHtml.svelte'
	import CoreImage from './blocks/CoreImage.svelte'
	import CoreList from './blocks/CoreList.svelte'
	import CoreListItem from './blocks/CoreListItem.svelte'
	import CoreLatestPosts from './blocks/CoreLatestPosts.svelte'
	import CoreParagraph from './blocks/CoreParagraph.svelte'
	import CoreQuote from './blocks/CoreQuote.svelte'
	import CoreSpacer from './blocks/CoreSpacer.svelte'
	import CoreVideo from './blocks/CoreVideo.svelte'
	import CoreAccordion from './blocks/CoreAccordion.svelte'
	import CoreAccordionItem from './blocks/CoreAccordionItem.svelte'
	import CoreQuery from './blocks/CoreQuery.svelte'
	import CorePostTemplate from './blocks/CorePostTemplate.svelte'
	import CorePostTitle from './blocks/CorePostTitle.svelte'
	import CorePostDate from './blocks/CorePostDate.svelte'
	import CorePostFeaturedImage from './blocks/CorePostFeaturedImage.svelte'
	import CoreQueryNoResults from './blocks/CoreQueryNoResults.svelte'
	import CoreQueryPagination from './blocks/CoreQueryPagination.svelte'
	import CoreQueryPaginationPrevious from './blocks/CoreQueryPaginationPrevious.svelte'
	import CoreQueryPaginationNumbers from './blocks/CoreQueryPaginationNumbers.svelte'
	import CoreQueryPaginationNext from './blocks/CoreQueryPaginationNext.svelte'

	/**
	 * Blocks are dispatched on the runtime `type` string, so this is the one place
	 * the block's type isn't known statically: each component declares its own
	 * `BlockOf<'...'>` prop, and the registry holds them all.
	 */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	type BlockComponent = Component<{ block: any; animation?: { delay?: string } }>

	/**
	 * How BlockRenderer treats a block type. A site block sets these by exporting
	 * a `block` object from its module script (see src/site/blocks/README.md).
	 */
	interface BlockOptions {
		/** Render bare, without the wrapper div. The component receives `animation` and applies its own spacing. */
		prose?: boolean
		/** A layout container: it skips its own reveal animation and its children animate in turn. */
		container?: boolean
		/** The component animates itself, so the wrapper must not. */
		selfAnimating?: boolean
		/** Extra classes for the wrapper div, e.g. default spacing. */
		wrapperClass?: string
	}

	// The template's blocks, keyed by block type (the GraphQL `type` field).
	const coreBlocks: Record<string, BlockComponent> = {
		CoreAccordion,
		CoreAccordionItem,
		CoreButton,
		CoreButtons,
		CoreColumn,
		CoreColumns,
		CoreCover,
		CoreEmbed,
		CoreFootnotes,
		CoreGroup,
		CoreHeading,
		CoreHtml,
		CoreImage,
		CoreLatestPosts,
		CoreList,
		CoreListItem,
		CoreParagraph,
		CorePostDate,
		CorePostFeaturedImage,
		CorePostTemplate,
		CorePostTitle,
		CoreQuery,
		CoreQueryNoResults,
		CoreQueryPagination,
		CoreQueryPaginationNext,
		CoreQueryPaginationNumbers,
		CoreQueryPaginationPrevious,
		CoreQuote,
		CoreSpacer,
		CoreVideo
	}

	const coreOptions: Record<string, BlockOptions> = {
		CoreColumns: { container: true },
		CoreGroup: { container: true },
		CoreParagraph: { prose: true },
		CoreHeading: { prose: true },
		CoreImage: { prose: true },
		CoreList: { prose: true },
		CoreListItem: { prose: true },
		CorePostTitle: { prose: true },
		CoreQuote: { prose: true }
	}

	/**
	 * The site's blocks: every component in src/site/blocks, registered under its
	 * file name. `AcfHero.svelte` renders blocks of type `AcfHero`; a file named
	 * like a core block (`CoreButton.svelte`) replaces the template's.
	 */
	const siteModules = import.meta.glob<{ default: BlockComponent; block?: BlockOptions }>(
		'/src/site/blocks/*.svelte',
		{ eager: true }
	)

	const blockComponents: Record<string, BlockComponent> = { ...coreBlocks }
	const blockOptions: Record<string, BlockOptions> = { ...coreOptions }

	for (const [path, module] of Object.entries(siteModules)) {
		const type = path.slice(path.lastIndexOf('/') + 1, -'.svelte'.length)
		blockComponents[type] = module.default
		// A replacement for a core block keeps that block's options unless it sets its own.
		if (module.block) blockOptions[type] = module.block
	}

	/**
	 * The component registered for a block type, with the site's replacements
	 * applied. For blocks that render their children directly instead of through
	 * BlockRenderer (CoreButtons), so a site's `CoreButton.svelte` is still used.
	 */
	export function blockComponent(type: string): BlockComponent | undefined {
		return blockComponents[type]
	}
</script>

<script lang="ts">
	interface Props {
		forceFull?: boolean
		forceFullHeight?: boolean
		block: EditorBlock
		staggerIndex?: number
	}

	let { forceFull = false, forceFullHeight = false, block, staggerIndex }: Props = $props()

	// Derived values for reactivity
	let blockType = $derived(block.type ?? '')
	let component = $derived(blockComponents[blockType])
	let options = $derived(blockOptions[blockType] ?? {})

	// A block the frontend has no component for renders nothing. Say so while
	// developing: it usually means a missing file in src/site/blocks.
	$effect(() => {
		if (dev && blockType && !component) {
			console.warn(`No component for block type "${blockType}" (${block.name}).`)
		}
	})
	let isProse = $derived(options.prose === true)
	let align = $derived(
		forceFull || block.name === 'core/column' ? 'full' : (block.attributes?.align ?? 'none')
	)
	let verticalAlignment = $derived(block.attributes?.verticalAlignment ?? null)

	// Use shared utility for block classes
	let blockClasses = $derived(extractBlockClasses(block.attributes))

	let blockClass = $derived(block.name?.toLowerCase().replace('/', '-') ?? '')

	// Content width and centering are owned by the `.page-main` parent rule in
	// app.css (it caps non-align children at the content width). Wrappers only
	// declare which alignment bucket they belong to via alignfull/alignwide.
	let alignClasses = $derived.by(() => {
		switch (align) {
			case 'full':
				return 'alignfull w-full max-w-full'
			case 'wide':
				return 'alignwide w-full'
			default:
				return 'w-full'
		}
	})

	let verticalAlignClasses = $derived.by(() => {
		switch (verticalAlignment) {
			case 'stretch':
				return 'flex items-stretch'
			case 'center':
				return 'flex items-center'
			case 'bottom':
				return 'flex items-end'
			case 'top':
				return 'flex items-start'
			default:
				return ''
		}
	})

	// Scroll-triggered fade-in animation, unless the site switched it off
	// (`reveal` in src/site/config.ts).
	let isTopLevel = $derived(!block.parentClientId)
	let shouldAnimate = $derived(
		reveal &&
			!options.selfAnimating &&
			((isTopLevel && !options.container) || staggerIndex !== undefined)
	)
	let staggerDelay = $derived(staggerIndex !== undefined ? `${staggerIndex * 0.15}s` : '0s')

	// Animation prop passed to prose components
	let animation = $derived(shouldAnimate ? { delay: staggerDelay } : undefined)

	// For structural blocks, manage animation on the wrapper div
	let visible = $state(true) // start visible for SSR
	let el: HTMLDivElement | undefined = $state()

	$effect(() => {
		if (isProse || !shouldAnimate || !el) return
		if (typeof window === 'undefined') return
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

		const rect = el.getBoundingClientRect()
		if (rect.top < window.innerHeight) return

		visible = false
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					visible = true
					observer.disconnect()
				}
			},
			{ threshold: 0.1 }
		)
		observer.observe(el)
		return () => observer.disconnect()
	})
</script>

{#if isProse && component}
	{@const Component = component}
	<Component {block} {animation} />
{:else}
	<div
		class="block-wrapper {blockClass} {verticalAlignClasses} {alignClasses} {blockClasses.spacingClasses} {blockClasses.bgClasses} {blockClasses.textColorClasses} {blockClasses.className} {options.wrapperClass ??
			''} {forceFullHeight ? 'h-full' : ''}"
		class:block-reveal={shouldAnimate}
		class:block-visible={visible}
		style:transition-delay={shouldAnimate && staggerIndex !== undefined ? staggerDelay : undefined}
		style:border-radius={blockClasses.borderRadius}
		bind:this={el}
	>
		{#if component}
			{@const Component = component}
			<Component {block} />
		{/if}
	</div>
{/if}
