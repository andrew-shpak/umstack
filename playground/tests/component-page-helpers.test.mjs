import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

function moduleUrl(file) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  return `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`
}

const anchors = await import(moduleUrl('../src/section-anchors.ts'))
const routing = await import(moduleUrl('../src/shell-routing.ts'))
const nav = await import(moduleUrl('../src/component-navigation.ts'))
const propsModel = await import(moduleUrl('../src/props-model.ts'))
const clipboard = await import(moduleUrl('../src/clipboard.ts'))
const { categories, registry } = await import(moduleUrl('../src/registry.ts'))

test('section anchor slugger normalizes text and deduplicates repeated headings', () => {
  const next = anchors.createSectionSlugger()
  assert.equal(next('Colors - solid', 'demo'), 'demo-colors-solid')
  assert.equal(next('Colors - solid', 'demo'), 'demo-colors-solid-2')
  assert.equal(next('Адаптер фреймворку', 'demo'), 'demo-адаптер-фреймворку')
  assert.equal(next('!!!'), 'section')
})

test('section links round-trip through the shell router', () => {
  const href = anchors.buildSectionHref('button', 'demo-адаптер')
  assert.deepEqual(routing.parseRoute(href, slug => slug === 'button'), {
    kind: 'component', slug: 'button', section: 'demo-адаптер',
  })
})

test('component navigation follows sidebar category order and respects endpoints', () => {
  const ordered = nav.orderComponents(registry, categories)
  assert.equal(ordered.length, registry.length)

  const first = ordered[0]
  const last = ordered.at(-1)
  assert.ok(first && last)

  assert.deepEqual(nav.getAdjacentComponents(registry, categories, first.slug), {
    previous: null,
    next: ordered[1],
  })
  assert.deepEqual(nav.getAdjacentComponents(registry, categories, last.slug), {
    previous: ordered.at(-2),
    next: null,
  })
  assert.deepEqual(nav.getAdjacentComponents(registry, categories, 'nonexistent'), {
    previous: null,
    next: null,
  })
})

test('props model filters long tables, marks explicit required props, and wraps long unions', () => {
  assert.equal(propsModel.shouldShowPropsFilter(new Array(9).fill({})), false)
  assert.equal(propsModel.shouldShowPropsFilter(new Array(10).fill({})), true)

  assert.equal(
    propsModel.isPropRequired({
      name: 'label',
      type: 'string',
      description: 'Required accessible name, also displayed as visible text.',
    }),
    true,
  )
  assert.equal(
    propsModel.isPropRequired({
      name: 'aria-label',
      type: 'string',
      description: 'Name the control; required for icon-only actions.',
    }),
    false,
  )

  assert.deepEqual(
    propsModel.splitWrappableType("'solid' | 'bordered' | 'ghost'"),
    ["'solid' | ", "'bordered' | ", "'ghost'"],
  )

  const sample = [
    { name: 'variant', type: "'solid' | 'ghost'", default: "'solid'", description: 'Visual style variant.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction.' },
  ]
  assert.equal(propsModel.filterProps(sample, 'ghost').length, 1)
  assert.equal(propsModel.filterProps(sample, 'вимкнути', text => (text.includes('Disables') ? 'Вимкнути дію' : text)).length, 1)
  assert.equal(propsModel.filterProps(sample, 'missing').length, 0)
})

test('copyTextToClipboard reports success, permission rejection, and fallback outcomes accurately', async () => {
  let written = ''
  const ok = await clipboard.copyTextToClipboard('pnpm add @umstack/web', {
    clipboard: {
      async writeText(value) {
        written = value
      },
    },
  })
  assert.equal(ok, true)
  assert.equal(written, 'pnpm add @umstack/web')

  const denied = await clipboard.copyTextToClipboard('secret', {
    clipboard: {
      async writeText() {
        throw new Error('NotAllowedError')
      },
    },
  })
  assert.equal(denied, false)

  const fallbackOk = await clipboard.copyTextToClipboard('hello', {
    clipboard: undefined,
    execCopy: value => value === 'hello',
  })
  assert.equal(fallbackOk, true)

  const fallbackFail = await clipboard.copyTextToClipboard('hello', {
    clipboard: undefined,
    execCopy: () => false,
  })
  assert.equal(fallbackFail, false)
})
