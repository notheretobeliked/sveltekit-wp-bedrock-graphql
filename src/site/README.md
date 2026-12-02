# The site layer

Everything that makes this site different from the template lives in this
folder. The template never changes these files after creating them, so a
template update never conflicts with site work. `bin/template-check` lists any
template-owned file the site has changed anyway.

| File                             | What it is for                                                                                                                                |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `blocks/*.svelte`                | The site's block components, registered automatically by file name. A file named like a core block replaces it. See `blocks/README.md`.       |
| `fragments.graphql`              | GraphQL fields for the site's blocks and content types. Used by the page query and the preview query alike. Run `pnpm codegen` after editing. |
| `server.ts`                      | Server hooks: `blockResolvers` (extra data per block), `extendPage`, `extendLayout`.                                                          |
| `env.ts`                         | Environment variables the site reads beyond the template's.                                                                                   |
| `config.ts`                      | Page language, published content types, the reveal animation, image loading, and the classes for the font families an editor can pick.        |
| `theme.css`                      | Design tokens: colors, fonts, sizes, breakpoints, the two content widths, the default gap between columns and between buttons.                |
| `fonts.css`                      | Web fonts.                                                                                                                                    |
| `typography.css`                 | Base styles for text blocks, and how font sizes step between breakpoints. See "Styling content" in the main README.                           |
| `buttons.css`                    | The button block: its default look, colours and styles.                                                                                       |
| `site.css`                       | Any other site styles, and the color safelist.                                                                                                |
| `Header.svelte`, `Footer.svelte` | Site chrome.                                                                                                                                  |
| `Head.svelte`                    | Favicons, manifest and other non-SEO head tags.                                                                                               |
| `PageBody.svelte`                | The wrapper around a page's blocks.                                                                                                           |
| `ErrorPage.svelte`               | What a visitor sees when a page is missing or fails to load.                                                                                  |

## Shared with the backend

`theme.css`, `fonts.css`, `typography.css` and `buttons.css` are the same four
files as `resources/css/site/` in the backend theme, where they style the block
editor and generate its color palette, font sizes, content widths and default
gaps. Edit them in one repo and copy them to the other:

```
cp src/site/{theme,fonts,typography,buttons}.css ../backend/web/app/themes/sage-headless/resources/css/site/
```

## Adding a block

1. Create it in WordPress (`app/Blocks` in the backend theme). It is allowed in
   the editor automatically.
2. Add its fields to `fragments.graphql` and run `pnpm codegen`.
3. Add `blocks/AcfMyBlock.svelte`.

Nothing outside this folder changes.
