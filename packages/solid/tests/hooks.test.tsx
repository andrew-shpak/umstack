import { createRoot, createSignal, flush } from 'solid-js'
import { render } from '@solidjs/web'
import { describe, expect, it, vi } from 'vitest'
import { hooksContract } from '../../core/test-support/hooks-contract.js'
import {
  useAnnouncer,
  useCopy,
  useDebouncedValue,
  useDisclosure,
  useElementSize,
  useHotkey,
  useInteractOutside,
} from '../src/hooks.js'

function Example() {
  const disclosure = useDisclosure()
  const [query, setQuery] = createSignal('')
  const debounced = useDebouncedValue(query, 200)
  const copied = useCopy('course-42')
  const { announce } = useAnnouncer()

  let toggleEl: HTMLButtonElement | undefined
  let panelEl: HTMLDivElement | undefined
  let measuredEl: HTMLDivElement | undefined

  useHotkey('mod+k', () => disclosure.open())
  useInteractOutside(() => [panelEl, toggleEl], () => disclosure.close(), {
    disabled: () => !disclosure.isOpen(),
  })
  const size = useElementSize(() => measuredEl)

  return (
    <div>
      <button type="button" ref={el => { toggleEl = el }} data-hook="toggle" onClick={disclosure.toggle}>Toggle</button>
      <output data-hook="open">{String(disclosure.isOpen())}</output>
      <div ref={el => { panelEl = el }} data-hook="panel">Panel</div>
      <input data-hook="query" value={query()} onInput={event => setQuery(event.currentTarget.value)} />
      <output data-hook="debounced">{debounced()}</output>
      <button type="button" data-hook="copy" onClick={copied.copy}>Copy</button>
      <output data-hook="copy-state">{copied.state()}</output>
      <div ref={el => { measuredEl = el }} data-hook="measured">Box</div>
      <output data-hook="size">{`${size().width}x${size().height}`}</output>
      <button type="button" data-hook="announce" onClick={() => announce('Saved')}>Announce</button>
    </div>
  )
}

hooksContract('Solid', host => ({
  destroy: render(() => <Example />, host),
  flush: async () => {
    flush()
    await Promise.resolve()
    flush()
  },
}))

describe('Solid hooks specifics', () => {
  it('re-observes when a signal element target changes', () => {
    const records: { callback: ResizeObserverCallback; elements: Set<Element>; disconnected: boolean }[] = []
    vi.stubGlobal('ResizeObserver', class {
      private record
      constructor(callback: ResizeObserverCallback) {
        this.record = { callback, elements: new Set<Element>(), disconnected: false }
        records.push(this.record)
      }
      observe(element: Element) { this.record.elements.add(element) }
      unobserve(element: Element) { this.record.elements.delete(element) }
      disconnect() { this.record.disconnected = true; this.record.elements.clear() }
    })
    try {
      const host = document.createElement('div')
      document.body.append(host)
      const [showSecond, setShowSecond] = createSignal(false)
      let readSize!: () => { width: number; height: number }
      const dispose = render(() => {
        const [el, setEl] = createSignal<HTMLDivElement | undefined>(undefined)
        readSize = useElementSize(el)
        return (
          <div>
            {showSecond()
              ? <div ref={setEl} data-box="second" />
              : <div ref={setEl} data-box="first" />}
          </div>
        )
      }, host)
      try {
        flush()
        const first = host.querySelector('[data-box="first"]')!
        expect(records).toHaveLength(1)
        expect(records[0]!.elements.has(first)).toBe(true)
        records[0]!.callback(
          [{ target: first, borderBoxSize: [{ inlineSize: 100, blockSize: 20 }] } as unknown as ResizeObserverEntry],
          {} as ResizeObserver,
        )
        flush()
        expect(readSize()).toEqual({ width: 100, height: 20 })

        setShowSecond(true)
        flush()
        const second = host.querySelector('[data-box="second"]')!
        expect(records[0]!.disconnected).toBe(true)
        expect(records).toHaveLength(2)
        expect(records[1]!.elements.has(second)).toBe(true)
      } finally {
        dispose()
        host.remove()
      }
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('is safe to initialize when document and window are unavailable (SSR)', () => {
    const originalDocument = globalThis.document
    const originalWindow = globalThis.window
    vi.stubGlobal('document', undefined)
    vi.stubGlobal('window', undefined)
    try {
      createRoot(dispose => {
        const disclosure = useDisclosure({ defaultOpen: true })
        const [text] = createSignal('hello')
        const debounced = useDebouncedValue(text, 200)
        const copied = useCopy(text)
        const size = useElementSize(() => undefined)
        const { announce } = useAnnouncer()
        useHotkey('mod+k', () => {})
        useInteractOutside(() => undefined, () => {})

        expect(disclosure.isOpen()).toBe(true)
        expect(debounced()).toBe('hello')
        expect(copied.state()).toBe('idle')
        expect(size()).toEqual({ width: 0, height: 0 })
        expect(() => announce('SSR')).not.toThrow()
        dispose()
      })
    } finally {
      vi.stubGlobal('document', originalDocument)
      vi.stubGlobal('window', originalWindow)
    }
  })
})
