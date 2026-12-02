/**
 * Compares how a page renders in the WordPress block editor with how it renders
 * on the frontend, in a real browser, and lists every difference in size,
 * spacing, type and colour.
 *
 * The frontend is the reference. When the two differ, fix the backend's editor
 * styles (resources/css in the theme) so the editor matches the site, not the
 * other way around.
 *
 * Local use only: it logs into the local WordPress through wp-cli.
 *
 *   pnpm dev                                  # in another terminal
 *   pnpm compare:editor /about
 *   pnpm compare:editor / --backend ../backend --site http://localhost:5173
 *
 * Options
 *   --backend <dir>     Bedrock root of the local backend (default ../wp-headless,
 *                       or the BACKEND_DIR environment variable)
 *   --site <url>        Running frontend (default http://localhost:5173)
 *   --width <px>        Width of the editor window (default 1440). The site is
 *                       opened at the width of the editor's canvas, which is
 *                       narrower by the sidebars, so both are at one breakpoint.
 *   --tolerance <px>    Differences up to this are ignored (default 1)
 *   --screenshots <dir> Save editor.png and site.png there
 *
 * Exits 1 when it finds differences, so it can gate a migration.
 */
import 'dotenv/config'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { chromium } from '@playwright/test'

const args = process.argv.slice(2)
const option = (name, fallback) => {
	const i = args.indexOf(`--${name}`)
	return i === -1 ? fallback : args.splice(i, 2)[1]
}

const backendDir = path.resolve(option('backend', process.env.BACKEND_DIR || '../wp-headless'))
const siteUrl = option('site', 'http://localhost:5173').replace(/\/$/, '')
const width = Number(option('width', 1440))
const tolerance = Number(option('tolerance', 1))
const screenshots = option('screenshots', null)
const pagePath = args[0]

if (!pagePath || !pagePath.startsWith('/')) {
	console.error('usage: pnpm compare:editor <path, e.g. /about> [--backend <dir>] [--site <url>]')
	process.exit(2)
}

/** Ask the local WordPress for the page's ID, its editor URL and a login for an admin. */
function wordpress() {
	const php = `
		$path = ${JSON.stringify(pagePath)};
		$id = $path === '/' ? (int) get_option('page_on_front') : url_to_postid(home_url($path));
		$admins = get_users(['role' => 'administrator', 'number' => 1, 'fields' => 'ID']);
		$user = (int) ($admins[0] ?? 0);
		$expires = time() + 600;
		echo 'COMPARE=' . wp_json_encode([
			'id' => $id,
			'editor' => admin_url('post.php?post=' . $id . '&action=edit'),
			'host' => wp_parse_url(home_url(), PHP_URL_HOST),
			'cookies' => [
				AUTH_COOKIE => wp_generate_auth_cookie($user, $expires, 'auth'),
				SECURE_AUTH_COOKIE => wp_generate_auth_cookie($user, $expires, 'secure_auth'),
				LOGGED_IN_COOKIE => wp_generate_auth_cookie($user, $expires, 'logged_in'),
			],
		]);`
	let out
	try {
		out = execFileSync('wp', ['eval', php], {
			cwd: backendDir,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore']
		})
	} catch {
		console.error(
			`Couldn't run wp-cli in ${backendDir}. Pass --backend <Bedrock root of the local backend>.`
		)
		process.exit(2)
	}
	const line = out.split('\n').find((l) => l.startsWith('COMPARE='))
	const info = line && JSON.parse(line.slice('COMPARE='.length))
	if (!info?.id) {
		console.error(`WordPress has no page at ${pagePath}.`)
		process.exit(2)
	}
	return info
}

/**
 * Runs in the browser. Collects every piece of visible text and every image
 * inside the content root, with the styles that decide how it looks.
 */
