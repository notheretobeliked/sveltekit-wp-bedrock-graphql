<script lang="ts">
	/**
	 * A link drawn as a button, with the markup of WordPress's button block
	 * (`wp-block-button__link`), so the site's button rules in
	 * src/site/buttons.css style it and the editor's buttons alike.
	 *
	 * It adds no look of its own. Colours an editor (or a caller) chose arrive as
	 * `has-background` / `has-text-color` plus the colour's classes; without them
	 * the default colours come from CSS, which can therefore tell "unset" from
	 * "chosen".
	 */
	import { classNames } from '#lib/utilities/utilities.ts'
	import { presetSlug } from '#lib/font-sizes.js'

	interface Props {
		label?: string
		url?: string
		linkTarget?: string
		/** A palette slug, e.g. `red`. Leave out for the site's default. */
		backgroundColor?: string
		textColor?: string
		borderRadius?: string
		/** A font size slug, e.g. `sm`. Leave out to inherit. */
		fontSize?: string
		fontFamily?: string
		className?: string
	}

	let {
		label = 'Read more',
		url = '/',
		linkTarget,
		backgroundColor,
		textColor,
		borderRadius,
		fontSize,
		fontFamily,
		className = ''
	}: Props = $props()

	let classes = $derived(
		[
			'wp-block-button__link wp-element-button',
			backgroundColor &&
				`has-background has-${presetSlug(backgroundColor)}-background-color bg-${backgroundColor}`,
			textColor && `has-text-color has-${presetSlug(textColor)}-color text-${textColor}`,
			classNames(fontSize, null, null, fontFamily),
			className
		]
			.filter(Boolean)
			.join(' ')
	)
</script>

<a href={url} target={linkTarget} class={classes} style:border-radius={borderRadius}>
	{label}
</a>
