import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderFrameworkExample, renderMarkup } from '../component-examples/render.mjs'

const angular = { exportName: 'UmSelect', tag: 'um-select' }
const web = { exportName: 'UmSelect', tag: 'um-select' }
const select = slug => slug === 'select' ? angular : undefined

test('guide templates preserve nested prop expressions and authored framework events', () => {
  const source = `<Select options={[{ value: 'a', label: 'A & B' }]} (valueChange)="save($event)" required></Select>`
  const { markup, used } = renderMarkup(source, 'angular', select)
  assert.equal(markup, `<um-select [options]="[{ value: 'a', label: 'A &amp; B' }]" (valueChange)="save($event)" [required]="true"></um-select>`)
  assert.deepEqual(used, [angular])

  const jsx = '<button onClick={() => { if (count > 0) reset() }}>Reset</button>'
  assert.equal(renderMarkup(jsx, 'react', select).markup, jsx)
})

test('Web rendering retains JSON attributes and converts component prop names', () => {
  const source = `<Select ariaDescribedby="help" options='[{"value":"a","label":"A"}]'></Select>`
  const { markup } = renderMarkup(source, 'web', () => web)
  assert.equal(markup, `<um-select aria-describedby="help" options='[{"value":"a","label":"A"}]'></um-select>`)
})

test('legacy Angular examples use Web registration with a custom-element schema', () => {
  const components = ['select']
  const markup = '<Select label="Campus"></Select>'
  const inventory = new Map([
    ['angular', new Map([['select', { ...angular, legacyAngular: true }]])],
    ['web', new Map([['select', web]])],
  ])
  const result = renderFrameworkExample({ components, markup }, 'angular', inventory)
  assert.equal(result.fallback, true)
  assert.match(result.code, /import '@umstack\/web'/)
  assert.match(result.code, /schemas: \[CUSTOM_ELEMENTS_SCHEMA\]/)
  assert.doesNotMatch(result.code, /from '@umstack\/angular'/)
})
