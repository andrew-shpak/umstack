import { createRoot, on } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EmptyState } from '../empty-state.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

describe('EmptyState', () => {
  it('labels the empty collection with its heading and description, keeping its icon decorative', () => {
    const container = mount(<EmptyState title="No students" description="Add a student to begin."
      icon={<svg viewBox="0 0 24 24"><path d="M2 12h20" /></svg>} />)
    const section = container.querySelector('section')!
    const title = container.querySelector('h3')!
    const description = container.querySelector('p')!
    expect(section.getAttribute('aria-labelledby')).toBe(title.id)
    expect(section.getAttribute('aria-describedby')).toBe(description.id)
    expect(title.textContent).toBe('No students')
    expect(description.textContent).toBe('Add a student to begin.')
    expect(container.querySelector('.empty-state-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(section.dataset.variant).toBe('framed')
    expect(section.dataset.size).toBe('default')
  })

  it('supports compact unframed headings, shadows, class names and disabled entrance motion', () => {
    const container = mount(<EmptyState
      setup={{ size: 'compact', variant: 'unframed', headingLevel: 2, shadow: 'sm', disableAnimation: true }}
      class="search-empty" title={<span>No matching courses</span>} />)
    const section = container.querySelector('section')!
    expect(section.dataset.size).toBe('compact')
    expect(section.dataset.variant).toBe('unframed')
    expect(section.dataset.shadow).toBe('sm')
    expect(section.hasAttribute('data-disable-animation')).toBe(true)
    expect(section.classList.contains('search-empty')).toBe(true)
    expect(container.querySelector('h2 span')!.textContent).toBe('No matching courses')
  })

  it('updates content and actions while preserving its accessible title identity', () => {
    const first = vi.fn()
    const second = vi.fn()
    const container = mount(<EmptyState title="No documents" description="Upload a document."
      action={<button type="button" mix={[on('click', first)]}>Upload</button>}>Drag files here</EmptyState>)
    const section = container.querySelector('section')!
    const titleId = section.getAttribute('aria-labelledby')
    container.querySelector('button')!.click()
    expect(first).toHaveBeenCalledOnce()
    expect(container.querySelector('.empty-state-actions')!.textContent).toBe('UploadDrag files here')

    root.render(<EmptyState title="Nothing matched" icon={<span>⌕</span>}
      action={<button type="button" mix={[on('click', second)]}>Clear filters</button>} />)
    root.flush()
    expect(section.getAttribute('aria-labelledby')).toBe(titleId)
    expect(section.getAttribute('aria-describedby')).toBeNull()
    expect(container.querySelector('p')).toBeNull()
    expect(container.querySelector('h3')!.textContent).toBe('Nothing matched')
    container.querySelector('button')!.click()
    expect(second).toHaveBeenCalledOnce()
    expect(first).toHaveBeenCalledOnce()

    root.render(<EmptyState title="No records" />)
    root.flush()
    expect(container.querySelector('.empty-state-icon')).toBeNull()
    expect(container.querySelector('.empty-state-actions')).toBeNull()
  })

  it('uses a distinct label for each instance and renders string content as text', () => {
    const text = '<img src=x onerror=alert(1)>'
    const container = mount(<div><EmptyState title={text} description={text} /><EmptyState title="No messages" /></div>)
    const sections = [...container.querySelectorAll('section')]
    expect(sections[0]!.getAttribute('aria-labelledby')).not.toBe(sections[1]!.getAttribute('aria-labelledby'))
    expect(container.querySelector('h3')!.textContent).toBe(text)
    expect(container.querySelector('p')!.textContent).toBe(text)
    expect(container.querySelector('img')).toBeNull()
  })
})
