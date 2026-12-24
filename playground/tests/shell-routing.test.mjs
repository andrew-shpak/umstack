import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

function moduleUrl(file) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  return `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`
}

const routing = await import(moduleUrl('../src/shell-routing.ts'))
const known = new Set(['button', 'input-otp', 'date-picker'])
const hasComponent = (slug) => known.has(slug)

test('parses home, getting-started, component, and unknown hashes safely', () => {
  assert.deepEqual(routing.parseRoute('', hasComponent), { kind: 'home' })
  assert.deepEqual(routing.parseRoute('#', hasComponent), { kind: 'home' })
  assert.deepEqual(routing.parseRoute('#/', hasComponent), { kind: 'home' })
  assert.deepEqual(routing.parseRoute('#getting-started', hasComponent), { kind: 'getting-started' })
  assert.deepEqual(routing.parseRoute('#Getting-Started', hasComponent), { kind: 'getting-started' })
  assert.deepEqual(routing.parseRoute('#button', hasComponent), { kind: 'component', slug: 'button' })
  assert.deepEqual(routing.parseRoute('#/Button/', hasComponent), { kind: 'component', slug: 'button' })
  assert.deepEqual(routing.parseRoute('#input%2Dotp', hasComponent), { kind: 'component', slug: 'input-otp' })
  assert.deepEqual(routing.parseRoute('#missing-widget', hasComponent), { kind: 'not-found', slug: 'missing-widget' })
  assert.deepEqual(routing.parseRoute('#%E0%A4%A', hasComponent), { kind: 'not-found', slug: '%E0%A4%A' })
})

test('parses a section link inside a component page', () => {
  assert.deepEqual(routing.parseRoute('#button/section-props', hasComponent), {
    kind: 'component', slug: 'button', section: 'section-props',
  })
  assert.deepEqual(routing.parseRoute(`#button/${encodeURIComponent('demo-адаптер')}`, hasComponent), {
    kind: 'component', slug: 'button', section: 'demo-адаптер',
  })
  assert.deepEqual(routing.parseRoute('#missing/section-props', hasComponent), {
    kind: 'not-found', slug: 'missing/section-props',
  })
})

test('formats consistent document titles for every route kind', () => {
  const labels = {
    appTitle: 'umstack — Component playground',
    gettingStarted: 'Getting started',
    notFound: 'Component not found',
    componentName: 'Button',
  }

  assert.equal(routing.formatDocumentTitle({ kind: 'home' }, labels), 'umstack — Component playground')
  assert.equal(
    routing.formatDocumentTitle({ kind: 'getting-started' }, labels),
    'Getting started — umstack — Component playground',
  )
  assert.equal(
    routing.formatDocumentTitle({ kind: 'component', slug: 'button' }, labels),
    'Button — umstack — Component playground',
  )
  assert.equal(
    routing.formatDocumentTitle({ kind: 'not-found', slug: 'unknown' }, labels),
    'Component not found — umstack — Component playground',
  )
})
