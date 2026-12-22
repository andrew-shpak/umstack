import { createRoot, on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { renderToString } from '@remix-run/component/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { hooksContract } from '../../../core/test-support/hooks-contract.js'
import {
  useAnnouncer,
  useCopy,
  useDebouncedValue,
  useDisclosure,
  useElementSize,
  useHotkey,
  useInteractOutside,
  useMediaQuery,
  useReducedMotion,
} from '../hooks.js'

function ContractExample(handle: Handle) {
  let query = ''
  let toggleEl: HTMLButtonElement | undefined
  let panelEl: HTMLDivElement | undefined

  const disclosure = useDisclosure(handle)
  const debounced = useDebouncedValue(handle, () => query, 200)
  const clipboard = useCopy(handle, () => 'course-42')
  const measured = useElementSize(handle)
  const announcer = useAnnouncer(handle)

  useHotkey(handle, 'mod+k', () => disclosure.open())
  useInteractOutside(handle, () => [toggleEl, panelEl], () => disclosure.close(), {
    disabled: () => !disclosure.isOpen(),
  })

  const bindToggle = ref<HTMLButtonElement>((node, signal) => {
    toggleEl = node
    signal.addEventListener('abort', () => { toggleEl = undefined }, { once: true })
  })
  const bindPanel = ref<HTMLDivElement>((node, signal) => {
    panelEl = node
    signal.addEventListener('abort', () => { panelEl = undefined }, { once: true })
  })

  return () => {
    const { width, height } = measured.size()
    return (
      <div>
        <button
          type="button"
          data-hook="toggle"
          mix={[bindToggle, on('click', () => disclosure.toggle())]}
        >
          Toggle
        </button>
        <output data-hook="open">{String(disclosure.isOpen())}</output>
        <div data-hook="panel" mix={bindPanel}>Panel</div>
        <input
          data-hook="query"
          value={query}
          mix={on<HTMLInputElement, 'input'>('input', event => {
            query = event.currentTarget.value
            void handle.update()
          })}
        />
        <output data-hook="debounced">{debounced()}</output>
        <button
          type="button"
          data-hook="copy"
          mix={on('click', () => clipboard.copy())}
        >
          Copy
        </button>
        <output data-hook="copy-state">{clipboard.state()}</output>
        <div data-hook="measured" mix={measured.mix}>Measured</div>
        <output data-hook="size">{`${width}x${height}`}</output>
        <button
          type="button"
          data-hook="announce"
          mix={on('click', () => announcer.announce('Saved'))}
        >
          Announce
        </button>
      </div>
    )
  }
}

hooksContract('Remix', host => {
  const root = createRoot(host)
  root.render(<ContractExample />)
  root.flush()
  return {
    flush: async () => {
      await Promise.resolve()
      root.flush()
    },
    destroy: () => root.dispose(),
  }
})

describe('Remix hooks specifics', () => {
  let root: ReturnType<typeof createRoot> | undefined
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
    root?.dispose()
    root = undefined
    document.body.replaceChildren()
  })

  it('renders every hook on the server without touching document or window', async () => {
    function ServerExample(handle: Handle) {
      const reduced = useReducedMotion(handle)
      const wide = useMediaQuery(handle, '(min-width: 1024px)', false)
      const disclosure = useDisclosure(handle, { defaultOpen: true })
      const clipboard = useCopy(handle, () => 'hello')
      const debounced = useDebouncedValue(handle, () => 'initial', 200)
      const measured = useElementSize(handle)
      const announcer = useAnnouncer(handle)

      useHotkey(handle, 'mod+k', () => {})
      useInteractOutside(handle, () => [], () => {})

      return () => {
        const { width, height } = measured.size()
        return (
          <section mix={measured.mix}>
            <output data-field="reduced">{String(reduced())}</output>
            <output data-field="wide">{String(wide())}</output>
            <output data-field="open">{String(disclosure.isOpen())}</output>
            <output data-field="copy">{clipboard.state()}</output>
            <output data-field="debounced">{debounced()}</output>
            <output data-field="size">{`${width}x${height}`}</output>
            <button type="button" mix={on('click', () => announcer.announce('Done'))}>Notify</button>
          </section>
        )
      }
    }

    vi.stubGlobal('document', undefined)
    vi.stubGlobal('window', undefined)
    vi.stubGlobal('matchMedia', vi.fn(() => { throw new Error('matchMedia touched during SSR') }))
    vi.stubGlobal('ResizeObserver', vi.fn(() => { throw new Error('ResizeObserver touched during SSR') }))

    const html = await renderToString(<ServerExample />)
    expect(html).toContain('<output data-field="reduced">true</output>')
    expect(html).toContain('<output data-field="wide">false</output>')
    expect(html).toContain('<output data-field="open">true</output>')
    expect(html).toContain('<output data-field="copy">idle</output>')
    expect(html).toContain('<output data-field="debounced">initial</output>')
    expect(html).toContain('<output data-field="size">0x0</output>')
  })

  it('reads latest callbacks without resubscribing and resets copy state on text change', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const writeText = vi.fn(async () => {})
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })

    const addDocListener = vi.spyOn(document, 'addEventListener')
    const host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)

    interface DynamicProps {
      text: string
      onShortcut: () => void
      onOutside: () => void
    }

    function Dynamic(handle: Handle<DynamicProps>) {
      let boxEl: HTMLDivElement | undefined
      const clipboard = useCopy(handle, () => handle.props.text)
      useHotkey(handle, 'mod+k', () => handle.props.onShortcut())
      useInteractOutside(handle, () => boxEl, () => handle.props.onOutside())

      const bindBox = ref<HTMLDivElement>((node, signal) => {
        boxEl = node
        signal.addEventListener('abort', () => { boxEl = undefined }, { once: true })
      })

      return () => (
        <div mix={bindBox}>
          <button type="button" data-copy mix={on('click', () => clipboard.copy())}>Copy</button>
          <output data-state>{clipboard.state()}</output>
        </div>
      )
    }

    const firstShortcut = vi.fn()
    const latestShortcut = vi.fn()
    const firstOutside = vi.fn()
    const latestOutside = vi.fn()

    root.render(<Dynamic text="first" onShortcut={firstShortcut} onOutside={firstOutside} />)
    root.flush()

    const listenerCountAfterMount = addDocListener.mock.calls.length

    host.querySelector<HTMLButtonElement>('[data-copy]')!.click()
    await vi.advanceTimersByTimeAsync(0)
    root.flush()
    expect(host.querySelector('[data-state]')!.textContent).toBe('copied')

    root.render(<Dynamic text="second" onShortcut={latestShortcut} onOutside={latestOutside} />)
    root.flush()

    // No extra document listeners added on re-render.
    expect(addDocListener.mock.calls.length).toBe(listenerCountAfterMount)
    // Changing text resets copy feedback to idle.
    expect(host.querySelector('[data-state]')!.textContent).toBe('idle')

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true }))
    expect(firstShortcut).not.toHaveBeenCalled()
    expect(latestShortcut).toHaveBeenCalledOnce()

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }))
    document.body.dispatchEvent(new Event('pointerup', { bubbles: true, composed: true }))
    expect(firstOutside).not.toHaveBeenCalled()
    expect(latestOutside).toHaveBeenCalledOnce()

    addDocListener.mockRestore()
  })

  it('supports useElementSize with a target accessor and stops work after abort', () => {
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

    const host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)

    let controls: {
      disclosure: ReturnType<typeof useDisclosure>
      announcer: ReturnType<typeof useAnnouncer>
    } | undefined

    function TargetExample(handle: Handle) {
      let el: HTMLDivElement | undefined
      const measured = useElementSize(handle, () => el)
      const disclosure = useDisclosure(handle)
      const announcer = useAnnouncer(handle)
      controls = { disclosure, announcer }

      const bindEl = ref<HTMLDivElement>((node, signal) => {
        el = node
        signal.addEventListener('abort', () => { el = undefined }, { once: true })
      })

      return () => {
        const { width, height } = measured.size()
        return (
          <div data-target mix={bindEl}>
            <output data-size>{`${width}x${height}`}</output>
          </div>
        )
      }
    }

    root.render(<TargetExample />)
    root.flush()

    const target = host.querySelector('[data-target]')!
    const record = records.find(entry => entry.elements.has(target))!
    expect(record).toBeDefined()
    record.callback(
      [{ target, borderBoxSize: [{ inlineSize: 200, blockSize: 64 }] } as unknown as ResizeObserverEntry],
      {} as ResizeObserver,
    )
    root.flush()
    expect(host.querySelector('[data-size]')!.textContent).toBe('200x64')

    root.dispose()
    root = undefined
    expect(record.disconnected).toBe(true)

    // Calling hook actions after dispose must not start new work or create DOM nodes.
    controls!.disclosure.open()
    expect(controls!.disclosure.isOpen()).toBe(false)
    controls!.announcer.announce('After dispose')
    expect(document.querySelector('[data-um-announcer]')).toBeNull()
  })
})
