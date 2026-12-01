# Site blocks

Every `.svelte` file here is a block component, registered automatically under
its file name. The template never changes this folder.

- `AcfHero.svelte` renders blocks whose GraphQL type is `AcfHero` (the ACF block
  `acf/hero`).
- A file named like a template block, for example `CoreButton.svelte`, replaces
  the template's component for that block.

A component receives the block as its `block` prop. Type it with `BlockOf`,
which gives the block exactly the fields its fragment in `../fragments.graphql`
selects, so `pnpm check` fails if the component reads a field the query doesn't
fetch:

```svelte
<script lang="ts">
	import type { BlockOf } from '#lib/types/wp-types.ts'

	let { block }: { block: BlockOf<'AcfHero'> } = $props()
	// block.hero.title is typed from the fragment; no cast needed
</script>
```

`BlockOf<'AcfHero'>` exists once the block is in the schema snapshot and has a
fragment, so add the fields and run `pnpm codegen` first. JSON attributes
(`style`, `layout`) are `unknown`: read them with `blockStyle()` and
`blockLayout()` from `#lib/utilities/block-attributes.ts`.

To change how the renderer treats the block, export `block` from a module script:

```svelte
<script module lang="ts">
	export const block = {
		prose: true, // no wrapper div; the component gets an `animation` prop
		container: false, // children animate in turn instead of the block itself
		selfAnimating: false, // the component handles its own reveal
		wrapperClass: 'pb-8' // extra classes on the wrapper div
	}
</script>
```

Adding a block touches only site files:

1. the component here,
2. its fields in `../fragments.graphql` (then `pnpm codegen`),
3. optionally a resolver in `../server.ts` if it needs extra data,
4. any dynamic classes in `../site.css`.
