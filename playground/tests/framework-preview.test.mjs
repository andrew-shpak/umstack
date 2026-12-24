import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { test } from 'node:test'

function createFakeDom() {
  class FakeElement {
    constructor(tagName) {
      this.tagName = tagName.toUpperCase()
      this.className = ''
      this.attributes = new Map()
      this.children = []
      this.parentNode = null
      this.hidden = false
      this.value = ''
      this.options = []
      this.listeners = new Map()
      this._textContent = ''
    }

    get textContent() {
      if (this.children.length === 0) return this._textContent
      return this.children.map(child => child.textContent).join('')
    }

    set textContent(value) {
      this.children = []
      this._textContent = String(value)
    }

    setAttribute(name, value) {
      this.attributes.set(name, String(value))
    }

    getAttribute(name) {
      return this.attributes.get(name) ?? null
    }

    removeAttribute(name) {
      this.attributes.delete(name)
    }

    append(...nodes) {
      for (const node of nodes) {
        node.parentNode = this
        this.children.push(node)
      }
    }

    replaceChildren(...nodes) {
      for (const child of this.children) child.parentNode = null
      this.children = []
      this._textContent = ''
      this.append(...nodes)
    }

    remove() {
      if (!this.parentNode) return
      const index = this.parentNode.children.indexOf(this)
      if (index !== -1) this.parentNode.children.splice(index, 1)
      this.parentNode = null
    }

    add(option) {
      this.options.push(option)
      if (this.options.length === 1) this.value = option.value
    }

    addEventListener(type, listener, options) {
      if (options?.signal?.aborted) return
      const list = this.listeners.get(type) ?? []
      list.push(listener)
      this.listeners.set(type, list)
      options?.signal?.addEventListener('abort', () => {
        const current = this.listeners.get(type)
        if (!current) return
        const idx = current.indexOf(listener)
        if (idx !== -1) current.splice(idx, 1)
      })
    }

    dispatch(type) {
      for (const listener of [...(this.listeners.get(type) ?? [])]) listener({ target: this, currentTarget: this })
    }

    find(predicate) {
      if (predicate(this)) return this
      for (const child of this.children) {
        const match = child.find(predicate)
        if (match) return match
      }
      return null
    }
  }

  class FakeOption {
    constructor(text, value) {
      this.text = text
      this.value = value
    }
  }

  globalThis.document = {
    createElement: tag => new FakeElement(tag),
  }
  globalThis.Option = FakeOption
  return { FakeElement }
}

function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

async function flushMicrotasks() {
  for (let i = 0; i < 6; i++) await Promise.resolve()
}

const i18nStubUrl = `data:text/javascript,${encodeURIComponent(
  `export function t(key, params = {}) { return key + ':' + JSON.stringify(params) }`,
)}`
const rawSource = readFileSync(new URL('../src/framework-preview.ts', import.meta.url), 'utf8').replace(
  "'./i18n'",
  JSON.stringify(i18nStubUrl),
)
const { withFrameworkSelector } = await import(
  `data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(rawSource))}`
)

const testMessages = () => ({
  loading: fw => `Loading ${fw} demo…`,
  error: fw => `Could not load ${fw} demo.`,
  retry: 'Retry',
})

test('shows loading status while importing and mounts into a connected host on success', async () => {
  const { FakeElement } = createFakeDom()
  const container = new FakeElement('div')
  const pending = deferred()
  let hostWasConnected = false
  let disposed = 0

  const loaders = {
    React: () => pending.promise,
    Vue: async () => () => {},
    Svelte: async () => () => {},
    Solid: async () => () => {},
    Angular: async () => () => {},
  }

  const render = withFrameworkSelector(
    () => () => { disposed++ },
    'demo-kind',
    loaders,
    () => ({ heading: 'Framework adapter' }),
    '',
    testMessages,
  )
  const stop = render(container)

  const stage = container.find(node => node.className.includes('framework-selector__stage'))
  assert.ok(stage)
  assert.equal(stage.getAttribute('aria-busy'), 'true')
  const loading = stage.find(node => node.getAttribute('role') === 'status')
  assert.equal(loading?.textContent, 'Loading React demo…')

  pending.resolve((host, kind) => {
    hostWasConnected = host.parentNode === stage && host.hidden === false
    host.textContent = `Mounted ${kind}`
    return () => { disposed++ }
  })
  await flushMicrotasks()

  assert.equal(hostWasConnected, true)
  assert.equal(stage.getAttribute('aria-busy'), null)
  assert.equal(stage.find(node => node.getAttribute('role') === 'status'), null)
  assert.equal(stage.textContent, 'Mounted demo-kind')

  stop()
  assert.equal(disposed, 2)
})

test('shows an alert with Retry on failure and recovers when retried', async () => {
  const { FakeElement } = createFakeDom()
  const container = new FakeElement('div')
  let attempts = 0

  const loaders = {
    React: async () => {
      attempts++
      if (attempts === 1) throw new Error('Chunk failed to load')
      return (host, kind) => {
        host.textContent = `Recovered ${kind}`
        return () => {}
      }
    },
    Vue: async () => () => {},
    Svelte: async () => () => {},
    Solid: async () => () => {},
    Angular: async () => () => {},
  }

  const stop = withFrameworkSelector(
    () => {},
    'button',
    loaders,
    () => ({ heading: 'Framework adapter' }),
    '',
    testMessages,
  )(container)

  await flushMicrotasks()

  const alert = container.find(node => node.getAttribute('role') === 'alert')
  assert.ok(alert)
  assert.ok(alert.textContent.includes('Could not load React demo.'))
  assert.ok(alert.textContent.includes('Chunk failed to load'))

  const retryButton = alert.find(node => node.tagName === 'BUTTON')
  assert.equal(retryButton?.textContent, 'Retry')

  retryButton.dispatch('click')
  await flushMicrotasks()

  assert.equal(attempts, 2)
  assert.equal(container.find(node => node.getAttribute('role') === 'alert'), null)
  const stage = container.find(node => node.className.includes('framework-selector__stage'))
  assert.equal(stage?.textContent, 'Recovered button')
  stop()
})

test('discards stale loads when the user switches frameworks before resolution', async () => {
  const { FakeElement } = createFakeDom()
  const container = new FakeElement('div')
  const reactPending = deferred()
  let staleDisposed = 0

  const loaders = {
    React: () => reactPending.promise,
    Vue: async () => host => {
      host.textContent = 'Vue mounted'
      return () => {}
    },
    Svelte: async () => () => {},
    Solid: async () => () => {},
    Angular: async () => () => {},
  }

  const stop = withFrameworkSelector(
    () => {},
    'modal',
    loaders,
    () => ({ heading: 'Dialog framework', choice: 'Choose a framework' }),
    'dialog-framework-preview',
    testMessages,
  )(container)

  const select = container.find(node => node.tagName === 'SELECT')
  assert.equal(select?.value, '')

  // Start loading React, then switch to Vue before React settles.
  select.value = 'React'
  select.dispatch('change')
  select.value = 'Vue'
  select.dispatch('change')
  await flushMicrotasks()

  // Resolve the superseded React loader; it must not overwrite Vue.
  reactPending.resolve(() => () => { staleDisposed++ })
  await flushMicrotasks()

  const stage = container.find(node => node.className.includes('framework-selector__stage'))
  assert.equal(stage?.textContent, 'Vue mounted')
  assert.equal(staleDisposed, 0)
  stop()
})
