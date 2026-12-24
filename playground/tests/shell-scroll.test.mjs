import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

function moduleUrl(file) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  return `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`
}

const { ScrollMemory } = await import(moduleUrl('../src/shell-scroll.ts'))

function createMemoryStorage() {
  const data = new Map()
  return {
    getItem(key) { return data.get(key) ?? null },
    setItem(key, value) { data.set(key, value) },
  }
}

test('resets scroll on forward navigation and restores saved position on back/forward history entries', () => {
  let id = 0
  const memory = new ScrollMemory({ createKey: () => `k${++id}` })

  const first = memory.enter(null)
  assert.deepEqual(first, { key: 'k1', restoredTop: 0, isRestored: false })
  memory.record(first.key, 540.6)

  const second = memory.enter(null)
  assert.deepEqual(second, { key: 'k2', restoredTop: 0, isRestored: false })
  memory.record(second.key, 120)

  // Browser Back returns to first entry's history key.
  const backToFirst = memory.enter(first.key)
  assert.deepEqual(backToFirst, { key: 'k1', restoredTop: 541, isRestored: true })

  // Browser Forward returns to second entry's history key.
  const forwardToSecond = memory.enter(second.key)
  assert.deepEqual(forwardToSecond, { key: 'k2', restoredTop: 120, isRestored: true })

  // A new forward link click has no history key and resets to top.
  const third = memory.enter(null)
  assert.deepEqual(third, { key: 'k3', restoredTop: 0, isRestored: false })
})

test('hydrates from storage, enforces capacity, and ignores storage failures', () => {
  const storage = createMemoryStorage()
  let id = 0
  const firstSession = new ScrollMemory({ storage, maxEntries: 2, createKey: () => `s${++id}` })
  const a = firstSession.enter(null)
  firstSession.record(a.key, 300)
  const b = firstSession.enter(null)
  firstSession.record(b.key, -50)
  const c = firstSession.enter(null)
  firstSession.record(c.key, 900)

  // Oldest entry (s1) evicted when capacity is 2.
  assert.equal(firstSession.get(a.key), undefined)
  assert.equal(firstSession.get(b.key), 0)
  assert.equal(firstSession.get(c.key), 900)

  firstSession.persist()
  const reloaded = new ScrollMemory({ storage, maxEntries: 2 })
  assert.deepEqual(reloaded.enter(c.key), { key: c.key, restoredTop: 900, isRestored: true })

  const brokenStorage = {
    getItem() { throw new Error('blocked') },
    setItem() { throw new Error('blocked') },
  }
  const resilient = new ScrollMemory({ storage: brokenStorage, createKey: () => 'only' })
  const entry = resilient.enter(null)
  resilient.record(entry.key, 250)
  assert.doesNotThrow(() => resilient.persist())
  assert.deepEqual(resilient.enter(entry.key), { key: 'only', restoredTop: 250, isRestored: true })
})

test('recording scroll positions never writes storage until they are persisted', () => {
  let writes = 0
  const storage = { getItem: () => null, setItem() { writes++ } }
  const memory = new ScrollMemory({ storage, createKey: () => 'k' })
  const { key } = memory.enter(null)
  writes = 0

  for (let top = 0; top < 200; top++) memory.record(key, top)
  assert.equal(writes, 0)

  memory.persist()
  assert.equal(writes, 1)
})
