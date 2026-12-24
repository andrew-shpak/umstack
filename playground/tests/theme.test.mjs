import assert from 'node:assert/strict'
import { test } from 'node:test'

async function loadTheme({ saved = null, dark = false, blocked = false } = {}) {
  const classes = new Set()
  const root = { dataset: {}, style: {}, classList: {
    toggle(name, enabled) { enabled ? classes.add(name) : classes.delete(name) },
  } }
  const themeColorMeta = { content: '#f6f4f0' }
  const media = { matches: dark, addEventListener(_event, callback) { this.onChange = callback } }
  const storageListeners = []
  const writes = []
  globalThis.window = {
    matchMedia: () => media,
    addEventListener(event, callback) {
      if (event === 'storage') storageListeners.push(callback)
    },
  }
  globalThis.document = {
    documentElement: root,
    querySelector(selector) {
      return selector === 'meta[name="theme-color"]' ? themeColorMeta : null
    },
  }
  globalThis.localStorage = {
    getItem() { if (blocked) throw new Error('Storage blocked'); return saved },
    setItem(key, value) { if (blocked) throw new Error('Storage blocked'); writes.push([key, value]) },
  }
  const theme = await import(`../src/theme.ts?test=${crypto.randomUUID()}`)
  return { theme, root, themeColorMeta, media, classes, writes, storageListeners }
}

test('system preference follows OS changes and keeps component classes and theme-color in sync', async () => {
  const { theme, root, themeColorMeta, media, classes } = await loadTheme({ dark: true })
  let notifications = 0
  const unsubscribe = theme.subscribeTheme(() => { notifications++ })
  assert.equal(theme.getTheme(), 'system')
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(root.style.colorScheme, 'dark')
  assert.equal(themeColorMeta.content, '#11100f')
  assert.deepEqual([...classes], ['dark'])
  media.matches = false
  media.onChange()
  assert.equal(root.dataset.theme, 'light')
  assert.equal(themeColorMeta.content, '#f6f4f0')
  assert.deepEqual([...classes], ['light'])
  assert.equal(notifications, 1)
  unsubscribe()
})

test('storage events from another tab update the active preference and notify subscribers', async () => {
  const { theme, root, themeColorMeta, storageListeners } = await loadTheme({ saved: 'light', dark: false })
  let notifications = 0
  theme.subscribeTheme(() => { notifications++ })
  assert.equal(root.dataset.theme, 'light')
  for (const listener of storageListeners) {
    listener({ key: 'umstack.playground.theme', newValue: 'dark' })
  }
  assert.equal(theme.getTheme(), 'dark')
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(themeColorMeta.content, '#11100f')
  assert.equal(notifications, 1)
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
