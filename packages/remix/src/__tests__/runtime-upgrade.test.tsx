import { createRoot, css, on } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { renderToString } from '@remix-run/component/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '../button.js'
import { Form } from '../form.js'
import { Link } from '../link.js'
import { NavLink } from '../nav-link.js'
import { collectionAction } from '../collection.js'

let root: ReturnType<typeof createRoot> | undefined
afterEach(() => { root?.dispose(); root = undefined; document.body.replaceChildren() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

describe('Remix 1.2 integration', () => {
  it('reads current props while preserving construction-time setup', () => {
    const container = mount(<Button setup={{ color: 'primary' }}>First</Button>)
    const button = container.querySelector('button')!
    root!.render(<Button setup={{ color: 'danger' }} disabled>Current</Button>)
    root!.flush()
    expect(container.querySelector('button')).toBe(button)
    expect(button.textContent).toBe('Current')
    expect(button.disabled).toBe(true)
    expect(button.dataset.color).toBe('primary')
  })

  it('updates prefetch and frame navigation attributes without replacing links', () => {
    const clicked = vi.fn((event: MouseEvent) => event.preventDefault())
    const container = mount(<Link href="/courses" prefetch="intent" frameTarget="results"
      frameSrc="/courses/list" history="replace" resetScroll="manual" resetFocus="manual"
      mix={on<HTMLAnchorElement, 'click'>('click', clicked)}>Courses</Link>)
    const anchor = container.querySelector('a')!
    expect(anchor.dataset.rmxPrefetch).toBe('intent')
    expect(anchor.dataset.rmxTarget).toBe('results')
    expect(anchor.dataset.rmxSrc).toBe('/courses/list')
    expect(anchor.dataset.rmxHistory).toBe('replace')
    expect(anchor.dataset.rmxResetScroll).toBe('manual')
    expect(anchor.dataset.rmxResetFocus).toBe('manual')
    anchor.click()
    expect(clicked).toHaveBeenCalledOnce()
    root!.render(<Link href="/students" prefetch="viewport">Students</Link>)
    root!.flush()
    expect(container.querySelector('a')).toBe(anchor)
    expect(anchor.dataset.rmxPrefetch).toBe('viewport')
    expect(anchor.hasAttribute('data-rmx-target')).toBe(false)
    expect(anchor.hasAttribute('data-rmx-reset-focus')).toBe(false)
  })

  it('omits prefetch for disabled, external and document-navigation links', () => {
    const container = mount(<>
      <Link href="/disabled" disabled prefetch="intent" frameTarget="results">Disabled</Link>
      <Link href="https://example.com" setup={{ external: true }} prefetch="viewport">External</Link>
      <NavLink href="/document" documentNavigation prefetch="intent">Document</NavLink>
      <NavLink href="/disabled" disabled prefetch="intent" frameTarget="results">Disabled navigation</NavLink>
    </>)
    const anchors = [...container.querySelectorAll('a')]
    expect(anchors.every(anchor => !anchor.hasAttribute('data-rmx-prefetch'))).toBe(true)
    expect(anchors[0]!.hasAttribute('href')).toBe(false)
    expect(anchors[0]!.hasAttribute('data-rmx-target')).toBe(false)
    expect(anchors[1]!.target).toBe('_blank')
    expect(anchors[2]!.hasAttribute('data-rmx-document')).toBe(true)
    expect(anchors[3]!.hasAttribute('data-rmx-target')).toBe(false)
  })

  it('retains native submit validation and submitter values with frame form options', () => {
    const values: FormDataEntryValue[][] = []
    const container = mount(<Form action="/save" method="post" encType="multipart/form-data"
      frameTarget="profile" resetFocus="manual" history="replace" name="profile"
      mix={on<HTMLFormElement, 'submit'>('submit', event => {
        event.preventDefault()
        values.push([...new FormData(event.currentTarget, event.submitter).values()])
      })}>
      <input name="displayName" required />
      <Button setup={{ type: 'submit' }} name="intent" value="save">Save</Button>
    </Form>)
    const form = container.querySelector('form')!
    const button = container.querySelector('button')!
    expect(form.getAttribute('action')).toBe('/save')
    expect(form.method).toBe('post')
    expect(form.enctype).toBe('multipart/form-data')
    expect(form.dataset.rmxTarget).toBe('profile')
    expect(form.dataset.rmxResetFocus).toBe('manual')
    form.requestSubmit(button)
    expect(values).toEqual([])
    form.querySelector('input')!.value = 'Ada'
    form.requestSubmit(button)
    expect(values).toEqual([['Ada', 'save']])
  })

  it('updates custom-event mixin callbacks and releases native listeners', () => {
    const first = vi.fn(), latest = vi.fn()
    const container = mount(<div mix={collectionAction(first)} />)
    const node = container.firstElementChild!
    root!.render(<div mix={collectionAction(latest)} />)
    root!.flush()
    node.dispatchEvent(new CustomEvent('collectionaction', { detail: { key: 'edit' } }))
    expect(first).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledExactlyOnceWith('edit')
    root!.dispose()
    node.dispatchEvent(new CustomEvent('collectionaction', { detail: { key: 'removed' } }))
    expect(latest).toHaveBeenCalledOnce()
  })

  it('server-renders boolean accessibility attributes and propagates a CSP nonce', async () => {
    function Example(_handle: Handle) {
      return () => <section mix={css({ color: 'red' })}>
        <Button disabled loading>Save</Button>
        <NavLink href="/courses" active prefetch="intent">Courses</NavLink>
      </section>
    }
    const html = await renderToString(<Example />, { nonce: 'request-specific-nonce' })
    const container = document.createElement('div')
    container.innerHTML = html
    expect(container.querySelector('style')?.getAttribute('nonce')).toBe('request-specific-nonce')
    expect(container.querySelector('button')?.getAttribute('aria-busy')).toBe('true')
    expect(container.querySelector('a')?.getAttribute('aria-current')).toBe('page')
    expect(container.querySelector('a')?.dataset.rmxPrefetch).toBe('intent')
  })
})
