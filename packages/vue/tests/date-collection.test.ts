import { createApp, createSSRApp, h, nextTick, ref, shallowReactive } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dateCollectionContract } from '../../core/test-support/date-collection-contract.js'
import { Calendar } from '../src/calendar.js'
import { DateInput } from '../src/date-input.js'
import { MultiAutocomplete } from '../src/multi-autocomplete.js'

const registry = {
  calendar: Calendar,
  'date-input': DateInput,
  'multi-autocomplete': MultiAutocomplete,
} as const

dateCollectionContract('Vue', (host, kind, initial) => {
  const current = ref<Record<string, unknown>>({ ...initial })
  const Component = registry[kind]
  const app = createApp({
    render: () => h('form', [h(Component as any, current.value)]),
  })
  app.mount(host)
  return {
    async update(next) {
      current.value = { ...next }
      await nextTick()
    },
    flush: async () => {
      await nextTick()
      await nextTick()
    },
    destroy: () => app.unmount(),
  }
})

describe('Vue date and multi-autocomplete specifics', () => {
  const cleanups: (() => void)[] = []
  afterEach(() => {
    cleanups.splice(0).forEach(fn => fn())
    document.body.replaceChildren()
  })

  it('supports v-model:value on Calendar, DateInput, and MultiAutocomplete', async () => {
    const calendarValue = shallowReactive({ value: '2026-09-15' })
    const dateValue = shallowReactive({ value: '2026-09-15' })
    const cities = shallowReactive({ value: ['kyiv'] as string[] })
    const container = document.createElement('div')
    document.body.append(container)
    const app = createApp({
      render: () => h('div', [
        h(Calendar, {
          locale: 'en-US',
          value: calendarValue.value,
          'onUpdate:value': (next: string) => { calendarValue.value = next },
        }),
        h(DateInput, {
          locale: 'en-US',
          value: dateValue.value,
          'onUpdate:value': (next: string) => { dateValue.value = next },
        }),
        h(MultiAutocomplete, {
          items: [
            { value: 'kyiv', label: 'Kyiv' },
            { value: 'lviv', label: 'Lviv' },
          ],
          value: cities.value,
          'onUpdate:value': (next: string[]) => { cities.value = next },
        }),
      ]),
    })
    app.mount(container)
    cleanups.push(() => app.unmount())
    await nextTick()

    container.querySelector<HTMLButtonElement>('[data-date="2026-09-18"]')!.click()
    await nextTick()
    expect(calendarValue.value).toBe('2026-09-18')

    const daySegment = container.querySelector<HTMLInputElement>('[data-segment="day"]')!
    daySegment.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
    await nextTick()
    expect(dateValue.value).toBe('2026-09-16')

    container.querySelector<HTMLButtonElement>('[data-remove-key="kyiv"]')!.click()
    await nextTick()
    expect(cities.value).toEqual([])
  })

  it('distinguishes absent open prop from controlled open=false on MultiAutocomplete', async () => {
    const showPopover = vi.fn(function (this: HTMLElement) {
      this.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }))
    })
    const hidePopover = vi.fn(function (this: HTMLElement) {
      this.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed' }))
    })
    Object.defineProperty(HTMLElement.prototype, 'showPopover', { configurable: true, value: showPopover })
    Object.defineProperty(HTMLElement.prototype, 'hidePopover', { configurable: true, value: hidePopover })
    cleanups.push(() => {
      Reflect.deleteProperty(HTMLElement.prototype, 'showPopover')
      Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover')
    })

    const container = document.createElement('div')
    document.body.append(container)
    const app = createApp({
      render: () => h('div', [
        h(MultiAutocomplete, {
          label: 'Uncontrolled',
          items: [{ value: 'kyiv', label: 'Kyiv' }],
        }),
        h(MultiAutocomplete, {
          label: 'Controlled closed',
          open: false,
          items: [{ value: 'kyiv', label: 'Kyiv' }],
        }),
      ]),
    })
    app.mount(container)
    cleanups.push(() => app.unmount())
    await nextTick()

    const [uncontrolled, controlled] = container.querySelectorAll<HTMLInputElement>('[role="combobox"]')
    uncontrolled!.focus()
    await nextTick()
    expect(uncontrolled!.getAttribute('aria-expanded')).toBe('true')

    controlled!.focus()
    await nextTick()
    expect(controlled!.getAttribute('aria-expanded')).toBe('false')
  })

  it('renders Calendar, DateInput, and MultiAutocomplete safely during SSR', async () => {
    const app = createSSRApp({
      render: () => h('div', [
        h(Calendar, { label: 'Dates', locale: 'en-US', defaultValue: '2026-09-15' }),
        h(DateInput, { label: 'Start', locale: 'en-US', defaultValue: '2026-09-15', name: 'start' }),
        h(MultiAutocomplete, {
          label: 'Cities',
          name: 'cities',
          defaultValue: ['kyiv'],
          items: [{ value: 'kyiv', label: 'Kyiv' }],
        }),
      ]),
    })
    const html = await renderToString(app)
    expect(html).toContain('role="grid"')
    expect(html).toContain('data-segment="year"')
    expect(html).toContain('role="combobox"')
  })
})
