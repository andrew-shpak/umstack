import { createApp, createSSRApp, effectScope, h, nextTick, ref, watchEffect } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

hooksContract('Vue', host => {
  const app = createApp({
    setup() {
      const disclosure = useDisclosure()
      const toggleRef = ref<HTMLButtonElement | null>(null)
      const panelRef = ref<HTMLDivElement | null>(null)
      const measuredRef = ref<HTMLDivElement | null>(null)
      const query = ref('')
      const debounced = useDebouncedValue(query, 200)
      const { state: copyState, copy } = useCopy('course-42')
      const { width, height } = useElementSize(measuredRef)
      const { announce } = useAnnouncer()

      useInteractOutside([panelRef, toggleRef], () => disclosure.close())
      useHotkey('mod+k', () => disclosure.open())

      return () => h('div', [
        h('button', { ref: toggleRef, type: 'button', 'data-hook': 'toggle', onClick: disclosure.toggle }, 'Toggle'),
        h('output', { 'data-hook': 'open' }, String(disclosure.isOpen.value)),
        h('div', { ref: panelRef, 'data-hook': 'panel' }, 'Panel'),
        h('input', {
          'data-hook': 'query',
          value: query.value,
          onInput: (event: Event) => { query.value = (event.target as HTMLInputElement).value },
        }),
        h('output', { 'data-hook': 'debounced' }, debounced.value),
        h('button', { type: 'button', 'data-hook': 'copy', onClick: copy }, 'Copy'),
        h('output', { 'data-hook': 'copy-state' }, copyState.value),
        h('div', { ref: measuredRef, 'data-hook': 'measured' }),
        h('output', { 'data-hook': 'size' }, `${width.value}x${height.value}`),
        h('button', { type: 'button', 'data-hook': 'announce', onClick: () => announce('Saved') }, 'Announce'),
      ])
    },
  })
  app.mount(host)
  return { flush: nextTick, destroy: () => app.unmount() }
})

describe('Vue hooks specifics', () => {
  const cleanups: (() => void)[] = []
  afterEach(() => {
    cleanups.splice(0).forEach(fn => fn())
    document.body.replaceChildren()
  })

  it('renders safely during SSR without throwing or leaking live regions', async () => {
    const app = createSSRApp({
      setup() {
        const disclosure = useDisclosure({ defaultOpen: true })
        const query = ref('initial')
        const debounced = useDebouncedValue(query, 200)
        const { state } = useCopy(() => 'course-42')
        const box = ref<HTMLElement | null>(null)
        const { width, height } = useElementSize(box)
        const { announce } = useAnnouncer()
        useHotkey('mod+k', () => disclosure.close())
        useInteractOutside(box, () => disclosure.close())
        announce('Ignored during SSR')
        return () => h('div', `${disclosure.isOpen.value}:${debounced.value}:${state.value}:${width.value}x${height.value}`)
      },
    })
    const html = await renderToString(app)
    expect(html).toBe('<div>true:initial:idle:0x0</div>')
    expect(document.querySelector('[data-um-announcer]')).toBeNull()
  })

  it('stays closed after an effect opened it', async () => {
    const scope = effectScope()
    cleanups.push(() => scope.stop())
    const ready = ref(false)
    const disclosure = scope.run(() => {
      const state = useDisclosure()
      watchEffect(() => { if (ready.value) state.open() })
      return state
    })!
    ready.value = true
    await nextTick()
    expect(disclosure.isOpen.value).toBe(true)
    disclosure.close()
    await nextTick()
    expect(disclosure.isOpen.value).toBe(false)
  })

  it('calls the latest ref listener without resubscribing and respects reactive disabled', async () => {
    const calls: string[] = []
    const disabled = ref(false)
    const listener = ref((_: KeyboardEvent) => { calls.push('first') })
    const container = document.createElement('div')
    document.body.append(container)
    const addSpy = vi.spyOn(document, 'addEventListener')
    const app = createApp({
      setup() {
        useHotkey('mod+k', listener, { disabled })
        return () => h('div')
      },
    })
    app.mount(container)
    cleanups.push(() => { app.unmount(); addSpy.mockRestore() })
    await nextTick()
    const keydownAdds = addSpy.mock.calls.filter(([type]) => type === 'keydown').length

    listener.value = () => { calls.push('second') }
    await nextTick()
    expect(addSpy.mock.calls.filter(([type]) => type === 'keydown').length).toBe(keydownAdds)

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true }))
    expect(calls).toEqual(['second'])

    disabled.value = true
    await nextTick()
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true }))
    expect(calls).toEqual(['second'])
  })
})
