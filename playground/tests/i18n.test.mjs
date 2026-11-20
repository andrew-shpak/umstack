import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

// Use Node's TypeScript support to test these browser-independent modules without
// introducing a second bundler or a DOM runtime just for preference tests.
function moduleUrl(file) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  return `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}`
}

const catalogUrl = moduleUrl('../src/catalog-uk.ts')
const { catalogUk } = await import(catalogUrl)

async function loadLocale({ saved = null, language = 'en-US', blocked = false } = {}) {
  const writes = []
  globalThis.document = { documentElement: { lang: 'en' } }
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { languages: [language] } })
  globalThis.localStorage = {
    getItem() { if (blocked) throw new Error('Storage blocked'); return saved },
    setItem(key, value) { if (blocked) throw new Error('Storage blocked'); writes.push([key, value]) },
  }
  const source = readFileSync(new URL('../src/i18n.ts', import.meta.url), 'utf8').replace('./catalog-uk', catalogUrl)
  const locale = await import(`data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(source))}#${crypto.randomUUID()}`)
  return { locale, writes }
}

test('saved language wins over browser language and updates page metadata', async () => {
  const { locale } = await loadLocale({ saved: 'uk', language: 'en-US' })
  assert.equal(locale.getLocale(), 'uk')
  locale.setLocale(locale.getLocale())
  assert.equal(document.documentElement.lang, 'uk')
  assert.equal(locale.t('settings.language'), 'Мова')
})

test('an invalid stored locale falls back to the browser language', async () => {
  const { locale, writes } = await loadLocale({ saved: 'de', language: 'UK-UA' })
  const updates = []
  locale.subscribeLocale(() => updates.push(locale.getLocale()))

  locale.setLocale(locale.getLocale())

  assert.equal(locale.getLocale(), 'uk')
  assert.equal(document.documentElement.lang, 'uk')
  assert.deepEqual(writes, [])
  assert.deepEqual(updates, [])
})

test('language changes persist, notify subscribers, and release subscriptions', async () => {
  const { locale, writes } = await loadLocale()
  let updates = 0
  const unsubscribe = locale.subscribeLocale(() => updates++)
  locale.setLocale('uk')
  assert.equal(updates, 1)
  assert.deepEqual(writes, [['umstack-playground-locale', 'uk']])
  assert.equal(locale.t('page.codeExample', { name: 'Input' }), 'Приклад коду Input')
  assert.equal(locale.componentCount(1), '1 компонент')
  assert.equal(locale.componentCount(2), '2 компоненти')
  assert.equal(locale.componentCount(5), '5 компонентів')
  assert.equal(locale.componentCount(21), '21 компонент')
  unsubscribe()
  locale.setLocale('en')
  assert.equal(updates, 1)
})

test('blocked storage falls back to browser language and permits in-memory changes', async () => {
  const { locale } = await loadLocale({ blocked: true, language: 'uk-UA' })
  assert.equal(locale.getLocale(), 'uk')
  assert.doesNotThrow(() => locale.setLocale('en'))
  assert.equal(locale.getLocale(), 'en')
})

test('catalog prose changes with the language and preserves untranslated source text', async () => {
  const { locale } = await loadLocale({ saved: 'uk' })
  const { registry } = await import(moduleUrl('../src/registry.ts'))
  const searchInput = registry.find(entry => entry.slug === 'search-input')
  assert.ok(searchInput)
  const untranslated = 'A newly added description with no catalog translation.'

  assert.equal(locale.categoryLabel(searchInput.category), 'Форми')
  assert.equal(locale.translateDescription(searchInput.description), catalogUk[searchInput.description])
  assert.equal(locale.categoryLabel('Custom category'), 'Custom category')
  assert.equal(locale.translateDescription(untranslated), untranslated)

  locale.setLocale('en')
  assert.equal(locale.categoryLabel(searchInput.category), 'Forms')
  assert.equal(locale.translateDescription(searchInput.description), searchInput.description)
})

test('every current catalog and prop description has a Ukrainian translation', async () => {
  const { registry } = await import(moduleUrl('../src/registry.ts'))
  const descriptions = new Set(registry.flatMap(entry => [entry.description, ...(entry.props ?? []).map(prop => prop.description)]))
  for (const description of descriptions) {
    assert.ok(catalogUk[description]?.trim(), `Missing translation: ${description}`)
    assert.notEqual(catalogUk[description], description)
  }
})
