import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const adapters = ['web', 'remix', 'react', 'vue', 'svelte', 'solid', 'angular']

test('every adapter publishes the autocomplete and date-picker subpaths', async () => {
  const missing = []
  for (const adapter of adapters) {
    const manifest = JSON.parse(await readFile(new URL(`../../packages/${adapter}/package.json`, import.meta.url), 'utf8'))
    for (const subpath of ['./autocomplete', './date-picker']) {
      if (!manifest.exports[subpath]) missing.push(`${manifest.name}${subpath.slice(1)}`)
    }
  }
  assert.deepEqual(missing, [])
})
