<script lang="ts">
	/**
	 * Lets a visitor choose how much image the site sends them: none, low
	 * resolution or high, and optionally black and white. Put it wherever the
	 * site wants it (src/site/Header.svelte, the footer); style it with `class`
	 * and the `energy-selector` hooks.
	 */
	import { energy } from '#lib/images/energy.svelte.ts'
	import type { ImageMode } from '#lib/images/image.ts'

	interface Props {
		/** Offer the black and white switch. */
		mono?: boolean
		/** Offer the "no images" choice. */
		none?: boolean
		legend?: string
		labels?: Partial<Record<ImageMode | 'mono', string>>
		class?: string
	}

	let {
		mono = true,
		none = true,
		legend = 'Images',
		labels = {},
		class: className = ''
	}: Props = $props()

	$effect(() => energy.init())

	const text = $derived({
		none: 'None',
		low: 'Low resolution',
		high: 'High resolution',
		mono: 'Black and white',
		...labels
	})
	const choices = $derived<ImageMode[]>(none ? ['none', 'low', 'high'] : ['low', 'high'])
</script>

<fieldset class="energy-selector {className}">
	<legend>{legend}</legend>
	{#each choices as choice (choice)}
		<label>
			<input
				type="radio"
				name="energy-mode"
				value={choice}
				checked={energy.ready && energy.mode === choice}
				onchange={() => (energy.mode = choice)}
			/>
			{text[choice]}
		</label>
	{/each}
	{#if mono}
		<label>
			<input
				type="checkbox"
				checked={energy.ready && energy.mono}
				onchange={(event) => (energy.mono = event.currentTarget.checked)}
			/>
			{text.mono}
		</label>
	{/if}
</fieldset>
