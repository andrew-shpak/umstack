import { StrictMode, act, createRef, useState, type ReactNode } from 'react'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Input } from '../src/input.js'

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

function typeInto(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  setter.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

it('renders native input markup without custom elements, forwards refs/attrs, and integrates with FormData and reset', async () => {
  const wrapperRef = createRef<HTMLElement>()
  const inputRef = createRef<HTMLInputElement>()
  const onFocus = vi.fn()
  const { container } = await mount(
    <form>
      <Input
        ref={wrapperRef}
        inputRef={inputRef}
        className="custom-wrapper"
        label="Work email"
        name="email"
        type="email"
        autocomplete="email"
        defaultValue="ada@example.com"
        description="Use your company address"
        aria-describedby="ext-help"
        data-testid="email-field"
        inputMode="email"
        startContent={<span data-slot="start">@</span>}
        endContent={<span data-slot="end">.com</span>}
        onFocus={onFocus}
      />
    </form>,
  )

  expect(container.querySelector('um-input')).toBeNull()
  const wrapper = container.querySelector<HTMLDivElement>('.input-wrapper')!
  const input = container.querySelector<HTMLInputElement>('input.input')!
  const label = container.querySelector<HTMLLabelElement>('label.input-label')!

  expect(wrapperRef.current).toBe(wrapper)
  expect(inputRef.current).toBe(input)
  expect(wrapper.classList.contains('custom-wrapper')).toBe(true)
  expect(wrapper.dataset.labelPlacement).toBe('outside')
  expect(label.htmlFor).toBe(input.id)
  expect(input.type).toBe('email')
  expect(input.autocomplete).toBe('email')
  expect(input.dataset.testid).toBe('email-field')
  expect(input.inputMode).toBe('email')
  expect(input.getAttribute('aria-describedby')).toContain('ext-help')
  expect(input.getAttribute('aria-describedby')).toContain(`${input.id}-helper`)
  expect(wrapper.querySelector('[data-slot="start"]')).not.toBeNull()
  expect(wrapper.querySelector('[data-slot="end"]')).not.toBeNull()

  const form = container.querySelector('form')!
  expect(new FormData(form).get('email')).toBe('ada@example.com')

  await act(() => { input.focus() })
  expect(onFocus).toHaveBeenCalledOnce()

  await act(() => { typeInto(input, 'grace@example.com') })
  expect(new FormData(form).get('email')).toBe('grace@example.com')

  await act(() => { form.reset() })
  expect(input.value).toBe('ada@example.com')
  expect(new FormData(form).get('email')).toBe('ada@example.com')
})

it('treats value as controlled, restores rejected changes, and emits no read-only warning when onValueChange is omitted', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  const rejected = vi.fn()
  const { container, render } = await mount(<Input label="Code" value="FIXED" />)

  const input = container.querySelector<HTMLInputElement>('input.input')!
  expect(input.value).toBe('FIXED')
  expect(errorSpy).not.toHaveBeenCalled()

  await act(() => { typeInto(input, 'CHANGED') })
  expect(input.value).toBe('FIXED')

  await render(<Input label="Code" value="FIXED" onValueChange={rejected} />)
  await act(() => { typeInto(input, 'OTHER') })
  expect(rejected).toHaveBeenCalledExactlyOnceWith('OTHER')
  expect(input.value).toBe('FIXED')

  rejected.mockClear()
  await act(() => { container.querySelector<HTMLButtonElement>('.input-clear-btn')!.click() })
  expect(rejected).toHaveBeenCalledExactlyOnceWith('')
  expect(input.value).toBe('FIXED')
})

