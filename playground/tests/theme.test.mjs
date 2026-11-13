import assert from 'node:assert/strict'
import { test } from 'node:test'

async function loadTheme({ saved = null, dark = false, blocked = false } = {}) {
  const classes = new Set()
  const root = { dataset: {}, style: {}, classList: {
    toggle(name, enabled) { enabled ? classes.add(name) : classes.delete(name) },
  } }
  const media = { matches: dark, addEventListener(_event, callback) { this.onChange = callback } }
  const writes = []
  globalThis.window = { matchMedia: () => media }
  globalThis.document = { documentElement: root }
  globalThis.localStorage = {
    getItem() { if (blocked) throw new Error('Storage blocked'); return saved },
    setItem(key, value) { if (blocked) throw new Error('Storage blocked'); writes.push([key, value]) },
  }
  const theme = await import(`../src/theme.ts?test=${crypto.randomUUID()}`)
  return { theme, root, media, classes, writes }
}

test('system preference follows OS changes and keeps component classes in sync', async () => {
  const { theme, root, media, classes } = await loadTheme({ dark: true })
  assert.equal(theme.getTheme(), 'system')
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(root.style.colorScheme, 'dark')
  assert.deepEqual([...classes], ['dark'])
  media.matches = false
  media.onChange()
  assert.equal(root.dataset.theme, 'light')
  assert.deepEqual([...classes], ['light'])
})

test('explicit choice persists and is independent of OS changes until system is selected', async () => {
  const { theme, root, media, writes } = await loadTheme({ saved: 'light', dark: true })
  assert.equal(root.dataset.theme, 'light')
  theme.setTheme('dark')
  assert.deepEqual(writes, [['umstack.playground.theme', 'dark']])
  media.matches = false
  media.onChange()
  assert.equal(root.dataset.theme, 'dark')
  theme.setTheme('system')
  assert.equal(root.dataset.theme, 'light')
})

test('blocked storage still allows changes for the current page', async () => {
  const { theme, root } = await loadTheme({ blocked: true })
  assert.equal(theme.getTheme(), 'system')
  assert.doesNotThrow(() => theme.setTheme('dark'))
  assert.equal(root.dataset.theme, 'dark')
})

test('unknown persisted values fall back to the OS preference', async () => {
  const { theme, root } = await loadTheme({ saved: 'invalid', dark: true })
  assert.equal(theme.getTheme(), 'system')
  assert.equal(root.dataset.theme, 'dark')
})
