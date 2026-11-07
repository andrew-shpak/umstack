import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Navbar, NavbarBrand, NavbarContent, NavbarItem, NavbarMenu, NavbarMenuToggle } from '../navbar.js'
import type { NavbarProps } from '../navbar.js'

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

function view(props: NavbarProps & { open?: boolean, onChange?: (open: boolean) => void,
  justify?: 'start' | 'center' | 'end', active?: boolean } = {}) {
  const { open, onChange, justify, active, ...navbar } = props
  return <Navbar {...navbar}>
    <NavbarBrand>Brand</NavbarBrand>
    <NavbarContent justify={justify}>
      <NavbarItem active={active}><a href="#a">A</a></NavbarItem>
    </NavbarContent>
    <NavbarMenuToggle menuId="main-menu" isOpen={open} onChange={onChange} />
    <NavbarMenu id="main-menu" isOpen={open}><a href="#m">Menu link</a></NavbarMenu>
  </Navbar>
}

describe('Navbar', () => {
  it('applies layout props on every render, not only on setup', () => {
    const container = mount(view())
    const header = container.querySelector<HTMLElement>('header.navbar')!
    expect(header.dataset.maxWidth).toBeUndefined()
    root.render(view({ maxWidth: 'lg', bordered: true, blurred: true, position: 'sticky', justify: 'end' }))
    root.flush()
    expect(header.dataset.maxWidth).toBe('lg')
    expect(header.hasAttribute('data-bordered')).toBe(true)
    expect(header.hasAttribute('data-blurred')).toBe(true)
    expect(header.dataset.position).toBe('sticky')
    expect(container.querySelector<HTMLElement>('.navbar-content')!.dataset.justify).toBe('end')
    root.render(view())
    root.flush()
    expect(header.hasAttribute('data-bordered')).toBe(false)
    expect(header.dataset.maxWidth).toBeUndefined()
  })

  it('exposes the collapsed menu state and controls relationship on the toggle', () => {
    const onChange = vi.fn()
    const container = mount(view({ open: false, onChange }))
    const toggle = container.querySelector<HTMLButtonElement>('.navbar-toggle')!
    const menu = container.querySelector<HTMLElement>('.navbar-menu')!
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.getAttribute('aria-controls')).toBe('main-menu')
    expect(menu.id).toBe('main-menu')
    expect(menu.hidden).toBe(true)
    toggle.click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true)
    root.render(view({ open: true, onChange }))
    root.flush()
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(menu.hidden).toBe(false)
    expect(menu.dataset.open).toBe('true')
  })

})
