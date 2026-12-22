import { afterEach, describe, expect, it, vi } from 'vitest'
import '../register.js'

afterEach(() => {
  document.body.replaceChildren()
})

async function flush() {
  await Promise.resolve()
  await Promise.resolve()
}

describe('Web layout and application custom elements', () => {
  it('preserves authored node identity, adopts late children, and survives reconnects on layout primitives', async () => {
    const stack = document.createElement('um-stack')
    const button = document.createElement('button')
    button.textContent = 'First'
    const clicks = vi.fn()
    button.addEventListener('click', clicks)
    stack.append(button)
    document.body.append(stack)

    const root = stack.querySelector<HTMLElement>('.layout-stack')!
    expect(root.dataset.direction).toBe('vertical')
    expect(root.firstElementChild).toBe(button)

    const late = document.createElement('span')
    late.textContent = 'Second'
    stack.append(late)
    await flush()
    expect([...root.children]).toEqual([button, late])

    stack.setAttribute('direction', 'horizontal')
    stack.setAttribute('gap', '12')
    stack.setAttribute('wrap', '')
    expect(root.dataset.direction).toBe('horizontal')
    expect(root.style.getPropertyValue('--stack-gap')).toBe('12px')
    expect(root.hasAttribute('data-wrap')).toBe(true)

    stack.removeAttribute('gap')
    stack.removeAttribute('wrap')
    expect(root.style.getPropertyValue('--stack-gap')).toBe('')
    expect(root.hasAttribute('data-wrap')).toBe(false)

    const movedParent = document.createElement('div')
    document.body.append(movedParent)
    movedParent.append(stack)
    expect(stack.querySelectorAll('.layout-stack')).toHaveLength(1)
    expect(stack.querySelector('.layout-stack')).toBe(root)
    expect([...root.children]).toEqual([button, late])
    button.click()
    expect(clicks).toHaveBeenCalledOnce()
  })

  it('toggles Grid auto-fit and Container flush/size attributes cleanly', () => {
    const grid = document.createElement('um-grid')
    grid.setAttribute('columns', '4')
    document.body.append(grid)
    const gridRoot = grid.querySelector<HTMLElement>('.layout-grid')!
    expect(gridRoot.style.getPropertyValue('--grid-columns')).toBe('4')
    expect(gridRoot.hasAttribute('data-auto-fit')).toBe(false)

    grid.setAttribute('min-item-width', '18rem')
    expect(gridRoot.hasAttribute('data-auto-fit')).toBe(true)
    expect(gridRoot.style.getPropertyValue('--grid-min')).toBe('18rem')

    grid.removeAttribute('min-item-width')
    expect(gridRoot.hasAttribute('data-auto-fit')).toBe(false)
    expect(gridRoot.style.getPropertyValue('--grid-min')).toBe('')

    const container = document.createElement('um-container')
    document.body.append(container)
    const containerRoot = container.querySelector<HTMLElement>('.layout-container')!
    expect(containerRoot.dataset.size).toBe('lg')
    container.setAttribute('flush', '')
    container.setAttribute('size', 'xl')
    expect(containerRoot.hasAttribute('data-flush')).toBe(true)
    expect(containerRoot.dataset.size).toBe('xl')
    container.removeAttribute('flush')
    container.setAttribute('size', 'invalid')
    expect(containerRoot.hasAttribute('data-flush')).toBe(false)
    expect(containerRoot.dataset.size).toBe('lg')
  })

  it('keeps ol.timeline owning real li.timeline-item children directly through adds, reorders, updates, and removals', async () => {
    const timeline = document.createElement('um-timeline')
    timeline.setAttribute('label', 'Deployment')
    const first = document.createElement('um-timeline-item')
    first.setAttribute('title', 'Build')
    const detail = document.createElement('strong')
    detail.textContent = 'Passed'
    first.append(detail)
    const second = document.createElement('um-timeline-item')
    second.setAttribute('title', 'Release')
    timeline.append(first, second)
    document.body.append(timeline)

    const list = timeline.querySelector('ol.timeline')!
    expect([...list.children].every(node => node.tagName === 'LI' && node.classList.contains('timeline-item'))).toBe(true)
    expect(first.hidden).toBe(true)
    expect(second.hidden).toBe(true)
    expect(list.children[0]!.querySelector('.timeline-content strong')).toBe(detail)

    // Dynamic child append into an existing item preserves node identity.
    const note = document.createElement('em')
    note.textContent = 'Ready'
    second.append(note)
    await flush()
    expect(list.children[1]!.querySelector('.timeline-content em')).toBe(note)

    // Reorder items and verify the list order tracks them without losing node identity.
    timeline.insertBefore(second, first)
    await flush()
    expect([...list.children].map(li => li.querySelector('.timeline-title')?.textContent)).toEqual(['Release', 'Build'])
    expect(list.children[1]!.querySelector('.timeline-content strong')).toBe(detail)

    // Remove an item and verify its li is removed.
    second.remove()
    await flush()
    expect(list.children).toHaveLength(1)
    expect(list.children[0]!.querySelector('.timeline-title')?.textContent).toBe('Build')
  })

  it('keeps dl.key-value owning div.key-value-item groups directly through updates and reconnects', async () => {
    const kv = document.createElement('um-key-value')
    const item = document.createElement('um-key-value-item')
    item.setAttribute('label', 'Instructor')
    const link = document.createElement('a')
    link.href = '/staff/ada'
    link.textContent = 'Ada'
    item.append(link)
    kv.append(item)
    document.body.append(kv)

    const dl = kv.querySelector<HTMLDListElement>('dl.key-value')!
    expect(dl.dataset.orientation).toBe('horizontal')
    expect([...dl.children].every(node => node.tagName === 'DIV' && node.classList.contains('key-value-item'))).toBe(true)
    expect(dl.querySelector('dd.key-value-value a')).toBe(link)

    item.setAttribute('label', 'Lead')
    expect(dl.querySelector('dt.key-value-label')?.textContent).toBe('Lead')

    const extra = document.createElement('um-key-value-item')
    extra.setAttribute('label', 'Room')
    extra.textContent = '301'
    kv.append(extra)
    await flush()
    expect([...dl.querySelectorAll('dt.key-value-label')].map(dt => dt.textContent)).toEqual(['Lead', 'Room'])

    kv.remove()
    document.body.append(kv)
    expect(kv.querySelectorAll('dl.key-value')).toHaveLength(1)
    expect(dl.querySelector('dd.key-value-value a')).toBe(link)
  })

  it('supports cancelable um-dismiss, named actions slot, and does not strand focus on a hidden close button', async () => {
    const banner = document.createElement('um-banner')
    banner.setAttribute('dismissible', '')
    const action = document.createElement('a')
    action.slot = 'actions'
    action.href = '/status'
    action.textContent = 'Status'
    banner.append('Scheduled update', action)
    document.body.append(banner)

    const root = banner.querySelector<HTMLElement>('.banner')!
    const close = banner.querySelector<HTMLButtonElement>('.banner-close')!
    expect(root.getAttribute('aria-label')).toBe('Announcement')
    expect(close.getAttribute('aria-label')).toBe('Dismiss')
    expect(close.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(banner.querySelector('.banner-actions a')).toBe(action)
    expect(banner.querySelector<HTMLElement>('.banner-actions')!.hidden).toBe(false)

    const prevent = vi.fn((event: Event) => event.preventDefault())
    banner.addEventListener('um-dismiss', prevent, { once: true })
    close.focus()
    close.click()
    expect(prevent).toHaveBeenCalledOnce()
    expect(root.hidden).toBe(false)
    expect(document.activeElement).toBe(close)

    const dismissed = vi.fn()
    banner.addEventListener('um-dismiss', dismissed)
    close.click()
    expect(dismissed).toHaveBeenCalledOnce()
    expect(root.hidden).toBe(true)
    expect(root.contains(document.activeElement)).toBe(false)
    expect(document.activeElement).not.toBe(close)

    // Subsequent clicks while hidden do not fire um-dismiss again.
    close.click()
    expect(dismissed).toHaveBeenCalledOnce()
  })

  it('blocks host click dispatch when um-floating-action is disabled and toggles extended mode cleanly', async () => {
    const fab = document.createElement('um-floating-action')
    fab.setAttribute('label', 'Create')
    fab.setAttribute('disabled', '')
    const icon = document.createElement('span')
    icon.slot = 'icon'
    icon.textContent = '+'
    fab.append(icon)
    document.body.append(fab)

    const button = fab.querySelector<HTMLButtonElement>('button.floating-action')!
    const clicks = vi.fn()
    fab.addEventListener('click', clicks)
    fab.click()
    button.click()
    expect(clicks).not.toHaveBeenCalled()

    fab.removeAttribute('disabled')
    button.click()
    expect(clicks).toHaveBeenCalledOnce()

    fab.setAttribute('extended', '')
    expect(button.hasAttribute('aria-label')).toBe(false)
    expect(button.querySelector('.floating-action-label')?.textContent).toBe('Create')
    expect(button.querySelector('.floating-action-icon span')).toBe(icon)

    fab.removeAttribute('extended')
    expect(button.getAttribute('aria-label')).toBe('Create')
    expect(button.querySelector('.floating-action-label')).toBeNull()

    // Reconnect restores disabled guard without duplicating buttons or listeners.
    fab.setAttribute('disabled', '')
    fab.remove()
    document.body.append(fab)
    expect(fab.querySelectorAll('button.floating-action')).toHaveLength(1)
    fab.click()
    expect(clicks).toHaveBeenCalledOnce()
  })

  it('preserves SidebarNavGroup user toggle state across title updates, late children, and reconnects', async () => {
    const nav = document.createElement('um-sidebar-nav')
    nav.setAttribute('label', 'Sections')
    const group = document.createElement('um-sidebar-nav-group')
    group.setAttribute('title', 'General')
    group.setAttribute('default-open', '')
    const first = document.createElement('um-nav-link')
    first.setAttribute('href', '/overview')
    first.textContent = 'Overview'
    group.append(first)
    nav.append(group)
    document.body.append(nav)

    const details = group.querySelector<HTMLDetailsElement>('details.sidebar-nav-group')!
    expect(details.open).toBe(true)

    details.open = false
    group.setAttribute('title', 'Course settings')
    expect(group.querySelector('summary.sidebar-nav-title')?.textContent).toBe('Course settings')
    expect(details.open).toBe(false)

    const second = document.createElement('um-nav-link')
    second.setAttribute('href', '/members')
    second.textContent = 'Members'
    group.append(second)
    await flush()
    expect([...group.querySelectorAll('.sidebar-nav-items > um-nav-link')]).toEqual([first, second])
    expect(details.open).toBe(false)

    nav.remove()
    document.body.append(nav)
    expect(nav.querySelectorAll('nav.sidebar-nav')).toHaveLength(1)
    expect(group.querySelectorAll('details.sidebar-nav-group')).toHaveLength(1)
    expect(details.open).toBe(false)
  })
})
