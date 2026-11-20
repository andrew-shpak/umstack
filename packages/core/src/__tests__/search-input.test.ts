import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { SearchInputController, type SearchInputOptions } from '../search-input.js'

const controllers: SearchInputController[] = []

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  for (const controller of controllers.splice(0)) controller.dispose()
  document.body.replaceChildren()
  vi.useRealTimers()
})

function mount(options: SearchInputOptions) {
  const form = document.createElement('form')
  const field = document.createElement('input')
  field.type = 'search'
  field.name = 'query'
  form.append(field)
  document.body.append(form)
  const changed = vi.fn<() => void>()
  const controller = new SearchInputController(field, () => options, changed)
  controllers.push(controller)
  return {
    changed, controller, field, form,
    type(value: string) {
      field.value = value
      field.dispatchEvent(new InputEvent('input', { bubbles: true }))
    },
  }
}

it('restores a controlled value when its owner locks the field inside the change callback', () => {
  const onSearch = vi.fn<(value: string) => void>()
  const options: SearchInputOptions = { value: 'previous', onSearch, debounceMs: 0 }
  const { changed, field, form, type } = mount(options)
  const onValueChange = vi.fn<(value: string) => void>(() => { options.readOnly = true })
  options.onValueChange = onValueChange

  type('new request')

  expect(onValueChange).toHaveBeenCalledExactlyOnceWith('new request')
  expect(field.value).toBe('previous')
  expect(new FormData(form).get('query')).toBe('previous')
  expect(changed).not.toHaveBeenCalled()
  expect(onSearch).not.toHaveBeenCalled()
})

it('cancels a pending search when the owner changes the debounce delay', () => {
  const onSearch = vi.fn<(value: string) => void>()
  const options = { debounceMs: 100, onSearch }
  const { controller, field, type } = mount(options)
  type('pending')
  vi.advanceTimersByTime(30)

  options.debounceMs = 0
  controller.sync()
  vi.advanceTimersByTime(100)

  expect(field.value).toBe('pending')
  expect(onSearch).not.toHaveBeenCalled()
  type('immediate')
  expect(onSearch).toHaveBeenCalledExactlyOnceWith('immediate')
})

it('cancels pre-composition search work and waits until final IME text is ready', () => {
  const onSearch = vi.fn<(value: string) => void>()
  const { field, type } = mount({ onSearch, debounceMs: 50 })
  type('previous query')
  field.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
  type('きょうと')
  vi.advanceTimersByTime(100)
  expect(onSearch).not.toHaveBeenCalled()

  type('京都')
  field.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
  vi.advanceTimersByTime(50)
  expect(onSearch).toHaveBeenCalledExactlyOnceWith('京都')
})

it('uses the latest default on native reset and cancels work without publishing a user change', async () => {
  const onSearch = vi.fn<(value: string) => void>()
  const onValueChange = vi.fn<(value: string) => void>()
  const options = { defaultValue: 'original default', onSearch, onValueChange }
  const { controller, form, type } = mount(options)
  type('draft')

  options.defaultValue = 'current default'
  controller.sync()
  expect(new FormData(form).get('query')).toBe('draft')
  form.reset()
  await Promise.resolve()
  await vi.runAllTimersAsync()

  expect(new FormData(form).get('query')).toBe('current default')
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith('draft')
  expect(onSearch).not.toHaveBeenCalled()
})

it('does not publish a queued form reset after disposal', async () => {
  const onSearch = vi.fn<(value: string) => void>()
  const { changed, controller, form, type } = mount({ defaultValue: 'default', onSearch })
  type('draft')
  changed.mockClear()

  form.reset()
  controller.dispose()
  await Promise.resolve()
  await vi.runAllTimersAsync()

  expect(changed).not.toHaveBeenCalled()
  expect(onSearch).not.toHaveBeenCalled()
})
