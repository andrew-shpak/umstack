import { flushSync, mount, tick, unmount } from 'svelte'
import { compileModule } from 'svelte/compiler'
import * as svelteStore from 'svelte/store'
import ts from 'typescript'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as core from '@umstack/core'
import { hooksContract } from '../../core/test-support/hooks-contract.js'
import hooksSource from '../src/hooks.svelte.ts?raw'
import Harness from './HooksHarness.svelte'
import ExtraHarness from './HooksExtraHarness.svelte'

hooksContract('Svelte', (host) => {
  const app = mount(Harness, { target: host })
  const flush = async () => {
    flushSync()
    await tick()
  }
  return {
    flush,
    destroy: () => unmount(app),
  }
})

describe('Svelte hooks specifics', () => {
  let host: HTMLElement | undefined
  let app: ReturnType<typeof mount> | undefined

  afterEach(async () => {
    if (app) await unmount(app)
    app = undefined
    host?.remove()
    host = undefined
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('invokes the latest hotkey callback without resubscribing and supports getter targets for useElementSize', async () => {
    const addListener = vi.spyOn(document, 'addEventListener')
    const resize: { callback: ResizeObserverCallback; elements: Set<Element> }[] = []
    vi.stubGlobal('ResizeObserver', class {
      private record
      constructor(callback: ResizeObserverCallback) {
        this.record = { callback, elements: new Set<Element>() }
        resize.push(this.record)
      }
      observe(element: Element) { this.record.elements.add(element) }
      unobserve(element: Element) { this.record.elements.delete(element) }
      disconnect() { this.record.elements.clear() }
    })

    const onShortcut = vi.fn()
    const onOpenChange = vi.fn()
    host = document.createElement('div')
    document.body.append(host)
    const mounted = mount(ExtraHarness, { target: host, props: { onShortcut, onOpenChange } })
    app = mounted
    flushSync()
    await tick()

    const keydownSubscribes = () => addListener.mock.calls.filter(([type]) => type === 'keydown').length
    const before = keydownSubscribes()
    expect(host.querySelector('[data-extra="open"]')?.textContent).toBe('true')

    mounted.setTag('updated')
    flushSync()
    await tick()
    expect(keydownSubscribes()).toBe(before)

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true }))
    expect(onShortcut).toHaveBeenCalledExactlyOnceWith('updated')

    const box = host.querySelector('[data-extra="box"]')!
    const entry = resize.find((record) => record.elements.has(box))!
    entry.callback([{ target: box, borderBoxSize: [{ inlineSize: 180, blockSize: 64 }] } as unknown as ResizeObserverEntry], {} as ResizeObserver)
    flushSync()
    await tick()
    expect(host.querySelector('[data-extra="size"]')?.textContent).toBe('180x64')

    host.querySelector<HTMLButtonElement>('[data-extra="toggle"]')!.click()
    flushSync()
    await tick()
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('compiles and runs safely during server-side rendering without browser globals', () => {
    const jsSource = ts.transpileModule(hooksSource, {
      compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
    }).outputText
    const compiled = compileModule(jsSource, {
      generate: 'server',
      filename: 'hooks.svelte.js',
    })
    expect(compiled.warnings).toEqual([])
    const body = compiled.js.code
      .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?$/gm, '')
      .replace(/\bexport\s+function\s+/g, 'function ')
    const factory = new Function(
      'onMount',
      'untrack',
      'readonly',
      'writable',
      'Announcer',
      'bindHotkey',
      'CopyController',
      'Debouncer',
      'observeElementSize',
      'observeInteractOutside',
      `${body}\nreturn { useDisclosure, useCopy, useDebouncedValue, useHotkey, useInteractOutside, useElementSize, useAnnouncer }`,
    )
    const serverHooks = factory(
      () => {},
      <T>(fn: () => T) => fn(),
      svelteStore.readonly,
      svelteStore.writable,
      core.Announcer,
      core.bindHotkey,
      core.CopyController,
      core.Debouncer,
      core.observeElementSize,
      core.observeInteractOutside,
    )
    vi.stubGlobal('document', undefined)
    vi.stubGlobal('window', undefined)
    vi.stubGlobal('navigator', undefined)
    vi.stubGlobal('ResizeObserver', undefined)
    vi.stubGlobal('Element', undefined)

    const disclosure = serverHooks.useDisclosure({ defaultOpen: true })
    const copy = serverHooks.useCopy('course-42')
    const debounced = serverHooks.useDebouncedValue(() => 'hello', 200)
    const size = serverHooks.useElementSize(() => undefined)
    const announcer = serverHooks.useAnnouncer()
    serverHooks.useHotkey('mod+k', () => {})
    serverHooks.useInteractOutside(() => undefined, () => {})

    expect(svelteStore.get(disclosure)).toBe(true)
    expect(svelteStore.get(copy)).toBe('idle')
    expect(svelteStore.get(debounced)).toBe('hello')
    expect(svelteStore.get(size)).toEqual({ width: 0, height: 0 })
    expect(() => copy.copy()).not.toThrow()
    expect(() => announcer.announce('Saved')).not.toThrow()
  })
})