function collect(rootSelector) {
	const root = document.querySelector(rootSelector)
	if (!root) return null

	const round = (n) => Math.round(n * 10) / 10
	const origin = root.getBoundingClientRect().top
	const items = []

	// `box` is what gets measured: the text itself for text (so a narrow label in
	// a wide container compares equal to the same label in a narrow one), the
	// element for images.
	const add = (key, el, box = el) => {
		const rect = box.getBoundingClientRect()
		if (!rect.width || !rect.height) return
		const style = getComputedStyle(el)
		if (style.visibility === 'hidden' || Number(style.opacity) === 0) return
		if (el.checkVisibility && !el.checkVisibility()) return
		// Clipped away, e.g. inside a closed accordion panel.
		for (let parent = el.parentElement; parent && parent !== root; parent = parent.parentElement) {
			const clip = parent.getBoundingClientRect()
			if (clip.height < 1 || clip.width < 1) return
		}
		items.push({
			key,
			top: round(rect.top - origin),
			bottom: round(rect.bottom - origin),
			left: round(rect.left - root.getBoundingClientRect().left),
			width: round(rect.width),
			height: round(rect.height),
			fontSize: round(parseFloat(style.fontSize)),
			lineHeight: style.lineHeight === 'normal' ? 'normal' : round(parseFloat(style.lineHeight)),
			fontWeight: style.fontWeight,
			fontFamily: style.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
			color: style.color,
			textAlign: { start: 'left', end: 'right' }[style.textAlign] ?? style.textAlign
		})
	}

	const seen = new Set()
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
	let node
	while ((node = walker.nextNode())) {
		const text = node.textContent.replace(/\s+/g, ' ').trim()
		const el = node.parentElement
		if (!text || !el || seen.has(el)) continue
		// Icons and separators ("+", "›", "·") aren't content, and rotate.
		if (!/[\p{L}\p{N}]/u.test(text)) continue
		seen.add(el)
		const range = document.createRange()
		range.selectNodeContents(node)
		add(`"${text.slice(0, 48)}"`, el, range)
	}

	for (const img of root.querySelectorAll('img')) {
		const file = (img.currentSrc || img.src).split('/').pop().split('?')[0]
		// The same upload at any size: drop "-1024x644" and the extension.
		add(`image ${file.replace(/-\d+x\d+(?=\.\w+$)/, '').replace(/\.\w+$/, '')}`, img)
	}

	return items.sort((a, b) => a.top - b.top || a.left - b.left)
}

const wp = wordpress()
const browser = await chromium.launch()
// Reduced motion: the frontend's reveal animation otherwise leaves blocks below
// the fold shifted and transparent while they are measured.
const context = await browser.newContext({
	viewport: { width, height: 1000 },
	reducedMotion: 'reduce'
})
await context.addCookies(
	Object.entries(wp.cookies).map(([name, value]) => ({ name, value, domain: wp.host, path: '/' }))
)

// Editor first: the canvas is an iframe (unless a block forces the legacy,
// non-iframed editor) and is narrower than the window, by the width of the
// sidebars. Breakpoints follow the canvas, so its width is the one to compare at.
const editor = await context.newPage()
await editor.goto(wp.editor, { waitUntil: 'load' })
await editor.waitForSelector('iframe[name="editor-canvas"], .is-root-container', { timeout: 30000 })
await editor.waitForTimeout(3000)
const canvas =
	editor.frames().find((frame) => frame.name() === 'editor-canvas') ?? editor.mainFrame()
await canvas.waitForSelector('.is-root-container', { timeout: 15000 }).catch(() => {})
const canvasWidth = await canvas.evaluate(() => window.innerWidth)
const editorItems = await canvas.evaluate(`(${collect})('.is-root-container')`)

