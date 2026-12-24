import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

function moduleUrl(file) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  return `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`
}

const docs = await import(moduleUrl('../src/component-docs.ts'))
const { registry } = await import(moduleUrl('../src/registry.ts'))
const { FRAMEWORK_IDS } = await import(moduleUrl('../src/framework-preference.ts'))

const manifests = Object.fromEntries(
  FRAMEWORK_IDS.map(id => [
    id,
    JSON.parse(readFileSync(new URL(`../../packages/${id}/package.json`, import.meta.url), 'utf8')),
  ]),
)

test('extractImportLines captures single-line, side-effect, and multi-line imports', () => {
  const snippet = `<script setup lang="ts">
import '@umstack/core/css'
import {
  Button,
  ButtonGroup,
} from '@umstack/vue'
const x = 1
</script>`

  assert.deepEqual(docs.extractImportLines(snippet), [
    "import '@umstack/core/css'",
    "import { Button, ButtonGroup, } from '@umstack/vue'",
  ])
})

test('parseComponentGuide extracts all 7 frameworks and adapter notes from generated docs', () => {
  const buttonDoc = readFileSync(new URL('../../docs/components/button/AGENTS.md', import.meta.url), 'utf8')
  const parsed = docs.parseComponentGuide(buttonDoc)

  for (const id of FRAMEWORK_IDS) {
    assert.ok(parsed[id], `missing ${id} example in button guide`)
    assert.ok(parsed[id].code.length > 0)
    assert.ok(parsed[id].imports.some(line => line.includes('@umstack/')))
  }

  assert.equal(parsed.web.language, 'html')
  assert.equal(parsed.remix.language, 'tsx')
  assert.equal(parsed.vue.language, 'vue')
  assert.equal(parsed.svelte.language, 'svelte')
  assert.equal(parsed.angular.language, 'ts')
  for (const id of FRAMEWORK_IDS) assert.equal(parsed[id].registerWeb, false, `${id} button must not need @umstack/web`)

  // Angular's popover example deliberately uses the Web Component.
  const popoverDoc = readFileSync(new URL('../../docs/components/popover/AGENTS.md', import.meta.url), 'utf8')
  const popover = docs.parseComponentGuide(popoverDoc)
  assert.equal(popover.angular.fallback, true)
  assert.equal(popover.react.fallback, false)
})

test('every registry entry resolves to valid multi-framework docs and verified package exports', () => {
  for (const entry of registry) {
    const docSlug = docs.resolveDocSlug(entry.slug)
    let parsed = null
    if (entry.slug === 'hooks') {
      parsed = docs.getHooksGuide()
    } else if (docSlug !== null) {
      const guidePath = new URL(`../../docs/components/${docSlug}/AGENTS.md`, import.meta.url)
      assert.ok(existsSync(guidePath), `Missing component guide for ${entry.slug} -> ${docSlug}`)
      parsed = docs.parseComponentGuide(readFileSync(guidePath, 'utf8'))
    }

    for (const id of FRAMEWORK_IDS) {
      const manifest = manifests[id]
      const exportKeys = Object.keys(manifest.exports ?? {})
      const frameworkGuide = parsed?.[id]
      if (parsed) {
        assert.ok(frameworkGuide?.code, `Missing ${id} code for ${entry.slug}`)
      }
      const importSnippet = docs.buildImportSnippet(
        entry.slug,
        id,
        manifest.name,
        exportKeys,
        frameworkGuide,
      )
      assert.ok(
        importSnippet.includes('@umstack/'),
        `Expected @umstack import for ${entry.slug} (${id}), got: ${importSnippet}`,
      )

      const verifiedSubpath = docs.getVerifiedSubpath(entry.slug, manifest.name, exportKeys)
      if (verifiedSubpath) {
        const relativeKey = `./${verifiedSubpath.slice(manifest.name.length + 1)}`
        assert.ok(
          exportKeys.includes(relativeKey),
          `Subpath ${verifiedSubpath} not found in ${manifest.name} exports`,
        )
      }
    }
  }
})
