import { render } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button, ButtonGroup, type ButtonGroupProps, type ButtonProps } from '../src/button.js'

const disposers: Array<() => void> = []

afterEach(() => {
  for (const dispose of disposers.splice(0).reverse()) dispose()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

function mount(view: () => unknown) {
  const container = document.createElement('div')
  document.body.append(container)
  disposers.push(render(view as () => never, container))
  return container
}

describe('Solid Button without @umstack/web', () => {
  it('renders a native button with default type="button" and supports form submit/reset', () => {
    expect(customElements.get('um-button')).toBeUndefined()
    const submit = vi.fn((event: Event) => event.preventDefault())
    let buttonRef: HTMLElement | undefined
    const container = mount(() => (
      <form onSubmit={submit}>
        <input name="title" value="Initial" />
        <Button ref={el => { buttonRef = el }}>Action</Button>
        <Button type="submit" name="intent" value="publish">Publish</Button>
        <Button type="reset">Reset</Button>
      </form>
    ))

    expect(container.querySelector('um-button')).toBeNull()
    const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('button.btn'))
    expect(buttons).toHaveLength(3)
    expect(buttonRef).toBe(buttons[0])
    expect(buttons[0]!.type).toBe('button')
    expect(buttons[0]!.dataset.variant).toBe('solid')
    expect(buttons[0]!.dataset.color).toBe('default')
    expect(buttons[0]!.dataset.size).toBe('md')

    buttons[0]!.click()
    expect(submit).not.toHaveBeenCalled()

    expect(buttons[1]!.type).toBe('submit')
    expect(buttons[1]!.name).toBe('intent')
    expect(buttons[1]!.value).toBe('publish')
    buttons[1]!.click()
    expect(submit).toHaveBeenCalledOnce()

    const field = container.querySelector<HTMLInputElement>('input[name="title"]')!
    field.value = 'Edited'
    buttons[2]!.click()
    expect(field.value).toBe('Initial')
  })

  it('blocks activation, submission, and click handlers when disabled or loading, and exposes aria-busy and spinner placement', () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const onClick = vi.fn()
    const onTupleClick = vi.fn()
    const [loading, setLoading] = createSignal(true)
    const [placement, setPlacement] = createSignal<'start' | 'end'>('start')

    const container = mount(() => (
      <form onSubmit={submit}>
        <Button type="submit" disabled onClick={[onTupleClick, 'payload']}>Disabled</Button>
        <Button
          type="submit"
          loading={loading()}
          spinnerPlacement={placement()}
          onClick={onClick}
        >
          Save
        </Button>
        <Button loading spinner={<span class="custom-spin" aria-hidden="true">*</span>} spinnerPlacement="end">
          Custom
        </Button>
      </form>
    ))

    const [disabledBtn, loadingBtn, customBtn] = Array.from(container.querySelectorAll<HTMLButtonElement>('button.btn'))
    expect(disabledBtn!.disabled).toBe(true)
    disabledBtn!.click()
    disabledBtn!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(onTupleClick).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()

    expect(loadingBtn!.disabled).toBe(true)
    expect(loadingBtn!.getAttribute('aria-busy')).toBe('true')
    expect(loadingBtn!.dataset.loading).toBe('true')
    const spinner = loadingBtn!.querySelector('.btn-spinner')
    expect(spinner).not.toBeNull()
    expect(spinner!.getAttribute('aria-hidden')).toBe('true')
    expect(loadingBtn!.firstElementChild).toBe(spinner)

    loadingBtn!.click()
    loadingBtn!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(onClick).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()

    setPlacement('end')
    flush()
    expect(loadingBtn!.lastElementChild).toBe(loadingBtn!.querySelector('.btn-spinner'))

    expect(customBtn!.querySelector('.btn-spinner')).toBeNull()
    expect(customBtn!.lastElementChild?.className).toBe('custom-spin')

    setLoading(false)
    flush()
    expect(loadingBtn!.disabled).toBe(false)
    expect(loadingBtn!.getAttribute('aria-busy')).toBeNull()
    expect(loadingBtn!.querySelector('.btn-spinner')).toBeNull()
    loadingBtn!.click()
    expect(onClick).toHaveBeenCalledOnce()

    // Tuple onClick works when enabled
    const enabledTuple = vi.fn()
    const tupleContainer = mount(() => <Button onClick={[enabledTuple, 'ok']}>Go</Button>)
    tupleContainer.querySelector<HTMLButtonElement>('button.btn')!.click()
    expect(enabledTuple).toHaveBeenCalledOnce()
    expect(enabledTuple.mock.calls[0]![0]).toBe('ok')
  })

  it('renders href as a real anchor and makes disabled/loading links non-navigable', () => {
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault())
    const [disabled, setDisabled] = createSignal(true)
    const [loading, setLoading] = createSignal(false)
    const container = mount(() => (
      <Button href="#docs" disabled={disabled()} loading={loading()} onClick={onClick}>Docs</Button>
    ))

    const link = container.querySelector<HTMLAnchorElement>('a.btn')
    expect(link).not.toBeNull()
    expect(container.querySelector('button')).toBeNull()
    expect(link!.hasAttribute('href')).toBe(false)
    expect(link!.getAttribute('aria-disabled')).toBe('true')
    expect(link!.dataset.disabled).toBe('true')
    expect(link!.tabIndex).toBe(-1)

    const blockedEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
    link!.dispatchEvent(blockedEvent)
    expect(blockedEvent.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()

    setDisabled(false)
    setLoading(true)
    flush()
    expect(link!.hasAttribute('href')).toBe(false)
    expect(link!.getAttribute('aria-busy')).toBe('true')
    expect(link!.getAttribute('aria-disabled')).toBe('true')
    link!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(onClick).not.toHaveBeenCalled()

    setLoading(false)
    flush()
    expect(link!.getAttribute('href')).toBe('#docs')
    expect(link!.getAttribute('aria-disabled')).toBeNull()
    expect(link!.getAttribute('aria-busy')).toBeNull()
    expect(link!.hasAttribute('tabindex')).toBe(false)

    link!.click()
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('forwards aria attributes on icon-only buttons and triggers ripple only on primary pointerdown when enabled', () => {
    const [props, setProps] = createSignal<ButtonProps>({
      iconOnly: true,
      'aria-label': 'Close dialog',
      'aria-describedby': 'close-hint',
    })
    const container = mount(() => <Button {...props()}>X</Button>)
    const button = container.querySelector<HTMLButtonElement>('button.btn')!
    expect(button.hasAttribute('data-icon-only')).toBe(true)
    expect(button.getAttribute('aria-label')).toBe('Close dialog')
    expect(button.getAttribute('aria-describedby')).toBe('close-hint')

    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({
      left: 0, top: 0, right: 80, bottom: 40, width: 80, height: 40, x: 0, y: 0, toJSON() { return {} },
    })

    // Non-primary pointer button does not create a ripple
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 2, clientX: 10, clientY: 10, bubbles: true }))
    expect(button.querySelector('.ripple')).toBeNull()

    // Primary pointer button creates a ripple
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10, bubbles: true }))
    expect(button.querySelectorAll('.ripple')).toHaveLength(1)
    button.querySelector('.ripple')!.remove()

    // disableRipple suppresses ripple
    setProps({ iconOnly: true, 'aria-label': 'Close dialog', disableRipple: true })
    flush()
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10, bubbles: true }))
    expect(button.querySelector('.ripple')).toBeNull()

    // disableAnimation suppresses ripple
    setProps({ iconOnly: true, 'aria-label': 'Close dialog', disableAnimation: true })
    flush()
    expect(button.hasAttribute('data-disable-animation')).toBe(true)
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 0, clientX: 10, clientY: 10, bubbles: true }))
    expect(button.querySelector('.ripple')).toBeNull()
  })

  it('ButtonGroup renders role="group" and passes reactive defaults that child props override', () => {
    expect(customElements.get('um-button-group')).toBeUndefined()
    const [groupProps, setGroupProps] = createSignal<ButtonGroupProps>({
      variant: 'bordered',
      color: 'primary',
      size: 'sm',
      disabled: false,
      fullWidth: true,
    })

    const container = mount(() => (
      <ButtonGroup {...groupProps()}>
        <Button>Inherited</Button>
        <Button variant="solid" color="danger" size="lg" disabled={false}>Overridden</Button>
      </ButtonGroup>
    ))

    expect(container.querySelector('um-button-group')).toBeNull()
    const group = container.querySelector<HTMLElement>('.btn-group')!
    expect(group.getAttribute('role')).toBe('group')
    expect(group.hasAttribute('data-full-width')).toBe(true)

    const [inherited, overridden] = Array.from(group.querySelectorAll<HTMLButtonElement>('button.btn'))
    expect(inherited!.dataset.variant).toBe('bordered')
    expect(inherited!.dataset.color).toBe('primary')
    expect(inherited!.dataset.size).toBe('sm')
    expect(inherited!.disabled).toBe(false)

    expect(overridden!.dataset.variant).toBe('solid')
    expect(overridden!.dataset.color).toBe('danger')
    expect(overridden!.dataset.size).toBe('lg')
    expect(overridden!.disabled).toBe(false)

    setGroupProps({ variant: 'flat', color: 'success', size: 'lg', disabled: true })
    flush()

    expect(inherited!.dataset.variant).toBe('flat')
    expect(inherited!.dataset.color).toBe('success')
    expect(inherited!.dataset.size).toBe('lg')
    expect(inherited!.disabled).toBe(true)

    // Child's own values still win when the group changes later
    expect(overridden!.dataset.variant).toBe('solid')
    expect(overridden!.dataset.color).toBe('danger')
    expect(overridden!.dataset.size).toBe('lg')
    // A child cannot opt out of a disabled group.
    expect(overridden!.disabled).toBe(true)
  })
})
