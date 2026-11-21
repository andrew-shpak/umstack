import { createRoot } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { renderToString } from '@remix-run/component/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SearchInput } from '../search-input.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); vi.useRealTimers(); document.body.replaceChildren() })
function mount(view: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(view)
  root.flush()
  return container
}
function type(input: HTMLInputElement, value: string) {
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  root.flush()
}
async function reset(form: HTMLFormElement) {
  form.reset()
  await new Promise<void>(resolve => queueMicrotask(resolve))
  root.flush()
}

describe('SearchInput', () => {
  it('adopts pre-hydration edits and searches the replayed value once', async () => {
    const change = vi.fn()
    const search = vi.fn()
    const container = document.createElement('div')
    container.innerHTML = await renderToString(<SearchInput defaultValue="Draft" label="Directory" />)
    document.body.append(container)
    const input = container.querySelector('input')!
    input.value = 'Updated before hydration'
    input.focus()
    input.setSelectionRange(0, 7, 'backward')

    root = createRoot(container)
    root.render(<SearchInput defaultValue="Draft" label="Directory" debounceMs={0} onValueChange={change} onSearch={search} />)
    root.flush()

    expect(container.querySelector('input')).toBe(input)
    expect(input.value).toBe('Updated before hydration')
    expect(document.activeElement).toBe(input)
    expect([input.selectionStart, input.selectionEnd, input.selectionDirection]).toEqual([0, 7, 'backward'])
    expect(change).toHaveBeenCalledExactlyOnceWith('Updated before hydration')
    expect(search).toHaveBeenCalledExactlyOnceWith('Updated before hydration')
  })

  it('connects accessible labels and validation and exposes UMSystem styling and motion', () => {
    const container = mount(<SearchInput setup={{ size: 'lg', radius: 'full', disableAnimation: true }}
      id="directory-search" label="Directory" description="Search people" defaultValue="Ada" />)
    const input = container.querySelector('input')!
    const wrapper = container.querySelector<HTMLElement>('.search-input-wrapper')!
    expect(input.type).toBe('search')
    expect(input.id).toBe('directory-search')
    expect(container.querySelector('label')!.htmlFor).toBe(input.id)
    expect(container.querySelector(`#${input.getAttribute('aria-describedby')}`)!.textContent).toBe('Search people')
    expect(container.querySelector('.search-input-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(wrapper.dataset.variant).toBe('bordered')
    expect(wrapper.dataset.size).toBe('lg')
    expect(wrapper.dataset.radius).toBe('full')
    expect(wrapper.dataset.disableAnimation).toBe('true')
    expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Clear Directory')
    root.render(<SearchInput label="Directory" errorMessage="Try a longer query" />)
    root.flush()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(container.querySelector('.input-error')!.textContent).toBe('Try a longer query')
  })

  it('reports each input immediately and searches only the latest value with the latest callback', () => {
    vi.useFakeTimers()
    const change = vi.fn()
    const old = vi.fn()
    const current = vi.fn()
    const container = mount(<SearchInput debounceMs={100} onValueChange={change} onSearch={old} />)
    const input = container.querySelector('input')!
    type(input, 'a')
    vi.advanceTimersByTime(70)
    type(input, 'ada')
    root.render(<SearchInput debounceMs={100} onValueChange={change} onSearch={current} />)
    root.flush()
    expect(input.value).toBe('ada')
    expect(change.mock.calls).toEqual([['a'], ['ada']])
    vi.advanceTimersByTime(99)
    expect(current).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(current).toHaveBeenCalledExactlyOnceWith('ada')
    expect(old).not.toHaveBeenCalled()
  })

  it('flushes Enter once while preserving native submit and ignoring composing Enter', () => {
    vi.useFakeTimers()
    const search = vi.fn()
    const container = mount(<SearchInput debounceMs={100} onSearch={search} />)
    const input = container.querySelector('input')!
    type(input, 'query')
    const composing = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing: true })
    input.dispatchEvent(composing)
    expect(search).not.toHaveBeenCalled()
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    input.dispatchEvent(enter)
    expect(enter.defaultPrevented).toBe(false)
    expect(search).toHaveBeenCalledExactlyOnceWith('query')
    vi.runAllTimers()
    expect(search).toHaveBeenCalledOnce()
  })

  it('clears with a focusable non-submit action and replaces the queued query', () => {
    vi.useFakeTimers()
    const search = vi.fn()
    const clear = vi.fn()
    const change = vi.fn()
    const container = mount(<form><SearchInput name="q" debounceMs={100} onValueChange={change} onSearch={search} onClear={clear} /></form>)
    const form = container.querySelector('form')!
    const submit = vi.fn(event => event.preventDefault())
    form.addEventListener('submit', submit)
    const input = container.querySelector('input')!
    type(input, 'Ada')
    const button = container.querySelector('button')!
    expect(button.tabIndex).toBe(0)
    expect(new FormData(form).get('q')).toBe('Ada')
    button.click()
    root.flush()
    expect(clear).toHaveBeenCalledOnce()
    expect(change).toHaveBeenLastCalledWith('')
    expect(input.value).toBe('')
    expect(document.activeElement).toBe(input)
    expect(button.disabled).toBe(true)
    expect(button.tabIndex).toBe(-1)
    expect(submit).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(search).toHaveBeenCalledExactlyOnceWith('')
  })

  it('keeps controlled values until the parent changes them and cancels stale searches', async () => {
    vi.useFakeTimers()
    const change = vi.fn()
    const search = vi.fn()
    const container = mount(<form><SearchInput value="Ada" defaultValue="Default" name="q" onValueChange={change} onSearch={search} /></form>)
    const input = container.querySelector('input')!
    input.focus()
    type(input, 'Grace')
    expect(change).toHaveBeenCalledExactlyOnceWith('Grace')
    expect(input.value).toBe('Ada')
    root.render(<form><SearchInput value="Linus" defaultValue="Default" name="q" onValueChange={change} onSearch={search} /></form>)
    root.flush()
    expect(input.value).toBe('Linus')
    expect(document.activeElement).toBe(input)
    await reset(container.querySelector('form')!)
    expect(input.value).toBe('Linus')
    vi.runAllTimers()
    expect(search).not.toHaveBeenCalled()
  })

  it('preserves debounce when a controlled owner accepts input through its Handle', () => {
    vi.useFakeTimers()
    const search = vi.fn()
    function ControlledSearch(handle: Handle) {
      let query = ''
      return () => <SearchInput value={query} debounceMs={100} onSearch={search}
        onValueChange={value => { query = value; handle.update() }} />
    }
    const container = mount(<ControlledSearch />)
    const input = container.querySelector('input')!
    type(input, 'Ada')
    expect(input.value).toBe('Ada')
    vi.advanceTimersByTime(99)
    expect(search).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(search).toHaveBeenCalledExactlyOnceWith('Ada')
    type(input, 'Grace')
    vi.advanceTimersByTime(50)
    type(input, 'Grace Hopper')
    vi.advanceTimersByTime(100)
    expect(search.mock.calls).toEqual([['Ada'], ['Grace Hopper']])
  })

  it('restores defaults on reset, cancels pending work, and respects prevented resets', async () => {
    vi.useFakeTimers()
    const search = vi.fn()
    const change = vi.fn()
    const container = mount(<form><SearchInput name="q" defaultValue="Default" onSearch={search} onValueChange={change} /></form>)
    const input = container.querySelector('input')!
    const form = container.querySelector('form')!
    type(input, 'typed')
    await reset(form)
    expect(input.value).toBe('Default')
    expect(change).toHaveBeenCalledOnce()
    vi.runAllTimers()
    expect(search).not.toHaveBeenCalled()
    type(input, 'retained')
    form.addEventListener('reset', event => event.preventDefault(), { once: true })
    await reset(form)
    expect(input.value).toBe('retained')
    vi.runAllTimers()
    expect(search).toHaveBeenCalledExactlyOnceWith('retained')
  })

  it('supports external forms and zero debounce and cancels when disabled or disposed', () => {
    vi.useFakeTimers()
    const search = vi.fn()
    const container = mount(<div><form id="search-form" /><SearchInput form="search-form" name="q" debounceMs={0} onSearch={search} /></div>)
    const input = container.querySelector('input')!
    type(input, 'instant')
    expect(search).toHaveBeenCalledExactlyOnceWith('instant')
    expect(new FormData(container.querySelector('form')!).get('q')).toBe('instant')
    root.render(<div><form id="search-form" /><SearchInput form="search-form" name="q" onSearch={search} /></div>)
    root.flush()
    type(input, 'pending')
    root.render(<div><form id="search-form" /><SearchInput form="search-form" name="q" onSearch={search} disabled /></div>)
    root.flush()
    expect(container.querySelector('button')).toBeNull()
    expect(new FormData(container.querySelector('form')!).has('q')).toBe(false)
    vi.runAllTimers()
    expect(search).toHaveBeenCalledOnce()
    root.render(<div><form id="search-form" /><SearchInput form="search-form" name="q" onSearch={search} /></div>)
    root.flush()
    type(input, 'unmounted')
    root.dispose()
    // Remix schedules a zero-delay cascading-update counter reset of its own.
    vi.advanceTimersByTime(0)
    expect(vi.getTimerCount()).toBe(0)
    vi.runAllTimers()
    expect(search).toHaveBeenCalledOnce()
  })

  it('follows external form reassociation for reset and locks readonly fields', async () => {
    vi.useFakeTimers()
    const change = vi.fn()
    const search = vi.fn()
    const view = (form: string, readOnly = false) => <div><form id="first" /><form id="second" />
      <SearchInput form={form} name="q" defaultValue="Default" onValueChange={change} onSearch={search} readOnly={readOnly} /></div>
    const container = mount(view('first'))
    const input = container.querySelector('input')!
    type(input, 'draft')
    root.render(view('second'))
    root.flush()
    await reset(container.querySelector<HTMLFormElement>('#first')!)
    expect(input.value).toBe('draft')
    await reset(container.querySelector<HTMLFormElement>('#second')!)
    expect(input.value).toBe('Default')
    vi.runAllTimers()
    expect(search).not.toHaveBeenCalled()
    root.render(view('second', true))
    root.flush()
    type(input, 'locked')
    expect(input.value).toBe('Default')
    expect(container.querySelector('button')).toBeNull()
    expect(change).toHaveBeenCalledExactlyOnceWith('draft')
    expect(new FormData(container.querySelector<HTMLFormElement>('#second')!).get('q')).toBe('Default')
  })
})
