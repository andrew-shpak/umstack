import { afterEach, describe, expect, it, vi } from 'vitest'
import { bindStepper } from '../stepper.js'
import type { StepperOptions } from '../stepper.js'

afterEach(() => document.body.replaceChildren())

interface StepFixture {
  value: string
  title: string
  disabled?: boolean
  error?: boolean
  completed?: boolean
  description?: string
  errorMessage?: string
  customLabel?: string
  icon?: boolean
}

function makeItem(step: StepFixture): HTMLLIElement {
  const item = document.createElement('li')
  item.className = 'stepper-item'
  item.dataset.value = step.value
  if (step.disabled) item.dataset.itemDisabled = 'true'
  if (step.error) item.dataset.errorProp = 'true'
  if (step.completed !== undefined) item.dataset.completedProp = String(step.completed)

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'stepper-trigger'
  if (step.customLabel) {
    button.dataset.label = step.customLabel
    button.setAttribute('aria-label', step.customLabel)
  }

  const number = document.createElement('span')
  number.className = 'stepper-number'
  const check = document.createElement('span')
  check.className = 'stepper-check'
  const errorIcon = document.createElement('span')
  errorIcon.className = 'stepper-error-icon'
  const pulse = document.createElement('span')
  pulse.className = 'stepper-pulse'
  const caption = document.createElement('span')
  caption.className = 'stepper-caption'
  const title = document.createElement('span')
  title.className = 'stepper-title'
  title.textContent = step.title

  button.append(number, check, errorIcon, pulse, caption, title)
  if (step.icon) {
    const icon = document.createElement('span')
    icon.className = 'stepper-icon'
    button.append(icon)
  }
  item.append(button)

  if (step.description) {
    const desc = document.createElement('p')
    desc.className = 'stepper-description'
    desc.id = `desc-${step.value}`
    desc.textContent = step.description
    item.append(desc)
  }
  if (step.errorMessage) {
    const err = document.createElement('p')
    err.className = 'stepper-error-message'
    err.id = `err-${step.value}`
    err.textContent = step.errorMessage
    item.append(err)
  }
  return item
}

function mount(steps: StepFixture[], initial: StepperOptions = {}) {
  const root = document.createElement('nav')
  root.className = 'stepper'
  const list = document.createElement('ol')
  for (const step of steps) list.append(makeItem(step))
  root.append(list)
  document.body.append(root)

  let options = initial
  const binding = bindStepper(root, () => options)
  const item = (value: string) => root.querySelector<HTMLLIElement>(`.stepper-item[data-value="${value}"]`)!
  const trigger = (value: string) => item(value).querySelector<HTMLButtonElement>('.stepper-trigger')!
  const key = (target: HTMLElement, value: string, extra: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, ...extra })
    target.dispatchEvent(event)
    return event
  }
  return {
    root,
    list,
    binding,
    item,
    trigger,
    key,
    update(next: StepperOptions) {
      options = next
      binding.sync()
    },
  }
}

