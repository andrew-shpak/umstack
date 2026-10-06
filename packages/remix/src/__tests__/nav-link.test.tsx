import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NavLink } from '../nav-link.js'

let root: ReturnType<typeof createRoot>
afterEach(() => {
  root?.dispose()
  document.body.replaceChildren()
})

function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}

describe('NavLink', () => {
  it('marks only the explicit active destination as the current page', () => {
    const container = mount(<nav aria-label="Main">
      <NavLink href="/courses" active>Courses</NavLink>
      <NavLink href="/courses">Another courses entry</NavLink>
    </nav>)
    const [active, inactive] = container.querySelectorAll<HTMLAnchorElement>('a')
    expect(active!.getAttribute('aria-current')).toBe('page')
    expect(active!.dataset.active).toBe('true')
    expect(active!.getAttribute('href')).toBe('/courses')
    expect(inactive!.hasAttribute('aria-current')).toBe(false)
    expect(inactive!.hasAttribute('data-active')).toBe(false)
  })

  it('preserves semantic icon, start, label and end content without flattening nodes', () => {
    const container = mount(<NavLink href="/courses" icon={<svg><title>Decorative course icon</title></svg>}
      startContent={<span>New</span>} endContent={<strong>12</strong>} class="custom" title="View courses">
      <em>Courses</em>
    </NavLink>)
    const anchor = container.querySelector('a')!
    expect(anchor.classList.contains('custom')).toBe(true)
    expect(anchor.title).toBe('View courses')
    expect(anchor.querySelector('.nav-link-icon')!.getAttribute('aria-hidden')).toBe('true')
    expect(anchor.querySelector('.nav-link-start span')!.textContent).toBe('New')
    expect(anchor.querySelector('.nav-link-label em')!.textContent).toBe('Courses')
    expect(anchor.querySelector('.nav-link-end strong')!.textContent).toBe('12')
  })

  it('blocks disabled pointer and keyboard activation including clicks from nested labels', () => {
    const click = vi.fn()
    const ancestor = vi.fn()
    const container = mount(<NavLink href="/courses" disabled onClick={click}><strong>Courses</strong></NavLink>)
    container.addEventListener('click', ancestor)
    const anchor = container.querySelector('a')!
    expect(anchor.hasAttribute('href')).toBe(false)
    expect(anchor.getAttribute('aria-disabled')).toBe('true')
    expect(anchor.tabIndex).toBe(-1)
    for (const type of ['click', 'auxclick']) {
      const event = new MouseEvent(type, { bubbles: true, cancelable: true })
      anchor.querySelector('strong')!.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    for (const key of ['Enter', ' ']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      anchor.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    expect(click).not.toHaveBeenCalled()
    expect(ancestor).not.toHaveBeenCalled()
  })

  it('uses the latest destination, active state and callback when enabled after rerender', () => {
    const first = vi.fn()
    const latest = vi.fn((event: MouseEvent) => event.preventDefault())
    const container = mount(<NavLink href="/old" active disabled onClick={first}>Old</NavLink>)
    const anchor = container.querySelector('a')!
    root.render(<NavLink href="/new" onClick={latest}>Current</NavLink>)
    root.flush()
    anchor.click()
    expect(container.querySelector('a')).toBe(anchor)
    expect(anchor.getAttribute('href')).toBe('/new')
    expect(anchor.hasAttribute('aria-disabled')).toBe(false)
    expect(anchor.hasAttribute('aria-current')).toBe(false)
    expect(anchor.hasAttribute('tabindex')).toBe(false)
    expect(anchor.querySelector('.nav-link-label')!.textContent).toBe('Current')
    expect(first).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledOnce()
    expect(latest.mock.calls[0]![0].target).toBe(anchor)
  })

  it('forwards an explicit accessible label and animation opt-out', () => {
    const container = mount(<NavLink href="/courses" ariaLabel="Course overview"
      setup={{ size: 'lg', disableAnimation: true }}>Courses</NavLink>)
    const anchor = container.querySelector('a')!
    expect(anchor.getAttribute('aria-label')).toBe('Course overview')
    expect(anchor.dataset.size).toBe('lg')
    expect(anchor.hasAttribute('data-disable-animation')).toBe(true)
  })

  it('releases event listeners when the component is disposed', () => {
    const click = vi.fn()
    const container = mount(<NavLink onClick={click}>Courses</NavLink>)
    const anchor = container.querySelector('a')!
    root.dispose()
    anchor.click()
    expect(click).not.toHaveBeenCalled()
  })
})
