import type { ImageMode } from './image.ts'

/**
 * The visitor's energy setting: how much image they want (none, low, high) and
 * whether in black and white. Chosen with components/EnergySelector.svelte,
 * kept in localStorage, and read by components/atoms/Image.svelte.
 *
 * The same two keys are read by the script in app.html, which puts the setting
 * on <html> before the page paints. Keep the names in sync.
 */
const MODE_KEY = 'image-mode'
const MONO_KEY = 'image-mono'
const modes: readonly ImageMode[] = ['none', 'low', 'high']

const read = (key: string) => {
	try {
		return localStorage.getItem(key)
	} catch {
		// Storage can be blocked (private mode, strict settings).
		return null
	}
}

const write = (key: string, value: string | null) => {
	try {
		if (value === null) localStorage.removeItem(key)
		else localStorage.setItem(key, value)
	} catch {
		// The setting then lasts for this visit only.
	}
}

class Energy {
	#mode = $state<ImageMode>('high')
	#mono = $state(false)
	#ready = $state(false)

	/** False on the server and until the saved setting has been read in the browser. */
	get ready() {
		return this.#ready
	}

	get mode() {
		return this.#mode
	}

	set mode(value: ImageMode) {
		if (!modes.includes(value)) return
		this.#mode = value
		write(MODE_KEY, value)
		document.documentElement.dataset.images = value
	}

	/** Images in black and white. */
	get mono() {
		return this.#mono
	}

	set mono(value: boolean) {
		this.#mono = value
		write(MONO_KEY, value ? '1' : null)
		document.documentElement.toggleAttribute('data-images-mono', value)
	}

	/** Reads the saved setting. Safe to call from every component; it runs once, in the browser. */
	init() {
		if (this.#ready || typeof document === 'undefined') return
		const saved = read(MODE_KEY) as ImageMode | null
		if (saved && modes.includes(saved)) this.#mode = saved
		this.#mono = read(MONO_KEY) === '1'
		this.#ready = true
	}
}

export const energy = new Energy()
