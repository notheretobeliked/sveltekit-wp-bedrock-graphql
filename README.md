## About this repo

This is a repo containing a basic SvelteKit installation with basic features to pull data from a headless Wordpress (roots/bedrock) installation.

If you are looking for how to develop a SvelteKit app using Gutenberg blocks as your editor metaphor, look no further! As far as I know this is the only Opensource project on Github that provides everything you need to get started.

The repo for the stock Wordpress with required plugins is [here](https://github.com/notheretobeliked/bedrock-sage-headless).

## Stack

- [SvelteKit 2](https://kit.svelte.dev/) with [Svelte 5](https://svelte.dev/) (runes mode)
- [Tailwind CSS 4](https://tailwindcss.com/) (via Vite plugin)
- [TypeScript](https://www.typescriptlang.org/) with strict mode
- [GraphQL Code Generator](https://the-guild.dev/graphql/codegen) for type-safe queries

## Features

- **Block rendering system** - A `BlockRenderer` component that maps Gutenberg block types to Svelte components, with Tailwind classes derived from block attributes (alignment, spacing, colors)
- **14 core block components** - Paragraph, Heading, Image, Video, Embed, Button/Buttons, Columns/Column, Group, List/ListItem, Spacer, Footnotes
- **Tailwind/Gutenberg integration** - Block alignment (`align-full`, `align-wide`) and background colors mapped to Tailwind utility classes
- **Dynamic catch-all routing** - A `[...all]` route that queries WordPress by URI, supporting pages and posts
- **SEO from Yoast** - OpenGraph and Twitter Card meta components pulling data from Yoast SEO via GraphQL
- **Content preview** - Token-based preview system for viewing draft/pending content from the WordPress editor
- **GraphQL codegen** - Auto-generated TypeScript types from your WordPress GraphQL schema

## Requirements

- Node.js (LTS recommended)
- [pnpm](https://pnpm.io/)
- A working WordPress installation with the following plugins active:
  - [WPGraphQL](https://www.wpgraphql.com/)
  - [wp-graphql-content-blocks](https://github.com/wpengine/wp-graphql-content-blocks)
  - [WPGraphQL for ACF](https://github.com/wp-graphql/wpgraphql-acf) (if using ACF)
  - [WPGraphQL for Yoast SEO](https://github.com/ashhitch/wp-graphql-yoast-seo) (for SEO features)
- Recommended: [bedrock-sage-headless](https://github.com/notheretobeliked/bedrock-sage-headless) as your backend
- A Primary Navigation menu set up and activated in the WordPress admin

## Installation

1. Clone the repo:

   ```
   git clone <repo-url> my-site-frontend
   cd my-site-frontend
   ```

2. Copy and configure environment:

   ```
   cp .env.example .env
   ```

   Edit `.env` with your values:
   - `GRAPHQL_ENDPOINT` - your WordPress GraphQL URL (e.g. `http://my-site.test/wp/graphql`)
   - `WORDPRESS_URL` - your WordPress base URL (e.g. `http://my-site.test`)
   - `PUBLIC_SITE_URL` - the public URL of your frontend (used for meta tags)
   - `GRAPHQL_SECRET` - the same value as `GRAPHQL_SECRET` in the backend's `.env` (optional against a local backend in development mode)

3. Install dependencies:

   ```
   pnpm install
   ```

4. Generate GraphQL types (requires a running WordPress backend):

   ```
   pnpm codegen
   ```

5. Start development server:
   ```
   pnpm dev
   ```

## Environment variables

| Variable                  | Required                       | Description                                                                                                                                 |
| ------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `GRAPHQL_ENDPOINT`        | Yes                            | WordPress GraphQL URL (e.g. `http://my-site.test/wp/graphql`)                                                                               |
| `WORDPRESS_URL`           | Yes                            | WordPress base URL                                                                                                                          |
| `PUBLIC_SITE_URL`         | Yes                            | Public frontend URL (for OpenGraph/meta tags)                                                                                               |
| `GRAPHQL_SECRET`          | Yes, outside local development | Shared secret the backend requires on every GraphQL request. Must match the backend's `GRAPHQL_SECRET`. Needed at build time and at runtime |
| `CDN_URL`                 | No                             | CDN URL for asset rewriting (leave empty for WordPress URLs)                                                                                |
| `PUBLIC_PLAUSIBLE_DOMAIN` | No                             | Plausible site domain; adds the analytics script, proxied through `/plas/*` so ad-blockers don't block it (leave empty for none)            |

## Project structure

```
src/
  site/                     # Everything specific to one site (see src/site/README.md)
    blocks/                 # The site's block components, registered automatically
    fragments.graphql       # GraphQL fields for the site's blocks and content types
    server.ts               # Block resolvers, extendPage, extendLayout
    theme.css               # Design tokens, shared with the backend theme
    typography.css          # Text blocks and font sizes, shared too
    buttons.css             # The button block, shared too
    Header.svelte, Footer.svelte, Head.svelte, PageBody.svelte, ErrorPage.svelte
  routes/
    +layout.svelte          # Root layout (site chrome, SEO meta)
    +layout.server.ts       # Loads the menu, once per build
    [...all]/               # Every WordPress page and post
    (site)/                 # The site's own pages (see its README.md)
    api/                    # The site's own endpoints
    preview/                # Preview mode for draft content
  components/
    BlockRenderer.svelte    # Maps block types to components (template + site)
    blocks/                 # The template's core block components
    atoms/                  # Reusable UI primitives
    SEO/                    # OpenGraph and Twitter meta components
  lib/
    graphql/
      query/                # The page, preview, menu and sitemap queries
      fragments/            # Fields shared by the page and preview queries
      documents.ts          # Queries assembled with template and site fragments
      generated.ts          # Auto-generated types (via pnpm codegen)
    server/
      page.ts               # Builds a page from a content node (both routes use it)
    utilities/
      graphql.ts            # GraphQL fetch utility
  env.ts                    # Every environment variable the app reads
  template.css              # Layout machinery shared by every site
```

## Images and the energy selector

Every image is drawn by `src/components/atoms/Image.svelte`; a lint rule rejects
a raw `<img>` anywhere else. It takes an image from `toImage()`
(`src/lib/images/image.ts`), which accepts whatever WordPress returns for an
image, and it decides which files to offer:

```svelte
<script lang="ts">
	import Image from '#components/atoms/Image.svelte'
	import { toImage } from '#lib/images/image.ts'
</script>

<Image image={toImage(block.hero?.image?.node)} layout="full" priority />
```

Query images with the `ImageFields` fragment so every size comes back:
`image { node { ...ImageFields } }`.

- `layout` says where the image sits (`content`, `wide`, `full`), which sets how
  large a file the browser picks. Pass `sizes` instead for anything else.
- `priority` marks the main image of a page. Core image blocks get it
  automatically when they are the first image near the top.

**Don't put `aspect-auto` on an image.** A lazy image goes out with
`sizes="auto, …"`, and for such an image the browser ignores the file's own
dimensions when laying it out; its shape comes from the `width` and `height`
attributes. Tailwind's `aspect-auto` (`aspect-ratio: auto`) discards that shape
and the image collapses to 150px high. For an image in its own shape, set no
aspect class at all (`h-auto` is enough). To give it a fixed shape on some
screens only, put the fixed shape on those screens (`max-md:aspect-square`)
rather than resetting it on the others (`aspect-square md:aspect-auto`).

Visitors choose how much image they are sent with
`src/components/EnergySelector.svelte` (in the footer by default): none, low
resolution or high, and optionally black and white. The choice is kept in their
browser. Every image is served small first and sharpens once the page has
loaded and the choice is known, so a prebuilt page never sends more than was
asked for. The exception is the `priority` image, which ships sharp in the page
itself; set `images.strict` to `true` in `src/site/config.ts` to remove that
exception. What each mode serves is decided in one function, `imageSources()`.

## Template and site

This repo is a template. A site built from it keeps all of its own work in
`src/site/` (plus `static/`, its own pages in `src/routes/(site)/` and its
endpoints in `src/routes/api/`), which the template never changes, so template
updates merge without conflicts. `pnpm template:check`
lists any template-owned file a site has changed; the site-owned paths are in
`.template-site-paths`.

After merging a template update, run `pnpm codegen`. The generated types and the
schema snapshot come from each site's own WordPress, so git keeps the site's
copy during the merge (`.gitattributes`) and codegen then brings in whatever
the template changed in its queries.

## Adding custom blocks

1. Create an ACF block in WordPress (via ACF or `acf-composer`)
2. Add its fields to `src/site/fragments.graphql` and run `pnpm codegen`
3. Create `src/site/blocks/AcfMyBlock.svelte`

The file name is the block's GraphQL type (`acf/my-block` is `AcfMyBlock`); it is
registered automatically. The component receives the block as its `block` prop.
See `src/site/blocks/README.md`.

## Styling content, on the site and in the editor at once

`src/site/theme.css`, `fonts.css`, `typography.css` and `buttons.css` are shared with the
backend theme (`resources/css/site/`, byte-identical), so the block editor draws
content the way the site does.

**Text blocks** render with the class WordPress gives them in the editor:
`wp-block-paragraph`, `wp-block-heading`, `wp-block-list`, `wp-block-quote`,
`wp-block-image`, `wp-block-post-title`. Write prose rules in `typography.css`
against those classes and they apply in both places, without touching the
header, the footer or your own components the way a bare `p` selector would:

```css
.wp-block-paragraph {
	@apply mb-4 text-base;
}
```

**Font sizes.** A block with a size picked in WordPress carries
`has-{size}-font-size`, as it does in WordPress. The rule for each class is
generated at build time from the `--text-*` tokens in `theme.css`, on both
sides, so a plain size needs no CSS and no configuration. To change a size at a
breakpoint, set `--block-font-size` and `--block-line-height` on its class in
`typography.css`:

```css
/* "lg" text is body-sized on small screens */
@media (width < theme(--breakpoint-md)) {
	.has-lg-font-size {
		--block-font-size: var(--text-base);
		--block-line-height: var(--text-base--line-height);
	}
}
```

That is all it takes in the editor too. WordPress draws a size there with an
`!important` rule that reads its own `--wp--preset--font-size--…` property; the
generated rule points that property at the same value, so yours wins without
`!important`. WordPress separates digits from letters in the class name: the
`2xl` size is `has-2-xl-font-size`. The same goes for a site's own display
class on a block that also has a picked size, say a hero headline the site
draws at `10vw`: in the editor WordPress's rule beats a plain `font-size`, so
set `--block-font-size` (and `--block-line-height`) in that class instead.

**Buttons** render with WordPress's markup, `.wp-block-button >
.wp-block-button__link`, and are styled in `src/site/buttons.css`, the fourth
shared file. A style an editor picks is an `is-style-*` class on
`.wp-block-button`. The link has `has-background` / `has-text-color` only when
an editor chose a colour, so the default colours go on
`.wp-block-button__link:not(.has-background)` and never fight a chosen one.

**Default gaps.** `--columns-gap` and `--buttons-gap` in `theme.css` are the gap
of a Columns or Buttons block that has none of its own. A gap an editor sets on
the block wins.

## Post titles

A page is exactly its blocks, so a title shows where the content has a post
title block (`core/post-title`). It renders as a plain heading
(`.wp-block-post-title`) with the site's heading styles, and an editor moves and
styles it like any other block.

The backend starts every new post with one (every public post type except
pages), locked against removal, and `wp headless add-post-titles` adds it to
existing posts that lack it (try `--dry-run` first). Content without the block
gets no title from the template, the same as before, so nothing changes for a
site until its content has the block.

A site that draws titles itself in `src/site/PageBody.svelte` checks
`page.hasTitleBlock` first, so a title never shows twice:

```svelte
{#if !page.hasTitleBlock && 'title' in page.node}
	<h1 class="wp-block-post-title">{page.node.title}</h1>
{/if}
```

## Checking the editor against the site

`pnpm compare:editor <path>` opens a page in the WordPress block editor and on
the running frontend, measures every piece of text and every image in both, and
lists what differs: font size, line height, weight, colour, widths and the gaps
between blocks.

```
pnpm dev                          # in another terminal
pnpm compare:editor /about
pnpm compare:editor / --backend ../backend
```

**In a site built from this template, the site is the reference.** When the two differ, change the backend's editor
styles (`resources/css/` in the theme) until the editor matches the site, never
the other way around. It needs the local backend (it logs in through wp-cli);
`--backend` or `BACKEND_DIR` points at its Bedrock root. It exits 1 when it
finds differences.

## Deployment

We recommend Vercel for instant prototyping, it's free -- you just need to set up the .env with correct values and deploy! NB your Wordpress installation must be public and reachable from the Internet for this to work.

For other options, see the [SvelteKit docs on adapters](https://kit.svelte.dev/docs/adapters). The project uses `adapter-auto` which auto-detects your deployment platform.

For ISR/revalidation, set the `VERCEL_WEBHOOK` env var in your WordPress backend to trigger redeployment when content is published.

## Scripts

| Command        | Description                         |
| -------------- | ----------------------------------- |
| `pnpm dev`     | Start development server            |
| `pnpm build`   | Build for production                |
| `pnpm preview` | Preview production build locally    |
| `pnpm codegen` | Regenerate GraphQL TypeScript types |
| `pnpm check`   | Run Svelte and TypeScript checks    |
| `pnpm lint`    | Run Prettier and ESLint             |
| `pnpm format`  | Auto-format code with Prettier      |

I would love to collaborate in turning this into a more fleshed out and fully formed system for the world to use. <a href="mailto:erik@nhtbl.studio">Reach out</a> if you're interested!

## Licensed as Climate Strike Software.

Climate Strike Software is software that uses the [Climate Strike License](https://github.com/climate-strike/license), a software license that developers can use to prohibit the use of their code by applications or companies that threaten to accelerate climate change through fossil fuel extraction.

[![Build Status](https://img.shields.io/static/v1.svg?label=CSL&message=software%20against%20climate%20change&color=green?style=flat&logo=github)](https://img.shields.io/static/v1.svg?label=CSL&message=software%20against%20climate%20change&color=green?style=flat&logo=github)