describe('bindStepper', () => {
  it('initializes from defaultActiveStep or falls back to the first enabled step and emits only on change', () => {
    const onChange = vi.fn()
    const view = mount([
      { value: 'locked', title: 'Locked', disabled: true },
      { value: 'account', title: 'Account', description: 'Basic details', customLabel: 'Custom account label' },
      { value: 'billing', title: 'Billing' },
    ], { defaultActiveStep: 'locked', onActiveStepChange: onChange })

    expect(view.item('account').dataset.current).toBe('true')
    expect(view.trigger('account').getAttribute('aria-current')).toBe('step')
    expect(view.trigger('account').getAttribute('aria-label')).toBe('Custom account label')
    expect(view.trigger('account').getAttribute('aria-describedby')).toBe('desc-account')
    expect(view.trigger('account').tabIndex).toBe(0)
    expect(view.trigger('locked').disabled).toBe(true)
    expect(view.trigger('locked').getAttribute('aria-disabled')).toBe('true')
    expect(view.trigger('locked').tabIndex).toBe(-1)
    expect(view.trigger('billing').getAttribute('aria-label')).toBe('Step 3: Billing')

    view.trigger('account').click()
    view.trigger('locked').click()
    expect(onChange).not.toHaveBeenCalled()

    view.trigger('billing').click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith('billing')
    expect(view.item('billing').dataset.current).toBe('true')
    expect(view.item('account').dataset.completed).toBe('true')
    view.binding.dispose()
  })

  it('keeps controlled activeStep intact until the owner updates options', () => {
    const onChange = vi.fn()
    const view = mount([
      { value: 'one', title: 'One' },
      { value: 'two', title: 'Two' },
    ], { activeStep: 'one', onActiveStepChange: onChange })

    view.trigger('two').click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith('two')
    expect(view.item('one').dataset.current).toBe('true')
    expect(view.item('two').dataset.current).toBe('false')

    view.update({ activeStep: 'two', onActiveStepChange: onChange })
    expect(view.item('two').dataset.current).toBe('true')
    expect(view.item('one').dataset.completed).toBe('true')
    view.binding.dispose()
  })

  it('computes completed, error, custom icon, pulse, and aria-describedby precedence', () => {
    const view = mount([
      { value: 'one', title: 'One', completed: false, icon: true },
      { value: 'two', title: 'Two', description: 'Help', errorMessage: 'Missing field' },
      { value: 'three', title: 'Three', completed: true },
    ], { activeStep: 'two', error: true })

    expect(view.item('one').dataset.completed).toBe('false')
    expect(view.item('one').querySelector<HTMLElement>('.stepper-number')!.hidden).toBe(true)
    expect(view.item('one').querySelector<HTMLElement>('.stepper-icon')!.hidden).toBe(false)

    expect(view.item('two').dataset.error).toBe('true')
    expect(view.item('two').dataset.completed).toBe('false')
    expect(view.item('two').querySelector<HTMLElement>('.stepper-error-icon')!.hidden).toBe(false)
    expect(view.item('two').querySelector<HTMLElement>('.stepper-pulse')!.hidden).toBe(true)
    expect(view.item('two').querySelector<HTMLElement>('.stepper-error-message')!.hidden).toBe(false)
    expect(view.trigger('two').getAttribute('aria-describedby')).toBe('desc-two err-two')

    expect(view.item('three').dataset.completed).toBe('true')
    expect(view.item('three').querySelector<HTMLElement>('.stepper-check')!.hidden).toBe(false)

    view.update({ activeStep: 'two', error: false })
    expect(view.item('two').dataset.error).toBe('false')
    expect(view.item('two').querySelector<HTMLElement>('.stepper-pulse')!.hidden).toBe(false)
    expect(view.item('two').querySelector<HTMLElement>('.stepper-error-message')!.hidden).toBe(true)
    expect(view.trigger('two').getAttribute('aria-describedby')).toBe('desc-two')
    view.binding.dispose()
  })

  it('navigates enabled steps across horizontal LTR, RTL, vertical, Home/End, and respects modifiers and cancellation', () => {
    const view = mount([
      { value: 'first', title: 'First' },
      { value: 'skip', title: 'Skip', disabled: true },
      { value: 'middle', title: 'Middle' },
      { value: 'last', title: 'Last' },
    ], { defaultActiveStep: 'first' })

    view.trigger('first').focus()
    expect(view.key(view.trigger('first'), 'ArrowRight', { ctrlKey: true }).defaultPrevented).toBe(false)
    expect(view.item('first').dataset.current).toBe('true')

    view.trigger('first').addEventListener('keydown', event => event.preventDefault(), { once: true })
    view.key(view.trigger('first'), 'ArrowRight')
    expect(view.item('first').dataset.current).toBe('true')

    expect(view.key(view.trigger('first'), 'ArrowRight').defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(view.trigger('middle'))
    expect(view.item('middle').dataset.current).toBe('true')

    view.key(view.trigger('middle'), 'End')
    expect(document.activeElement).toBe(view.trigger('last'))
    view.key(view.trigger('last'), 'ArrowRight')
    expect(document.activeElement).toBe(view.trigger('first'))

    view.root.style.direction = 'rtl'
    view.key(view.trigger('first'), 'ArrowLeft')
    expect(document.activeElement).toBe(view.trigger('middle'))
    view.key(view.trigger('middle'), 'ArrowRight')
    expect(document.activeElement).toBe(view.trigger('first'))

    view.update({ defaultActiveStep: 'first', orientation: 'vertical' })
    expect(view.key(view.trigger('first'), 'ArrowRight').defaultPrevented).toBe(false)
    view.key(view.trigger('first'), 'ArrowDown')
    expect(document.activeElement).toBe(view.trigger('middle'))
    view.key(view.trigger('middle'), 'ArrowUp')
    expect(document.activeElement).toBe(view.trigger('first'))
    view.key(view.trigger('first'), 'Home')
    expect(document.activeElement).toBe(view.trigger('first'))
    view.binding.dispose()
  })

  it('isolates nested steppers, handles group disabled state, observes dynamic mutations, and cleans up on dispose', async () => {
    const outerChange = vi.fn()
    const innerChange = vi.fn()
    const outer = mount([
      { value: 'outer-1', title: 'Outer 1' },
      { value: 'outer-2', title: 'Outer 2' },
    ], { defaultActiveStep: 'outer-1', onActiveStepChange: outerChange })

    const innerRoot = document.createElement('nav')
    innerRoot.className = 'stepper'
    const innerList = document.createElement('ol')
    innerList.append(makeItem({ value: 'inner-1', title: 'Inner 1' }), makeItem({ value: 'inner-2', title: 'Inner 2' }))
    innerRoot.append(innerList)
    outer.item('outer-1').append(innerRoot)
    const innerBinding = bindStepper(innerRoot, () => ({ defaultActiveStep: 'inner-1', onActiveStepChange: innerChange }))

    innerRoot.querySelector<HTMLButtonElement>('[data-value="inner-2"] .stepper-trigger')!.click()
    expect(innerChange).toHaveBeenCalledExactlyOnceWith('inner-2')
    expect(outerChange).not.toHaveBeenCalled()
    expect(outer.item('outer-1').dataset.current).toBe('true')

    outer.list.append(makeItem({ value: 'outer-3', title: 'Outer 3' }))
    await Promise.resolve()
    expect(outer.item('outer-3').querySelector('.stepper-number')!.textContent).toBe('3')
    expect(outer.item('outer-3').querySelector('.stepper-caption')!.textContent).toBe('Step 3')

    outer.update({ disabled: true, onActiveStepChange: outerChange })
    expect(outer.trigger('outer-1').disabled).toBe(true)
    expect(outer.trigger('outer-1').tabIndex).toBe(-1)
    outer.trigger('outer-2').click()
    expect(outerChange).not.toHaveBeenCalled()

    outer.update({ disabled: false, onActiveStepChange: outerChange })
    outer.binding.dispose()
    innerBinding.dispose()
    outer.trigger('outer-2').click()
    expect(outerChange).not.toHaveBeenCalled()
  })
})
