import { describe, it, expect, vi } from 'vitest'
import { Button, ButtonGroup } from '../button'

function createMockHandle() {
  return { update: vi.fn() } as any
}

describe('Button', () => {
  it('applies default setup values', () => {
    let handle = createMockHandle()
    let render = Button(handle)
    let vnode = render({ children: 'Click' })

    expect(vnode.props['data-variant']).toBe('flat')
    expect(vnode.props['data-color']).toBe('default')
    expect(vnode.props['data-size']).toBe('md')
    expect(vnode.props.type).toBe('button')
    expect(vnode.props.class).toBe('btn')
  })

  it('uses custom setup values', () => {
    let handle = createMockHandle()
    let render = Button(handle, { variant: 'solid', color: 'primary', size: 'lg' })
    let vnode = render({ children: 'Save' })

    expect(vnode.props['data-variant']).toBe('solid')
    expect(vnode.props['data-color']).toBe('primary')
    expect(vnode.props['data-size']).toBe('lg')
  })

  it('merges custom class with btn', () => {
    let handle = createMockHandle()
    let render = Button(handle)
    let vnode = render({ class: 'my-btn', children: 'Click' })

    expect(vnode.props.class).toBe('btn my-btn')
  })

  it('renders as anchor when href is provided', () => {
    let handle = createMockHandle()
    let render = Button(handle)
    let vnode = render({ href: '/about', children: 'About' })

    expect(vnode.type).toBe('a')
    expect(vnode.props.href).toBe('/about')
  })

  it('sets disabled state on button', () => {
    let handle = createMockHandle()
    let render = Button(handle)
    let vnode = render({ disabled: true, children: 'Click' })

    expect(vnode.props.disabled).toBe(true)
    expect(vnode.props['data-disabled']).toBe('true')
  })

  it('disables when loading', () => {
    let handle = createMockHandle()
    let render = Button(handle)
    let vnode = render({ loading: true, children: 'Save' })

    expect(vnode.props.disabled).toBe(true)
    expect(vnode.props['data-loading']).toBe('true')
    expect(vnode.props['aria-busy']).toBe(true)
  })

  it('sets href to undefined on anchor when disabled', () => {
    let handle = createMockHandle()
    let render = Button(handle)
    let vnode = render({ href: '/about', disabled: true, children: 'About' })

    expect(vnode.type).toBe('a')
    expect(vnode.props.href).toBeUndefined()
    expect(vnode.props['aria-disabled']).toBe(true)
    expect(vnode.props.tabIndex).toBe(-1)
  })

  it('applies button type from setup', () => {
    let handle = createMockHandle()
    let render = Button(handle, { type: 'submit' })
    let vnode = render({ children: 'Submit' })

    expect(vnode.props.type).toBe('submit')
  })

  it('applies fullWidth data attribute', () => {
    let handle = createMockHandle()
    let render = Button(handle, { fullWidth: true })
    let vnode = render({ children: 'Wide' })

    expect(vnode.props['data-full-width']).toBe('')
  })

  it('applies iconOnly data attribute', () => {
    let handle = createMockHandle()
    let render = Button(handle, { iconOnly: true })
    let vnode = render({ children: 'X' })

    expect(vnode.props['data-icon-only']).toBe('')
  })

  it('applies radius override', () => {
    let handle = createMockHandle()
    let render = Button(handle, { radius: 'full' })
    let vnode = render({ children: 'Pill' })

    expect(vnode.props['data-radius']).toBe('full')
  })

  it('applies disableAnimation attribute', () => {
    let handle = createMockHandle()
    let render = Button(handle, { disableAnimation: true })
    let vnode = render({ children: 'Static' })

    expect(vnode.props['data-disable-animation']).toBe('')
  })

  it('passes name, value, and form props', () => {
    let handle = createMockHandle()
    let render = Button(handle)
    let vnode = render({ name: 'action', value: 'delete', form: 'my-form', children: 'Delete' })

    expect(vnode.props.name).toBe('action')
    expect(vnode.props.value).toBe('delete')
    expect(vnode.props.form).toBe('my-form')
  })
})

describe('ButtonGroup', () => {
  it('renders with group role', () => {
    let handle = createMockHandle()
    let render = ButtonGroup(handle)
    let vnode = render({ children: null })

    expect(vnode.props.role).toBe('group')
    expect(vnode.props.class).toBe('btn-group')
  })

  it('applies setup data attributes', () => {
    let handle = createMockHandle()
    let render = ButtonGroup(handle, { variant: 'solid', color: 'primary', size: 'sm' })
    let vnode = render({ children: null })

    expect(vnode.props['data-variant']).toBe('solid')
    expect(vnode.props['data-color']).toBe('primary')
    expect(vnode.props['data-size']).toBe('sm')
  })
})
