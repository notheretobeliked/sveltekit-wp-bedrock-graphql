# Site routes

SITE-OWNED. Pages and endpoints this site adds beside the ones WordPress
provides go in this folder; the template never changes it. `(site)` is a
SvelteKit route group, so it adds nothing to the address:
`src/routes/(site)/find-us/+page.svelte` is served at `/find-us`.

- API endpoints can live here or in `src/routes/api/`, which is site-owned too.
- Every other folder in `src/routes/` is the template's: the layout, the error
  page, `[...all]` (every WordPress page and post), `preview`, `plas`,
  `sitemap.xml` and `robots.txt`.
- A route here wins over a WordPress page at the same address. The build warns
  (`prerender_entry_generator_mismatch`) and goes on: rename one of the two.
- A page here is rendered on request unless it exports `prerender = true`, and
  it is not in the sitemap, which lists WordPress content.
- Add `+layout.svelte` here for a layout these pages share; it nests inside the
  site's header and footer.
