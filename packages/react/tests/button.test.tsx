import { StrictMode, act, createRef, type ReactNode } from 'react'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Button, ButtonGroup } from '../src/button.js'

const roots: Root[] = []

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
})

afterEach(async () => {
  await act(() => {
    for (const root of roots.splice(0)) root.unmount()
  })
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

async function mount(node: ReactNode) {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  roots.push(root)
  const render = (next: ReactNode) => act(() => root.render(<StrictMode>{next}</StrictMode>))
  await render(node)
  return { container, render }
}

it('renders a native button with defaults, forwarded attributes, and click handling without custom elements', async () => {
  const onClick = vi.fn()
  const onKeyDown = vi.fn()
  const ref = createRef<HTMLElement>()
  const { container } = await mount(
    <Button
      ref={ref}
      id="save-btn"
      data-testid="save-action"
      aria-label="Save draft"
      popoverTarget="help-popover"
      name="intent"
      value="save"
      form="editor"
      title="Save"
      className="extra"
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      Save
    </Button>,
  )

  expect(container.querySelector('um-button')).toBeNull()
  const button = container.querySelector<HTMLButtonElement>('button.btn')!
  expect(button).toBeInstanceOf(HTMLButtonElement)
  expect(ref.current).toBe(button)
  expect(button.type).toBe('button')
  expect(button.id).toBe('save-btn')
  expect(button.dataset.testid).toBe('save-action')
  expect(button.dataset.variant).toBe('solid')
  expect(button.dataset.color).toBe('default')
  expect(button.dataset.size).toBe('md')
  expect(button.getAttribute('aria-label')).toBe('Save draft')
  expect(button.getAttribute('popovertarget')).toBe('help-popover')
  expect(button.name).toBe('intent')
  expect(button.value).toBe('save')
  expect(button.getAttribute('form')).toBe('editor')
  expect(button.title).toBe('Save')
  expect(button.classList.contains('extra')).toBe(true)

  await act(() => { button.click() })
  expect(onClick).toHaveBeenCalledOnce()

  await act(() => {
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  })
  expect(onKeyDown).toHaveBeenCalledOnce()
})

it('renders startContent/endContent and replaces the spinner side while loading', async () => {
  const onClick = vi.fn()
  const { container, render } = await mount(
    <Button
      startContent={<span data-slot="start">S</span>}
      endContent={<span data-slot="end">E</span>}
      onClick={onClick}
    >
      Submit
    </Button>,
  )

  const button = container.querySelector<HTMLButtonElement>('button.btn')!
  expect(button.querySelector('[data-slot="start"]')).not.toBeNull()
  expect(button.querySelector('[data-slot="end"]')).not.toBeNull()
  expect(button.querySelector('.btn-spinner')).toBeNull()

  await render(
    <Button
      loading
      startContent={<span data-slot="start">S</span>}
      endContent={<span data-slot="end">E</span>}
      onClick={onClick}
    >
      Submit
    </Button>,
  )
  expect(button.disabled).toBe(true)
  expect(button.getAttribute('aria-busy')).toBe('true')
  expect(button.dataset.loading).toBe('true')
  expect(button.querySelector('.btn-spinner')?.getAttribute('aria-hidden')).toBe('true')
  expect(button.querySelector('[data-slot="start"]')).toBeNull()
  expect(button.querySelector('[data-slot="end"]')).not.toBeNull()

  await act(() => { button.click() })
  expect(onClick).not.toHaveBeenCalled()

  await render(
    <Button
      loading
      spinnerPlacement="end"
      spinner={<span data-slot="custom-spinner">...</span>}
      startContent={<span data-slot="start">S</span>}
      endContent={<span data-slot="end">E</span>}
      onClick={onClick}
    >
      Submit
    </Button>,
  )
  expect(button.querySelector('[data-slot="start"]')).not.toBeNull()
  expect(button.querySelector('[data-slot="end"]')).toBeNull()
  expect(button.querySelector('[data-slot="custom-spinner"]')).not.toBeNull()
})

it('renders a native link when href is set and disables navigation/click when disabled or loading', async () => {
  const onClick = vi.fn()
  const { container, render } = await mount(
    <Button href="/docs" target="_blank" rel="noopener noreferrer" onClick={onClick}>
      Docs
    </Button>,
  )

  const link = container.querySelector<HTMLAnchorElement>('a.btn')!
  expect(link).toBeInstanceOf(HTMLAnchorElement)
  expect(link.getAttribute('href')).toBe('/docs')
  expect(link.target).toBe('_blank')
  expect(link.rel).toBe('noopener noreferrer')
  expect(link.hasAttribute('role')).toBe(false)
  expect(link.hasAttribute('aria-disabled')).toBe(false)

  await act(() => {
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.dispatchEvent(click)
  })
  expect(onClick).toHaveBeenCalledOnce()

  onClick.mockClear()
  await render(
    <Button href="/docs" disabled onClick={onClick}>
      Docs
    </Button>,
  )
  expect(link.hasAttribute('href')).toBe(false)
  expect(link.getAttribute('role')).toBe('link')
  expect(link.getAttribute('aria-disabled')).toBe('true')
  expect(link.tabIndex).toBe(-1)
  expect(link.dataset.disabled).toBe('true')
  await act(() => { link.click() })
  expect(onClick).not.toHaveBeenCalled()

  await render(
    <Button href="/docs" loading onClick={onClick}>
      Docs
    </Button>,
  )
  expect(link.hasAttribute('href')).toBe(false)
  expect(link.getAttribute('role')).toBe('link')
  expect(link.getAttribute('aria-disabled')).toBe('true')
  expect(link.getAttribute('aria-busy')).toBe('true')
  expect(link.dataset.loading).toBe('true')
  expect(link.tabIndex).toBe(-1)
  expect(link.dataset.disabled).toBe('true')
  await act(() => { link.click() })
  expect(onClick).not.toHaveBeenCalled()
})

it('triggers ripple only for primary pointer button when active and invokes caller onPointerDown', async () => {
  vi.useFakeTimers()
  try {
    const onPointerDown = vi.fn()
    const { container, render } = await mount(
      <Button onPointerDown={onPointerDown}>Press</Button>,
    )
    const button = container.querySelector<HTMLButtonElement>('button.btn')!
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({
      left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40, x: 0, y: 0, toJSON: () => {},
    })

    // Secondary button does not ripple, still calls caller handler
    await act(() => {
      button.dispatchEvent(new MouseEvent('pointerdown', { button: 2, clientX: 20, clientY: 20, bubbles: true }))
    })
    expect(onPointerDown).toHaveBeenCalledTimes(1)
    expect(button.querySelector('.ripple')).toBeNull()

    // Primary button triggers ripple and calls caller handler
    await act(() => {
      button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 20, clientY: 20, bubbles: true }))
    })
    expect(onPointerDown).toHaveBeenCalledTimes(2)
    expect(button.querySelector('.ripple')).not.toBeNull()
    vi.runAllTimers()
    expect(button.querySelector('.ripple')).toBeNull()

    // Guarded states do not spawn ripple
    for (const props of [
      { disableRipple: true },
      { disableAnimation: true },
      { disabled: true },
      { loading: true },
    ]) {
      await render(<Button {...props} onPointerDown={onPointerDown}>Press</Button>)
      await act(() => {
        button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 20, clientY: 20, bubbles: true }))
      })
      expect(button.querySelector('.ripple')).toBeNull()
    }
  } finally {
    vi.useRealTimers()
  }
})

