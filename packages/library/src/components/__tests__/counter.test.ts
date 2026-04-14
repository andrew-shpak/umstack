import { describe, it, expect, vi } from 'vitest'
import { Counter } from '../counter'

function createMockHandle() {
  return { update: vi.fn() } as any
}

describe('Counter', () => {
  it('defaults to count=0 and step=1', () => {
    let handle = createMockHandle()
    let render = Counter(handle, {})
    let vnode = render()

    let children = vnode.props.children
    let span = children[0]
    expect(span.props.children).toBe(0)
  })

  it('respects initial and step props', () => {
    let handle = createMockHandle()
    let render = Counter(handle, { initial: 10, step: 5 })
    let vnode = render()

    let children = vnode.props.children
    let span = children[0]
    expect(span.props.children).toBe(10)
  })

  it('increments by step and calls handle.update', () => {
    let handle = createMockHandle()
    let render = Counter(handle, { initial: 0, step: 3 })

    let vnode = render()
    let children = vnode.props.children
    let incrementButton = children[1]
    let clickHandler = incrementButton.props.mix[0].args[1]

    clickHandler()
    expect(handle.update).toHaveBeenCalledTimes(1)

    let vnode2 = render()
    let span2 = vnode2.props.children[0]
    expect(span2.props.children).toBe(3)
  })

  it('decrements by step and calls handle.update', () => {
    let handle = createMockHandle()
    let render = Counter(handle, { initial: 10, step: 2 })

    let vnode = render()
    let children = vnode.props.children
    let decrementButton = children[2]
    let clickHandler = decrementButton.props.mix[0].args[1]

    clickHandler()
    expect(handle.update).toHaveBeenCalledTimes(1)

    let vnode2 = render()
    let span2 = vnode2.props.children[0]
    expect(span2.props.children).toBe(8)
  })
})