it('clears through the native value setter once, refocuses, and then calls onClear', async () => {
  const order: string[] = []
  const onChange = vi.fn(() => order.push('onChange'))
  const onValueChange = vi.fn((value: string) => order.push(`onValueChange:${value}`))
  const onClear = vi.fn(() => order.push(`onClear:${document.activeElement === input}`))

  const { container, render } = await mount(
    <Input
      label="Search"
      defaultValue="hello"
      clearLabel="Clear search"
      onChange={onChange}
      onValueChange={onValueChange}
      onClear={onClear}
    />,
  )

  const input = container.querySelector<HTMLInputElement>('input.input')!
  const clearBtn = container.querySelector<HTMLButtonElement>('.input-clear-btn')!
  expect(clearBtn.type).toBe('button')
  expect(clearBtn.getAttribute('aria-label')).toBe('Clear search')

  await act(() => { clearBtn.click() })
  expect(input.value).toBe('')
  expect(document.activeElement).toBe(input)
  expect(onChange).toHaveBeenCalledOnce()
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith('')
  expect(onClear).toHaveBeenCalledOnce()
  expect(order).toEqual(['onChange', 'onValueChange:', 'onClear:true'])

  // Clear button is hidden for noClear, disabled, and readOnly
  for (const state of [{ noClear: true }, { disabled: true }, { readOnly: true }]) {
    await render(<Input label="Search" defaultValue="hello" {...state} />)
    expect(container.querySelector('.input-clear-btn')).toBeNull()
  }
})

it('supports revealable password toggle with aria-pressed, custom label, focus/caret preservation, and disabled hiding', async () => {
  const { container, render } = await mount(
    <Input type="password" label="Password" defaultValue="s3cr3t!" revealable />,
  )

  const input = container.querySelector<HTMLInputElement>('input.input')!
  const revealBtn = container.querySelector<HTMLButtonElement>('.input-reveal-btn')!
  expect(input.type).toBe('password')
  expect(revealBtn.type).toBe('button')
  expect(revealBtn.getAttribute('aria-pressed')).toBe('false')
  expect(revealBtn.getAttribute('aria-label')).toBe('Show password')
  expect(revealBtn.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')

  input.focus()
  input.setSelectionRange(2, 5)
  await act(() => { revealBtn.click() })
  expect(input.type).toBe('text')
  expect(revealBtn.getAttribute('aria-pressed')).toBe('true')
  expect(document.activeElement).toBe(input)
  expect([input.selectionStart, input.selectionEnd]).toEqual([2, 5])

  input.setSelectionRange(1, 3)
  await act(() => { revealBtn.click() })
  expect(input.type).toBe('password')
  expect(revealBtn.getAttribute('aria-pressed')).toBe('false')
  expect(document.activeElement).toBe(input)
  expect([input.selectionStart, input.selectionEnd]).toEqual([1, 3])

  await render(
    <Input type="password" label="Password" defaultValue="s3cr3t!" revealable revealLabel="Toggle secret" readOnly />,
  )
  const readOnlyReveal = container.querySelector<HTMLButtonElement>('.input-reveal-btn')!
  expect(readOnlyReveal.getAttribute('aria-label')).toBe('Toggle secret')

  await render(<Input type="password" label="Password" defaultValue="s3cr3t!" revealable disabled />)
  expect(container.querySelector('.input-reveal-btn')).toBeNull()

  await render(<Input type="text" label="Name" defaultValue="Ada" revealable />)
  expect(container.querySelector('.input-reveal-btn')).toBeNull()
})

it('hydrates server-rendered Input cleanly in StrictMode', async () => {
  const onRecoverableError = vi.fn()
  function Demo() {
    const [value, setValue] = useState('initial')
    return <Input label="Title" value={value} onValueChange={setValue} />
  }
  const tree = <StrictMode><Demo /></StrictMode>
  const container = document.createElement('div')
  document.body.append(container)
  container.innerHTML = renderToString(tree)
  const ssrInput = container.querySelector<HTMLInputElement>('input.input')!
  expect(ssrInput).not.toBeNull()
  expect(ssrInput.value).toBe('initial')

  await act(() => {
    roots.push(hydrateRoot(container, tree, { onRecoverableError }))
  })
  expect(onRecoverableError).not.toHaveBeenCalled()
  expect(container.querySelector('input.input')).toBe(ssrInput)

  await act(() => { typeInto(ssrInput, 'updated') })
  expect(ssrInput.value).toBe('updated')
})
