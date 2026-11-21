import { afterEach, describe, expect, it, vi } from 'vitest'
import { UmSearchInput } from '../elements/um-search-input.js'

customElements.define('um-search-input', UmSearchInput)
afterEach(() => { document.body.replaceChildren(); vi.useRealTimers() })
function mount(attributes = '', form = false) {
  document.body.innerHTML = form
    ? `<form><um-search-input ${attributes}></um-search-input></form>`
    : `<um-search-input ${attributes}></um-search-input>`
  return document.querySelector<UmSearchInput>('um-search-input')!
}
function type(el: UmSearchInput, value: string) {
  const input = el.querySelector('input')!
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}
function values(listener: ReturnType<typeof vi.fn>) {
  return listener.mock.calls.map(([event]) => (event as CustomEvent<{ value: string }>).detail.value)
}
async function reset(form: HTMLFormElement) {
  form.reset()
  await new Promise<void>(resolve => queueMicrotask(resolve))
}

describe('UmSearchInput', () => {
  it('provides an accessible search field with UMSystem icon, validation and motion settings', () => {
    const el = mount('id="people" label="People" description="Find a colleague" size="lg" radius="full" disable-animation')
    const input = el.querySelector('input')!
    const wrapper = el.querySelector<HTMLElement>('.search-input-wrapper')!
    expect(input.type).toBe('search')
    expect(el.querySelector('label')!.htmlFor).toBe(input.id)
    expect(document.getElementById(input.getAttribute('aria-describedby')!)!.textContent).toBe('Find a colleague')
    expect(wrapper.dataset.variant).toBe('bordered')
    expect(wrapper.dataset.size).toBe('lg')
    expect(wrapper.dataset.radius).toBe('full')
    expect(wrapper.dataset.disableAnimation).toBe('true')
    expect(el.querySelector('.search-input-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(el.querySelector('button')!.getAttribute('aria-label')).toBe('Clear People')
    el.setAttribute('error-message', 'Enter more characters')
    expect(el.querySelector('input')!.getAttribute('aria-invalid')).toBe('true')
    expect(el.querySelector('.input-error')!.textContent).toBe('Enter more characters')
    el.removeAttribute('error-message')
    expect(el.querySelector('input')!.hasAttribute('aria-invalid')).toBe(false)
    el.removeAttribute('label')
    expect(el.querySelector('input')!.getAttribute('aria-label')).toBe('Search')
    el.setAttribute('aria-label', 'Find a page')
    expect(el.querySelector('input')!.getAttribute('aria-label')).toBe('Find a page')
  })

  it('emits immediate input values and debounces only the newest query', () => {
    vi.useFakeTimers()
    const el = mount('debounce-ms="100"')
    const change = vi.fn()
    const search = vi.fn()
    const ancestor = vi.fn()
    el.addEventListener('um-value-change', change)
    el.addEventListener('um-search', search)
    document.body.addEventListener('um-search', ancestor, { once: true })
    type(el, 'a')
    vi.advanceTimersByTime(70)
    type(el, 'ada')
    expect(values(change)).toEqual(['a', 'ada'])
    vi.advanceTimersByTime(99)
    expect(search).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(values(search)).toEqual(['ada'])
    expect(ancestor).toHaveBeenCalledOnce()
    expect((search.mock.calls[0]![0] as CustomEvent).composed).toBe(true)
  })

  it('flushes Enter without swallowing form submission or duplicating the pending search', () => {
    vi.useFakeTimers()
    const el = mount('debounce-ms="100"')
    const search = vi.fn()
    el.addEventListener('um-search', search)
    type(el, 'query')
    const input = el.querySelector('input')!
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing: true }))
    expect(search).not.toHaveBeenCalled()
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    input.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(values(search)).toEqual(['query'])
    vi.runAllTimers()
    expect(search).toHaveBeenCalledOnce()
  })

  it('holds a search until IME composition finishes, including Enter used to commit it', () => {
    vi.useFakeTimers()
    const el = mount('debounce-ms="100"')
    const search = vi.fn()
    const change = vi.fn()
    el.addEventListener('um-search', search)
    el.addEventListener('um-value-change', change)
    const input = el.querySelector('input')!
    type(el, 'queued')
    input.dispatchEvent(new CompositionEvent('compositionstart'))
    type(el, 'に')
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    vi.advanceTimersByTime(100)
    expect(values(change)).toEqual(['queued', 'に'])
    expect(search).not.toHaveBeenCalled()

    type(el, '日本')
    input.dispatchEvent(new CompositionEvent('compositionend', { data: '日本' }))
    vi.advanceTimersByTime(100)
    expect(values(search)).toEqual(['日本'])
  })

  it('drops a stale query when the value listener replaces the draft synchronously', () => {
    vi.useFakeTimers()
    const el = mount('debounce-ms="100"')
    const search = vi.fn()
    el.addEventListener('um-search', search)
    el.addEventListener('um-value-change', () => { el.value = 'Owner value' }, { once: true })
    type(el, 'stale draft')
    vi.advanceTimersByTime(100)
    expect(el.value).toBe('Owner value')
    expect(search).not.toHaveBeenCalled()
    el.querySelector('input')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(values(search)).toEqual(['Owner value'])
  })

  it('clears through a non-submit action, restores focus and cancels the old query', () => {
    vi.useFakeTimers()
    const el = mount('name="q" debounce-ms="100" clear-label="Clear search query"', true)
    const form = document.querySelector('form')!
    const submit = vi.fn(event => event.preventDefault())
    form.addEventListener('submit', submit)
    const search = vi.fn()
    const change = vi.fn()
    const clear = vi.fn()
    el.addEventListener('um-search', search)
    el.addEventListener('um-value-change', change)
    el.addEventListener('um-clear', clear)
    type(el, 'Ada')
    const button = el.querySelector('button')!
    expect(button.type).toBe('button')
    expect(button.tabIndex).toBe(0)
    expect(button.getAttribute('aria-label')).toBe('Clear search query')
    expect(new FormData(form).get('q')).toBe('Ada')
    button.click()
    expect(el.value).toBe('')
    expect(document.activeElement).toBe(el.querySelector('input'))
    expect(button.disabled).toBe(true)
    expect(button.tabIndex).toBe(-1)
    expect(values(change)).toEqual(['Ada', ''])
    expect(clear).toHaveBeenCalledOnce()
    expect(submit).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(values(search)).toEqual([''])
  })

  it('retains text, focus, selection and queued search through presentation changes', () => {
    vi.useFakeTimers()
    const el = mount('debounce-ms="100"')
    const search = vi.fn()
    el.addEventListener('um-search', search)
    type(el, 'Ada')
    const old = el.querySelector('input')!
    old.focus()
    old.setSelectionRange(1, 2)
    const id = old.id
    el.setAttribute('description', 'Search by name')
    const input = el.querySelector('input')!
    expect(input.id).toBe(id)
    expect(input.value).toBe('Ada')
    expect(document.activeElement).toBe(input)
    expect(input.selectionStart).toBe(1)
    expect(input.selectionEnd).toBe(2)
    // Detached fields no longer retain their event listeners.
    old.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    expect(search).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(values(search)).toEqual(['Ada'])
  })

  it('synchronizes external values without emitting input events and cancels stale searches', () => {
    vi.useFakeTimers()
    const el = mount('value="Default"')
    const search = vi.fn()
    const change = vi.fn()
    el.addEventListener('um-search', search)
    el.addEventListener('um-value-change', change)
    type(el, 'pending')
    el.value = 'Default'
    expect(el.value).toBe('Default')
    expect(values(change)).toEqual(['pending'])
    vi.runAllTimers()
    expect(search).not.toHaveBeenCalled()
    el.setAttribute('value', 'Updated')
    expect(el.querySelector('input')!.value).toBe('Updated')
  })

  it('restores default values on reset without events and honors a prevented reset', async () => {
    vi.useFakeTimers()
    const el = mount('name="q" value="Initial" default-value="Default"', true)
    const form = document.querySelector('form')!
    const search = vi.fn()
    const change = vi.fn()
    el.addEventListener('um-search', search)
    el.addEventListener('um-value-change', change)
    expect(el.value).toBe('Initial')
    type(el, 'typed')
    await reset(form)
    expect(el.value).toBe('Default')
    expect(new FormData(form).get('q')).toBe('Default')
    expect(change).toHaveBeenCalledOnce()
    vi.runAllTimers()
    expect(search).not.toHaveBeenCalled()
    el.defaultValue = 'Changed default'
    type(el, 'retained')
    form.addEventListener('reset', event => event.preventDefault(), { once: true })
    await reset(form)
    expect(el.value).toBe('retained')
    vi.runAllTimers()
    expect(values(search)).toEqual(['retained'])
    await reset(form)
    expect(el.value).toBe('Changed default')
  })

  it('supports external forms, native validation and immediate zero-debounce searches', () => {
    vi.useFakeTimers()
    document.body.innerHTML = '<form id="search-form"></form><um-search-input form="search-form" name="q" required debounce-ms="0"></um-search-input>'
    const el = document.querySelector<UmSearchInput>('um-search-input')!
    const form = document.querySelector('form')!
    const search = vi.fn()
    el.addEventListener('um-search', search)
    expect(form.checkValidity()).toBe(false)
    type(el, 'Ada')
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get('q')).toBe('Ada')
    expect(values(search)).toEqual(['Ada'])
    expect(vi.getTimerCount()).toBe(0)
    el.setAttribute('readonly', '')
    expect(el.querySelector('button')).toBeNull()
    type(el, 'mutated')
    expect(el.value).toBe('Ada')
    el.setAttribute('disabled', '')
    expect(new FormData(form).has('q')).toBe(false)
  })

  it('cancels pending work when disabled, disconnected or the debounce changes', () => {
    vi.useFakeTimers()
    const el = mount('debounce-ms="100"')
    const search = vi.fn()
    el.addEventListener('um-search', search)
    type(el, 'disabled')
    el.setAttribute('disabled', '')
    expect(vi.getTimerCount()).toBe(0)
    el.removeAttribute('disabled')
    type(el, 'different delay')
    el.setAttribute('debounce-ms', '200')
    expect(vi.getTimerCount()).toBe(0)
    type(el, 'removed')
    el.remove()
    expect(vi.getTimerCount()).toBe(0)
    el.setAttribute('value', 'Offline update')
    document.body.append(el)
    expect(el.value).toBe('Offline update')
    type(el, 'connected again')
    vi.advanceTimersByTime(200)
    expect(values(search)).toEqual(['connected again'])
  })

  it('follows external form reassociation and changes defaults without replacing the current draft', async () => {
    vi.useFakeTimers()
    document.body.innerHTML = '<form id="first"></form><form id="second"></form><um-search-input form="first" name="q" default-value="Default"></um-search-input>'
    const el = document.querySelector<UmSearchInput>('um-search-input')!
    const first = document.querySelector<HTMLFormElement>('#first')!
    const second = document.querySelector<HTMLFormElement>('#second')!
    type(el, 'draft')
    el.setAttribute('form', 'second')
    el.defaultValue = 'New default'
    expect(el.value).toBe('draft')
    await reset(first)
    expect(el.value).toBe('draft')
    await reset(second)
    expect(el.value).toBe('New default')
    expect(new FormData(second).get('q')).toBe('New default')
    expect(vi.getTimerCount()).toBe(0)
  })
})