it('ButtonGroup shares variant, color, size, radius, and disabled via context with child overrides winning', async () => {
  const { container, render } = await mount(
    <ButtonGroup aria-label="Text alignment" variant="bordered" color="primary" size="sm" radius="full" fullWidth>
      <Button>Left</Button>
      <Button variant="solid" color="danger" size="lg" radius="none">Center</Button>
      <Button disabled>Right</Button>
    </ButtonGroup>,
  )

  expect(container.querySelector('um-button-group')).toBeNull()
  const group = container.querySelector<HTMLDivElement>('.btn-group')!
  expect(group.getAttribute('role')).toBe('group')
  expect(group.getAttribute('aria-label')).toBe('Text alignment')
  expect(group.hasAttribute('data-full-width')).toBe(true)

  const [first, second, third] = group.querySelectorAll<HTMLButtonElement>('button.btn')
  expect([first!.dataset.variant, first!.dataset.color, first!.dataset.size, first!.dataset.radius]).toEqual([
    'bordered', 'primary', 'sm', 'full',
  ])
  expect(first!.disabled).toBe(false)

  expect([second!.dataset.variant, second!.dataset.color, second!.dataset.size, second!.dataset.radius]).toEqual([
    'solid', 'danger', 'lg', 'none',
  ])
  expect(third!.disabled).toBe(true)

  await render(
    <ButtonGroup aria-label="Text alignment" disabled>
      <Button>Left</Button>
      <Button href="/center">Center</Button>
    </ButtonGroup>,
  )
  expect(group.getAttribute('aria-disabled')).toBe('true')
  expect(group.querySelector<HTMLButtonElement>('button.btn')!.disabled).toBe(true)
  const link = group.querySelector<HTMLAnchorElement>('a.btn')!
  expect(link.hasAttribute('href')).toBe(false)
  expect(link.getAttribute('aria-disabled')).toBe('true')
})

it('hydrates server-rendered Button cleanly in StrictMode', async () => {
  const onClick = vi.fn()
  const onRecoverableError = vi.fn()
  const tree = (
    <StrictMode>
      <Button variant="flat" color="primary" onClick={onClick}>Hydrated</Button>
    </StrictMode>
  )
  const container = document.createElement('div')
  document.body.append(container)
  container.innerHTML = renderToString(tree)
  const ssrButton = container.querySelector<HTMLButtonElement>('button.btn')!
  expect(ssrButton).not.toBeNull()
  expect(ssrButton.dataset.variant).toBe('flat')

  await act(() => {
    roots.push(hydrateRoot(container, tree, { onRecoverableError }))
  })
  expect(onRecoverableError).not.toHaveBeenCalled()
  expect(container.querySelector('button.btn')).toBe(ssrButton)

  await act(() => { ssrButton.click() })
  expect(onClick).toHaveBeenCalledOnce()
})
