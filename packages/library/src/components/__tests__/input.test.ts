import { describe, it, expect, vi } from 'vitest'
import { Input } from '../input'

function createMockHandle() {
  return { update: vi.fn() } as any
}

describe('Input', () => {
  it('applies default setup values', () => {
    let handle = createMockHandle()
    let render = Input(handle)
    let vnode = render({})

    expect(vnode.props.class).toBe('input-wrapper')
    expect(vnode.props['data-label-placement']).toBe('inside')
  })

  it('applies custom setup values', () => {
    let handle = createMockHandle()
    let render = Input(handle, { variant: 'bordered', color: 'primary', size: 'lg' })
    let vnode = render({})

    expect(vnode.props['data-variant']).toBe('bordered')
    expect(vnode.props['data-color']).toBe('primary')
    expect(vnode.props['data-size']).toBe('lg')
  })

  it('merges custom class', () => {
    let handle = createMockHandle()
    let render = Input(handle)
    let vnode = render({ class: 'custom' })

    expect(vnode.props.class).toBe('input-wrapper custom')
  })

  it('renders label outside when labelPlacement is outside', () => {
    let handle = createMockHandle()
    let render = Input(handle, { labelPlacement: 'outside' })
    let vnode = render({ label: 'Email' })

    // First child should be the label (outside placement)
    let children = vnode.props.children
    let labelEl = children[0]
    expect(labelEl).not.toBeNull()
    expect(labelEl.props.class).toBe('input-label')
    expect(labelEl.props.children).toBe('Email')
  })

  it('renders label inside the field wrapper when placement is inside', () => {
    let handle = createMockHandle()
    let render = Input(handle, { labelPlacement: 'inside' })
    let vnode = render({ label: 'Name' })

    // First child should be false (label not rendered outside), second is main wrapper
    let children = vnode.props.children
    let outsideLabel = children[0]
    expect(outsideLabel).toBeFalsy()
  })

  it('sets disabled data attribute', () => {
    let handle = createMockHandle()
    let render = Input(handle)
    let vnode = render({ disabled: true })

    expect(vnode.props['data-disabled']).toBe('true')
  })

  it('sets required data attribute', () => {
    let handle = createMockHandle()
    let render = Input(handle)
    let vnode = render({ required: true })

    expect(vnode.props['data-required']).toBe('true')
  })

  it('sets invalid data attribute when errorMessage is provided', () => {
    let handle = createMockHandle()
    let render = Input(handle)
    let vnode = render({ errorMessage: 'Required field' })

    expect(vnode.props['data-invalid']).toBe('true')
  })

  it('sets radius data attribute', () => {
    let handle = createMockHandle()
    let render = Input(handle, { radius: 'full' })
    let vnode = render({})

    expect(vnode.props['data-radius']).toBe('full')
  })

  it('no label renders null for label slot', () => {
    let handle = createMockHandle()
    let render = Input(handle, { labelPlacement: 'outside' })
    let vnode = render({})

    let children = vnode.props.children
    let outsideLabel = children[0]
    expect(outsideLabel).toBeNull()
  })

  it('applies input type from setup', () => {
    let handle = createMockHandle()
    let render = Input(handle, { type: 'email' })
    let vnode = render({})

    // Navigate to the input element through wrapper > main > field > inner > input
    let mainWrapper = vnode.props.children[1]
    let fieldWrapper = mainWrapper.props.children[0]
    let innerWrapper = fieldWrapper.props.children[1]
    let inputEl = innerWrapper.props.children[1]

    expect(inputEl.props.type).toBe('email')
  })
})
