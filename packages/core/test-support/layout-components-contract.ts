import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

export interface LayoutHarness {
  flush(): void | Promise<void>
  destroy(): void | Promise<void>
}
export interface LayoutCallbacks {
  onDismiss: () => void
  onAction: () => void
}

/**
 * Mount this composition with the adapter's own components:
 *
 * Stack direction=horizontal gap=8 align=center justify=between wrap, with any child
 * Grid columns=3 gap="2rem", and a second Grid minItemWidth=240
 * Container size=md
 * AspectRatio ratio="4 / 3" around an img
 * Timeline label="Course history" with two TimelineItems:
 *   title=Created time="1 September" dateTime=2026-09-01, content "Draft saved"
 *   title=Review color=primary current
 * KeyValue divided orientation=vertical with a KeyValueItem label=Credits, content "5"
 * Banner label="Maintenance" color=warning dismissible closeLabel="Hide notice" onDismiss, content "Offline tonight"
 * FloatingAction label="Add course" extended placement=bottom-start, click handler onAction, icon "+"
 * FloatingAction label="Archive" disabled, icon "x"
 * SidebarNav label="Course sections" with SidebarNavGroup title=Settings defaultOpen, containing a NavLink href=/roles active
 */
export function layoutComponentsContract(
  name: string,
  mount: (host: HTMLElement, callbacks: LayoutCallbacks) => LayoutHarness | Promise<LayoutHarness>,
) {
  describe(`${name} layout and application components`, () => {
    let host: HTMLElement
    let app: LayoutHarness
    const onDismiss = vi.fn()
    const onAction = vi.fn()
    const get = <T extends HTMLElement = HTMLElement>(selector: string) => {
      const node = host.querySelector<T>(selector)
      if (!node) throw new Error(`${name} did not render ${selector}`)
      return node
    }
    beforeEach(async () => {
      onDismiss.mockClear()
      onAction.mockClear()
      host = document.createElement('div')
      document.body.append(host)
      app = await mount(host, { onDismiss, onAction })
      await app.flush()
    })
    afterEach(async () => {
      await app.destroy()
      document.body.replaceChildren()
    })

    it('maps layout props to the shared CSS contract', () => {
      const stack = get('.layout-stack')
      expect(stack.dataset).toMatchObject({ direction: 'horizontal', align: 'center', justify: 'between' })
      expect(stack.hasAttribute('data-wrap')).toBe(true)
      expect(stack.style.getPropertyValue('--stack-gap')).toBe('8px')
      const [fixed, fluid] = host.querySelectorAll<HTMLElement>('.layout-grid')
      expect(fixed!.style.getPropertyValue('--grid-columns')).toBe('3')
      expect(fixed!.style.getPropertyValue('--grid-gap')).toBe('2rem')
      expect(fixed!.hasAttribute('data-auto-fit')).toBe(false)
      expect(fluid!.hasAttribute('data-auto-fit')).toBe(true)
      expect(fluid!.style.getPropertyValue('--grid-min')).toBe('240px')
      expect(get('.layout-container').dataset.size).toBe('md')
      expect(get('.aspect-ratio').style.getPropertyValue('--aspect-ratio')).toBe('4 / 3')
      expect(get('.aspect-ratio > img')).toBeInstanceOf(HTMLImageElement)
    })

    it('exposes the timeline as a named ordered list with one current step', () => {
      const list = get('ol.timeline')
      expect(list.getAttribute('aria-label')).toBe('Course history')
      // Safari drops list semantics from unstyled lists without an explicit role.
      expect(list.getAttribute('role')).toBe('list')
      const items = list.querySelectorAll<HTMLElement>('li.timeline-item')
      expect([...items].map(item => item.querySelector('.timeline-title')?.textContent)).toEqual(['Created', 'Review'])
      expect(items[0]!.querySelector('time')?.getAttribute('datetime')).toBe('2026-09-01')
      expect(items[0]!.querySelector('.timeline-content')?.textContent?.trim()).toBe('Draft saved')
      expect(items[0]!.hasAttribute('aria-current')).toBe(false)
      expect(items[1]!.getAttribute('aria-current')).toBe('step')
      expect(items[1]!.dataset.color).toBe('primary')
      expect(items[1]!.querySelector('time')).toBeNull()
      expect(items[1]!.querySelector('.timeline-marker')?.getAttribute('aria-hidden')).toBe('true')
    })

    it('associates each value with its term', () => {
      const list = get('dl.key-value')
      expect(list.dataset.orientation).toBe('vertical')
      expect(list.hasAttribute('data-divided')).toBe(true)
      const label = get('.key-value-item > dt.key-value-label')
      expect(label.textContent).toBe('Credits')
      expect(label.nextElementSibling?.matches('dd.key-value-value')).toBe(true)
      expect(label.nextElementSibling?.textContent?.trim()).toBe('5')
    })

    it('dismisses a named banner once through its native close button', async () => {
      const banner = get('.banner')
      expect(banner.getAttribute('role')).toBe('region')
      expect(banner.getAttribute('aria-label')).toBe('Maintenance')
      expect(banner.dataset.color).toBe('warning')
      expect(get('.banner-content').textContent?.trim()).toBe('Offline tonight')
      const close = get<HTMLButtonElement>('.banner-close')
      expect(close.type).toBe('button')
      expect(close.getAttribute('aria-label')).toBe('Hide notice')
      close.click()
      await app.flush()
      expect(onDismiss).toHaveBeenCalledOnce()
      expect(host.querySelector('.banner:not([hidden])')).toBeNull()
    })

    it('uses named native buttons for floating actions', async () => {
      const [add, archive] = host.querySelectorAll<HTMLButtonElement>('button.floating-action')
      expect(add!.type).toBe('button')
      expect(add!.dataset.placement).toBe('bottom-start')
      expect(add!.hasAttribute('data-extended')).toBe(true)
      expect(add!.querySelector('.floating-action-icon')?.getAttribute('aria-hidden')).toBe('true')
      expect(add!.querySelector('.floating-action-label')?.textContent).toBe('Add course')
      expect(add!.hasAttribute('aria-label')).toBe(false)
      expect(archive!.getAttribute('aria-label')).toBe('Archive')
      expect(archive!.disabled).toBe(true)
      add!.click()
      archive!.click()
      await app.flush()
      expect(onAction).toHaveBeenCalledOnce()
    })

    it('groups navigation links in a native disclosure inside a named landmark', () => {
      const nav = get('nav.sidebar-nav')
      expect(nav.getAttribute('aria-label')).toBe('Course sections')
      const group = nav.querySelector<HTMLDetailsElement>('details.sidebar-nav-group')!
      expect(group.open).toBe(true)
      expect(group.querySelector('summary.sidebar-nav-title')?.textContent).toBe('Settings')
      expect(group.querySelector('.sidebar-nav-items a.nav-link')?.getAttribute('aria-current')).toBe('page')
    })
  })
}
