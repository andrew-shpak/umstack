import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PaginationOptions } from '../src/pagination.js'

export interface PaginationTestProps extends PaginationOptions {
  onPageChange?: (page: number) => void
  class?: string
  style?: string
  dir?: 'ltr' | 'rtl'
}
export interface PaginationTestView {
  container: HTMLElement
  update: (props: Partial<PaginationTestProps>) => Promise<void>
  flush: () => Promise<void>
  destroy: () => void | Promise<void>
}

/** Run the same user-visible contract against each adapter's actual renderer. */
export function paginationContract(adapter: string, mount: (props: PaginationTestProps) => Promise<PaginationTestView>) {
  describe(`${adapter} Pagination runtime`, () => {
    let view: PaginationTestView
    afterEach(async () => { await view?.destroy(); document.body.replaceChildren() })
    const setup = async (props: PaginationTestProps) => { view = await mount(props); return view }
    const current = () => view.container.querySelector<HTMLButtonElement>('[aria-current="page"]')
    const button = (value: string | number) => view.container.querySelector<HTMLButtonElement>(`button[data-control="${value}"]`)!
    const click = async (value: string | number) => { button(value).click(); await view.flush() }
    const key = async (key: string, options: KeyboardEventInit = {}) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options })
      ;(document.activeElement === document.body ? view.container.querySelector('nav')! : document.activeElement!).dispatchEvent(event)
      await view.flush()
      return event
    }

    it('keeps uncontrolled selection through prop changes and uses current callbacks', async () => {
      const first = vi.fn(), second = vi.fn()
      await setup({ total: 20, defaultPage: 5, showControls: true, onPageChange: first })
      await click('next')
      expect(current()?.textContent?.trim()).toBe('6')
      expect(first).toHaveBeenCalledExactlyOnceWith(6)
      await view.update({ defaultPage: 1, onPageChange: second })
      await click('next')
      expect(current()?.textContent?.trim()).toBe('7')
      expect(second).toHaveBeenCalledExactlyOnceWith(7)
      expect(first).toHaveBeenCalledOnce()
      await view.update({ total: 3 })
      expect(current()?.textContent?.trim()).toBe('3')
      expect(second).toHaveBeenCalledOnce()
    })

    it('requests controlled changes once and waits for the parent to accept', async () => {
      const change = vi.fn()
      await setup({ total: 20, page: 5, showControls: true, onPageChange: change })
      await click('next')
      expect(change).toHaveBeenCalledExactlyOnceWith(6)
      expect(current()?.textContent?.trim()).toBe('5')
      await view.update({ page: 6 })
      expect(current()?.textContent?.trim()).toBe('6')
      expect(change).toHaveBeenCalledOnce()
    })

    it('moves focus with arrows, Home and End, including inherited RTL', async () => {
      await setup({ total: 20, defaultPage: 5, style: 'direction: rtl' })
      current()!.focus()
      expect((await key('ArrowRight')).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(button(4))
      await key('ArrowLeft')
      expect(document.activeElement).toBe(button(5))
      await key('End')
      expect(document.activeElement).toBe(button(20))
      await key('Home')
      expect(document.activeElement).toBe(button(1))
    })

    it('ignores unrelated and modified keyboard shortcuts', async () => {
      const change = vi.fn()
      await setup({ total: 20, onPageChange: change })
      current()!.focus()
      for (const [name, options] of [['ArrowDown', {}], ['End', { ctrlKey: true }], ['Home', { metaKey: true }], ['ArrowRight', { altKey: true }]] as const) {
        expect((await key(name, options)).defaultPrevented).toBe(false)
      }
      expect(change).not.toHaveBeenCalled()
    })

    it('keeps disabled controls inert but reflects programmatic page changes', async () => {
      const change = vi.fn()
      await setup({ total: 20, page: 5, disabled: true, showControls: true, onPageChange: change })
      for (const node of view.container.querySelectorAll<HTMLButtonElement>('button')) expect(node.disabled).toBe(true)
      await click('next')
      expect((await key('End')).defaultPrevented).toBe(false)
      await view.update({ page: 8 })
      expect(current()?.textContent?.trim()).toBe('8')
      expect(change).not.toHaveBeenCalled()
    })

    it('wraps compact controls and retains usable focus at a disabled boundary', async () => {
      await setup({ total: 3, compact: true, loop: true })
      expect(current()).toBeNull()
      button('previous').focus()
      await click('previous')
      expect(view.container.querySelector('[aria-live]')?.textContent?.trim()).toBe('3 / 3')
      expect(document.activeElement).toBe(button('previous'))
      await click('next')
      expect(view.container.querySelector('[aria-live]')?.textContent?.trim()).toBe('1 / 3')
      await view.update({ loop: false })
      expect(button('previous').disabled).toBe(true)
      expect(document.activeElement).toBe(button('next'))
      await key('End')
      expect(button('next').disabled).toBe(true)
      expect(document.activeElement).toBe(button('previous'))
    })

    it('supports custom ellipsis jumps and clamps them even when controls loop', async () => {
      await setup({ total: 100, defaultPage: 50, dotsJump: 10, loop: true })
      await click('start-ellipsis')
      expect(current()?.textContent?.trim()).toBe('40')
      await view.update({ dotsJump: 200 })
      await click('end-ellipsis')
      expect(current()?.textContent?.trim()).toBe('100')
      await click('start-ellipsis')
      expect(current()?.textContent?.trim()).toBe('1')
    })

    it('does not notify for the current page or a bounded keyboard request', async () => {
      const change = vi.fn()
      await setup({ total: 5, showControls: true, onPageChange: change })
      await click(1)
      button(1).focus()
      await key('ArrowLeft')
      await key('Home')
      expect(change).not.toHaveBeenCalled()
      expect(button('previous').disabled).toBe(true)
    })

    it('updates window sizes and recovers focus when a focused page is removed', async () => {
      await setup({ total: 100, page: 50 })
      current()!.focus()
      await view.update({ total: 3 })
      expect(current()).toBe(button(3))
      expect(document.activeElement).toBe(button(3))
      await view.update({ total: 100, page: 50, siblings: 0, boundaries: 0 })
      expect(view.container.querySelectorAll('button')).toHaveLength(1)
      expect(document.activeElement).toBe(button(50))
      const outside = document.createElement('button')
      document.body.append(outside)
      outside.focus()
      await view.update({ page: 20 })
      expect(document.activeElement).toBe(outside)
    })

    it('normalizes invalid counts and pages without emitting changes', async () => {
      const change = vi.fn()
      await setup({ total: Infinity, page: NaN, showControls: true, onPageChange: change })
      expect(current()).toBe(button(1))
      expect(button('next').disabled).toBe(true)
      await view.update({ total: 4.8, page: 99 })
      expect(current()).toBe(button(4))
      expect(change).not.toHaveBeenCalled()
    })

    it('forwards navigation attributes and supports current custom labels and classes', async () => {
      await setup({ total: 5, showControls: true, class: 'consumer', label: 'Invoices', size: 'lg', color: 'success', radius: 'full',
        classNames: { base: 'base', item: 'item', next: 'forward' }, getItemAriaLabel: (_, page) => `Go to ${page}` })
      const nav = view.container.querySelector('nav')!
      expect(nav.getAttribute('aria-label')).toBe('Invoices')
      expect(nav.classList.contains('consumer')).toBe(true)
      expect(nav.classList.contains('base')).toBe(true)
      expect(nav.dataset).toMatchObject({ size: 'lg', color: 'success', radius: 'full' })
      expect(button('next').classList.contains('forward')).toBe(true)
      expect(button(2).classList.contains('item')).toBe(true)
      expect(button(2).getAttribute('aria-label')).toBe('Go to 2')
      await view.update({ getItemAriaLabel: (_, page) => `Сторінка ${page}` })
      expect(button(2).getAttribute('aria-label')).toBe('Сторінка 2')
    })

    it('never submits an ancestor form', async () => {
      await setup({ total: 5, showControls: true })
      const form = document.createElement('form')
      view.container.replaceWith(form)
      form.append(view.container)
      const submit = vi.fn((event: Event) => event.preventDefault())
      form.addEventListener('submit', submit)
      for (const node of view.container.querySelectorAll<HTMLButtonElement>('button')) expect(node.type).toBe('button')
      await click('next')
      expect(submit).not.toHaveBeenCalled()
    })
  })
}
