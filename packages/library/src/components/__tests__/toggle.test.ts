import { describe, it, expect, vi } from 'vitest'
import { Toggle } from '../toggle'

function createMockHandle() {
  return { update: vi.fn() } as any
}

describe('Toggle', () => {
  it('defaults to inactive (Off)', () => {
    let handle = createMockHandle()
    let render = Toggle(handle, {})
    let vnode = render()

    expect(vnode.props.children).toBe('Off')
  })

  it('respects defaultActive prop', () => {
    let handle = createMockHandle()
    let render = Toggle(handle, { defaultActive: true })
    let vnode = render()

    expect(vnode.props.children).toBe('On')
  })

  it('toggles state and calls handle.update on click', () => {
    let handle = createMockHandle()
    let render = Toggle(handle, {})

    let vnode = render()
    expect(vnode.props.children).toBe('Off')

    let clickHandler = vnode.props.mix[0].args[1]
    clickHandler()

    expect(handle.update).toHaveBeenCalledTimes(1)

    let vnode2 = render()
    expect(vnode2.props.children).toBe('On')
  })

  it('calls onToggle callback with new state', () => {
    let handle = createMockHandle()
    let onToggle = vi.fn()
    let render = Toggle(handle, { onToggle })

    let vnode = render()
    let clickHandler = vnode.props.mix[0].args[1]

    clickHandler()
    expect(onToggle).toHaveBeenCalledWith(true)

    clickHandler()
    expect(onToggle).toHaveBeenCalledWith(false)
  })
})