// Frontend, in a window as wide as the editor's canvas, so both sides are at
// the same breakpoint.
const site = await context.newPage()
await site.setViewportSize({ width: canvasWidth, height: 1000 })
const siteAddress = siteUrl + pagePath
let response
try {
	response = await site.goto(siteAddress, { waitUntil: 'load', timeout: 30000 })
} catch (error) {
	console.error(
		`The frontend didn't load at ${siteAddress} (${String(error.message).split('\n')[0]}).\n` +
			'Is `pnpm dev` running? Pass --site <url> if it is on another address.'
	)
	await browser.close()
	process.exit(2)
}
if (!response?.ok()) {
	const status = response?.status() ?? 'no response'
	console.error(
		`The frontend answered ${status} for ${siteAddress}.` +
			(status === 404
				? ' Is the page published, and is the frontend pointed at this backend?'
				: ' Check the terminal running `pnpm dev`.')
	)
	await browser.close()
	process.exit(2)
}
// Give late requests (fonts, images sharpening) a moment to finish, without
// hanging on a page that never goes quiet: a video, a map, a polling widget.
await site.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {
	console.warn('The page was still loading things after 8s; measuring it as it is.')
})
const siteItems = await site.evaluate(`(${collect})('.page-main')`)

if (screenshots) {
	await site.screenshot({ path: path.join(screenshots, 'site.png'), fullPage: true })
	await editor.screenshot({ path: path.join(screenshots, 'editor.png') })
}
await browser.close()

if (!siteItems || !editorItems) {
	console.error(
		!siteItems
			? 'No .page-main on the frontend page (the site PageBody must keep that class).'
			: 'Could not find the editor canvas. Did the login work?'
	)
	process.exit(2)
}

// Pair items by their text (or image), in order of appearance.
const queue = new Map()
for (const item of editorItems) {
	if (!queue.has(item.key)) queue.set(item.key, [])
	queue.get(item.key).push(item)
}
const pairs = []
const siteOnly = []
for (const item of siteItems) {
	const match = queue.get(item.key)?.shift()
	if (match) pairs.push({ key: item.key, site: item, editor: match })
	else siteOnly.push(item.key)
}
const editorOnly = [...queue.entries()].flatMap(([key, rest]) => rest.map(() => key))

const differs = (a, b) =>
	typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) > tolerance : a !== b

const checks = [
	['font size', 'fontSize', 'px'],
	['line height', 'lineHeight', 'px'],
	['font weight', 'fontWeight', ''],
	['font', 'fontFamily', ''],
	['colour', 'color', ''],
	['alignment', 'textAlign', ''],
	['width', 'width', 'px'],
	['height', 'height', 'px']
]

let problems = 0
const done = []
console.log(
	`\n${pagePath}  (post ${wp.id}; editor window ${width}px, canvas and site ${canvasWidth}px wide)\nThe site is the reference; "editor" is what to fix.\n`
)

for (const pair of pairs) {
	const lines = []
	for (const [label, field, unit] of checks) {
		if (differs(pair.site[field], pair.editor[field])) {
			lines.push(`${label}: site ${pair.site[field]}${unit}, editor ${pair.editor[field]}${unit}`)
		}
	}
	// Spacing: the gap to the nearest item above this one (not beside it), on each side.
	const above = done.findLast(
		(other) => other.site.bottom <= pair.site.top + 1 && other.editor.bottom <= pair.editor.top + 1
	)
	if (above) {
		const siteGap = Math.round((pair.site.top - above.site.bottom) * 10) / 10
		const editorGap = Math.round((pair.editor.top - above.editor.bottom) * 10) / 10
		if (differs(siteGap, editorGap)) {
			lines.push(`gap above (after ${above.key}): site ${siteGap}px, editor ${editorGap}px`)
		}
	}
	if (lines.length) {
		problems += lines.length
		console.log(`${pair.key}\n${lines.map((line) => `    ${line}`).join('\n')}`)
	}
	done.push(pair)
}

const list = (keys) => [...new Set(keys)].slice(0, 12).join(', ') + (keys.length > 12 ? ', …' : '')
if (siteOnly.length) console.log(`\nOnly on the site (${siteOnly.length}): ${list(siteOnly)}`)
if (editorOnly.length)
	console.log(`\nOnly in the editor (${editorOnly.length}): ${list(editorOnly)}`)

console.log(
	problems
		? `\n${problems} difference(s) across ${pairs.length} matched items.`
		: `\nNo differences across ${pairs.length} matched items.`
)
process.exit(problems ? 1 : 0)
