import { describe, it, expect, vi } from 'vitest'
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../modal'

function createMockHandle(id = 'test') {
  let contextStore = new Map<any, any>()
  return {
    id,
    update: vi.fn(),
    queueTask: vi.fn((fn: () => void) => fn()),
    context: {
      set: vi.fn((value: any) => contextStore.set('self', value)),
      get: vi.fn((key: any) => contextStore.get('self')),
    },
  } as any
}

describe('Modal', () => {
  it('applies default setup values', () => {
    let handle = createMockHandle()
    let render = Modal(handle)
    let vnode = render({ children: null })

    expect(vnode.type).toBe('dialog')
    expect(vnode.props['data-size']).toBe('md')
    expect(vnode.props['data-radius']).toBe('lg')
    expect(vnode.props['data-placement']).toBe('auto')
    expect(vnode.props['data-shadow']).toBe('lg')
    expect(vnode.props['data-backdrop']).toBe('opaque')
    expect(vnode.props['data-scroll-behavior']).toBe('normal')
    expect(vnode.props['data-dismissable']).toBe('true')
  })

  it('applies custom setup values', () => {
    let handle = createMockHandle()
    let render = Modal(handle, {
      size: 'lg',
      radius: 'sm',
      placement: 'top',
      shadow: 'none',
      backdrop: 'blur',
      scrollBehavior: 'inside',
    })
    let vnode = render({ children: null })

    expect(vnode.props['data-size']).toBe('lg')
    expect(vnode.props['data-radius']).toBe('sm')
    expect(vnode.props['data-placement']).toBe('top')
    expect(vnode.props['data-shadow']).toBe('none')
    expect(vnode.props['data-backdrop']).toBe('blur')
    expect(vnode.props['data-scroll-behavior']).toBe('inside')
  })

  it('sets aria attributes', () => {
    let handle = createMockHandle('dialog-1')
    let render = Modal(handle)
    let vnode = render({ children: null })

    expect(vnode.props.role).toBe('dialog')
    expect(vnode.props['aria-modal']).toBe('true')
    expect(vnode.props['aria-labelledby']).toBe('dialog-1-header')
    expect(vnode.props['aria-describedby']).toBe('dialog-1-body')
  })

  it('renders close button by default', () => {
    let handle = createMockHandle()
    let render = Modal(handle)
    let vnode = render({ children: null })

    let closeBtn = vnode.props.children[0]
    expect(closeBtn.props['aria-label']).toBe('Close')
    expect(closeBtn.props.class).toBe('modal-close-btn')
  })

  it('hides close button when configured', () => {
    let handle = createMockHandle()
    let render = Modal(handle, { hideCloseButton: true })
    let vnode = render({ children: null })

    let closeBtn = vnode.props.children[0]
    expect(closeBtn).toBe(false)
    expect(vnode.props['data-has-close-button']).toBe('false')
  })

  it('merges custom class', () => {
    let handle = createMockHandle()
    let render = Modal(handle)
    let vnode = render({ class: 'my-modal', children: null })

    expect(vnode.props.class).toBe('modal my-modal')
  })

  it('calls queueTask when open changes', () => {
    let handle = createMockHandle()
    let render = Modal(handle)

    render({ open: true, children: null })
    expect(handle.queueTask).toHaveBeenCalledTimes(1)

    // Same value should not queue again
    render({ open: true, children: null })
    expect(handle.queueTask).toHaveBeenCalledTimes(1)

    render({ open: false, children: null })
    expect(handle.queueTask).toHaveBeenCalledTimes(2)
  })

  it('sets context with header and body IDs', () => {
    let handle = createMockHandle('m1')
    Modal(handle)

    expect(handle.context.set).toHaveBeenCalledWith({
      headerId: 'm1-header',
      bodyId: 'm1-body',
    })
  })

  it('applies disableAnimation attribute', () => {
    let handle = createMockHandle()
    let render = Modal(handle, { disableAnimation: true })
    let vnode = render({ children: null })

    expect(vnode.props['data-disable-animation']).toBe('')
  })
})

describe('ModalHeader', () => {
  it('renders as header element', () => {
    let handle = createMockHandle()
    let render = ModalHeader(handle)
    let vnode = render({ id: 'h1', children: 'Title' })

    expect(vnode.type).toBe('header')
    expect(vnode.props.id).toBe('h1')
    expect(vnode.props.class).toBe('modal-header')
    expect(vnode.props.children).toBe('Title')
  })

  it('merges custom class', () => {
    let handle = createMockHandle()
    let render = ModalHeader(handle)
    let vnode = render({ id: 'h1', class: 'custom', children: 'Title' })

    expect(vnode.props.class).toBe('modal-header custom')
  })
})

describe('ModalBody', () => {
  it('renders as div element', () => {
    let handle = createMockHandle()
    let render = ModalBody(handle)
    let vnode = render({ id: 'b1', children: 'Content' })

    expect(vnode.type).toBe('div')
    expect(vnode.props.id).toBe('b1')
    expect(vnode.props.class).toBe('modal-body')
    expect(vnode.props.children).toBe('Content')
  })
})

describe('ModalFooter', () => {
  it('renders as footer element', () => {
    let handle = createMockHandle()
    let render = ModalFooter(handle)
    let vnode = render({ children: 'Actions' })

    expect(vnode.type).toBe('footer')
    expect(vnode.props.class).toBe('modal-footer')
    expect(vnode.props.children).toBe('Actions')
  })
})
