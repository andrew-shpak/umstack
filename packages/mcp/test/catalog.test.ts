import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import type { Catalog } from '../src/catalog-types.ts'

const root = new URL('../../../', import.meta.url)
const catalog: Catalog = JSON.parse(await readFile(new URL('../dist/catalog.json', import.meta.url), 'utf8'))

test('catalog exposes real adapter coverage rather than the legacy CLI or planned entries', () => {
  const pagination = catalog.components.find(component => component.slug === 'pagination')!
  assert.deepEqual(Object.keys(pagination.implementations).sort(), ['remix', 'solid', 'svelte', 'vue', 'web'])
  assert.equal(catalog.components.some(component => component.slug === 'counter'), false)
  assert.equal(catalog.components.some(component => component.slug === 'floating-action'), false)
  assert.equal(new Set(catalog.components.map(component => component.slug)).size, catalog.components.length)
  const buttons = catalog.components.find(component => component.slug === 'button-group')!
  assert.equal(Object.keys(buttons.implementations).length, 7)
})

test('all generated public imports exist and source payloads are exact repository text', async () => {
  for (const framework of catalog.frameworks) {
    const manifest = JSON.parse(await readFile(new URL(`packages/${framework.id}/package.json`, root), 'utf8'))
    for (const component of catalog.components) {
      const implementation = component.implementations[framework.id]
      if (!implementation) continue
      const subpath = implementation.importPath === manifest.name
        ? '.' : `.${implementation.importPath.slice(manifest.name.length)}`
      assert.ok(subpath in manifest.exports, `${implementation.importPath} must be a public export`)
      assert.ok(implementation.files.length > 0)
      for (const file of implementation.files) {
        assert.ok(file.path.startsWith(`packages/${framework.id}/src/`), file.path)
        assert.equal(file.content, await readFile(new URL(file.path, root), 'utf8'), file.path)
      }
    }
  }
})

test('setup instructions use published adapter, core, and peer versions', async () => {
  const core = JSON.parse(await readFile(new URL('packages/core/package.json', root), 'utf8'))
  for (const framework of catalog.frameworks) {
    const manifest = JSON.parse(await readFile(new URL(`packages/${framework.id}/package.json`, root), 'utf8'))
    assert.equal(framework.packageName, manifest.name)
    assert.equal(framework.version, manifest.version)
    assert.deepEqual(framework.peerDependencies, manifest.peerDependencies ?? {})

    const install = framework.setup.split('\n').find(line => line.includes('pnpm add '))
    assert.ok(install, `${framework.id} needs a copyable install command`)
    assert.ok(install.includes(`'${manifest.name}@${manifest.version}'`), install)
    assert.ok(install.includes(`'${core.name}@${core.version}'`), install)
    for (const [peer, range] of Object.entries(framework.peerDependencies)) {
      assert.ok(install.includes(`'${peer}@${range}'`), install)
    }
  }
})

test('Vue and Svelte re-export files include their real component implementation', () => {
  const button = catalog.components.find(component => component.slug === 'button')!
  for (const framework of ['vue', 'svelte'] as const) {
    assert.ok(button.implementations[framework]!.files.some(file => file.path.endsWith(`Button.${framework}`)))
  }
})

test('wildcard barrels expose shared application components across all seven adapters', () => {
  for (const slug of ['copy-button', 'empty-state', 'nav-link', 'search-input', 'stat', 'stepper', 'stepper-item']) {
    const component = catalog.components.find(entry => entry.slug === slug)
    assert.ok(component, slug)
    assert.deepEqual(Object.keys(component.implementations).sort(), catalog.frameworks.map(framework => framework.id).sort(), slug)
  }
})

test('distribution includes complete consumer skills and their referenced examples', async () => {
  for (const name of ['umstack-components', 'umstack-remix']) {
    const skill = new URL(`../dist/skills/${name}/SKILL.md`, import.meta.url)
    const content = await readFile(skill, 'utf8')
    assert.ok(content.startsWith(`---\nname: ${name}\ndescription:`))
    assert.equal(content, await readFile(new URL(`skills/${name}/SKILL.md`, root), 'utf8'))
    const references = [...content.matchAll(/\]\((references\/[^)]+)\)/g)]
    assert.ok(references.length > 0)
    for (const match of references) assert.ok((await readFile(new URL(match[1], skill), 'utf8')).length > 0)
  }
})
