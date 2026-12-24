import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

async function loadPreference({ saved = null, blocked = false } = {}) {
  const writes = []
  globalThis.localStorage = {
    getItem() {
      if (blocked) throw new Error('Storage blocked')
      return saved
    },
    setItem(key, value) {
      if (blocked) throw new Error('Storage blocked')
      writes.push([key, value])
    },
  }
  const source = readFileSync(new URL('../src/framework-preference.ts', import.meta.url), 'utf8')
  const mod = await import(
    `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}#${crypto.randomUUID()}`
  )
  return { mod, writes }
}

test('defaults to web when storage is empty or contains an unknown value', async () => {
  const empty = await loadPreference()
  assert.equal(empty.mod.getPreferredFramework(), 'web')

  const invalid = await loadPreference({ saved: 'elm' })
  assert.equal(invalid.mod.getPreferredFramework(), 'web')
})

test('restores saved framework, persists updates, and manages subscribers', async () => {
  const { mod, writes } = await loadPreference({ saved: 'react' })
  assert.equal(mod.getPreferredFramework(), 'react')

  const seen = []
  const unsubscribe = mod.subscribeFramework(fw => seen.push(fw))

  mod.setPreferredFramework('react')
  assert.deepEqual(writes, [])
  assert.deepEqual(seen, [])

  mod.setPreferredFramework('vue')
  assert.equal(mod.getPreferredFramework(), 'vue')
  assert.deepEqual(writes, [['umstack.playground.framework', 'vue']])
  assert.deepEqual(seen, ['vue'])

  unsubscribe()
  mod.setPreferredFramework('angular')
  assert.equal(mod.getPreferredFramework(), 'angular')
  assert.deepEqual(seen, ['vue'])
})

test('tolerates blocked localStorage while keeping in-memory selection working', async () => {
  const { mod } = await loadPreference({ blocked: true })
  assert.equal(mod.getPreferredFramework(), 'web')
  assert.doesNotThrow(() => mod.setPreferredFramework('svelte'))
  assert.equal(mod.getPreferredFramework(), 'svelte')
})

test('nextTabIndex wraps horizontally, supports Home/End, and reverses arrows in RTL', async () => {
  const { mod } = await loadPreference()
  assert.equal(mod.nextTabIndex(0, 7, 'ArrowRight', false), 1)
  assert.equal(mod.nextTabIndex(6, 7, 'ArrowRight', false), 0)
  assert.equal(mod.nextTabIndex(0, 7, 'ArrowLeft', false), 6)
  assert.equal(mod.nextTabIndex(3, 7, 'Home', false), 0)
  assert.equal(mod.nextTabIndex(3, 7, 'End', false), 6)
  assert.equal(mod.nextTabIndex(3, 7, 'Enter', false), null)

  // RTL reverses horizontal arrow direction.
  assert.equal(mod.nextTabIndex(0, 7, 'ArrowLeft', true), 1)
  assert.equal(mod.nextTabIndex(0, 7, 'ArrowRight', true), 6)
})
