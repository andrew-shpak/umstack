import { render } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Input, type InputProps } from '../src/input.js'

const disposers: Array<() => void> = []

afterEach(() => {
  for (const dispose of disposers.splice(0).reverse()) dispose()
  document.body.replaceChildren()
  vi.useRealTimers()
})

function mount(initial: InputProps = {}) {
  const container = document.createElement('div')
  document.body.append(container)
  const [props, setProps] = createSignal(initial)
  disposers.push(render(() => <form><Input {...props()} /></form>, container))
  return {
    container,
    form: () => container.querySelector('form')!,
    wrapper: () => container.querySelector<HTMLElement>('.input-wrapper'),
    input: () => container.querySelector<HTMLInputElement>('input.input'),
    label: () => container.querySelector<HTMLLabelElement>('label.input-label'),
    clearBtn: () => container.querySelector<HTMLButtonElement>('.input-clear-btn'),
    helper: () => container.querySelector<HTMLElement>('.input-helper'),
    update(next: Partial<InputProps>) {
      setProps(prev => ({ ...prev, ...next }))
      flush()
    },
  }
}

describe('Solid Input without @umstack/web', () => {
  it('renders native input and label tied by id, merges aria-describedby, and sets aria-invalid and required', () => {
    expect(customElements.get('um-input')).toBeUndefined()
    const view = mount({
      label: 'Work email',
      description: 'We never share it.',
      'aria-describedby': 'external-note',
      required: true,
      variant: 'bordered',
      size: 'lg',
    })

    expect(view.container.querySelector('um-input')).toBeNull()
    const input = view.input()!
    const label = view.label()!
    const helper = view.helper()!

    expect(input).not.toBeNull()
    expect(label).not.toBeNull()
    expect(input.id).not.toBe('')
    expect(label.htmlFor).toBe(input.id)
    expect(input.required).toBe(true)
    expect(view.wrapper()!.dataset.required).toBe('true')
    expect(input.getAttribute('aria-invalid')).toBeNull()
    expect(input.getAttribute('aria-describedby')).toBe(`external-note ${helper.id}`)
    expect(helper.textContent).toBe('We never share it.')

    view.update({ errorMessage: 'Invalid email address' })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(view.wrapper()!.dataset.invalid).toBe('true')
    expect(view.helper()!.textContent).toBe('Invalid email address')
    expect(input.getAttribute('aria-describedby')).toBe(`external-note ${view.helper()!.id}`)

    // Inside label placement places label inside .input-field-wrapper
    view.update({ labelPlacement: 'inside' })
    expect(view.container.querySelector('.input-field-wrapper > label.input-label')).toBe(view.label())
  })

  it('enforces controlled value ownership on rejection and preserves uncontrolled values across updates', () => {
    const onControlledChange = vi.fn()
    const controlled = mount({
      label: 'Code',
      value: 'FIXED',
      onValueChange: onControlledChange,
    })

    const controlledInput = controlled.input()!
    expect(controlledInput.value).toBe('FIXED')
    controlledInput.value = 'MUTATED'
    controlledInput.dispatchEvent(new Event('input', { bubbles: true }))
    expect(onControlledChange).toHaveBeenCalledExactlyOnceWith('MUTATED')
    flush()
    expect(controlledInput.value).toBe('FIXED')

    // Accepted update
    controlled.update({ value: 'ACCEPTED' })
    expect(controlledInput.value).toBe('ACCEPTED')

    // Uncontrolled mode survives unrelated prop updates
    const onUncontrolledChange = vi.fn()
    const uncontrolled = mount({
      label: 'City',
      onValueChange: onUncontrolledChange,
    })
    const uncontrolledInput = uncontrolled.input()!
    uncontrolledInput.value = 'Kyiv'
    uncontrolledInput.dispatchEvent(new Event('input', { bubbles: true }))
    flush()
    expect(onUncontrolledChange).toHaveBeenCalledExactlyOnceWith('Kyiv')
    expect(uncontrolledInput.value).toBe('Kyiv')

    uncontrolled.update({ description: 'Capital city' })
    expect(uncontrolledInput.value).toBe('Kyiv')
  })

  it('keeps the caret in place when a controlled parent accepts an edit in the middle', () => {
    const container = document.createElement('div')
    document.body.append(container)
    const [value, setValue] = createSignal('abcd')
    disposers.push(render(() => <Input label="Code" value={value()} onValueChange={(next) => { setValue(next) }} />, container))
    const input = container.querySelector<HTMLInputElement>('input.input')!

    input.focus()
    input.value = 'abXcd'
    input.setSelectionRange(3, 3)
    input.dispatchEvent(new Event('input', { bubbles: true }))
    flush()

    expect(input.value).toBe('abXcd')
    expect(input.selectionStart).toBe(3)
  })

  it('hides clear button when empty, disabled, readonly, or not clearable, and clears with focus and single callbacks', () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const onValueChange = vi.fn()
    const onClear = vi.fn()

    const view = mount({
      label: 'Search',
      onValueChange,
      onClear,
    })
    view.form().addEventListener('submit', submit)

    // Hidden when empty
    expect(view.clearBtn()).toBeNull()

    // Appears when non-empty
    const input = view.input()!
    input.value = 'hello'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    flush()
    const clear = view.clearBtn()!
    expect(clear).not.toBeNull()
    expect(clear.type).toBe('button')

    // Hidden when disabled or readonly or clearable=false
    view.update({ disabled: true })
    expect(view.clearBtn()).toBeNull()
    view.update({ disabled: false, readonly: true })
    expect(view.clearBtn()).toBeNull()
    view.update({ readonly: false, clearable: false })
    expect(view.clearBtn()).toBeNull()

    // Re-enabled: click clears, focuses input, fires both callbacks once, does not submit
    view.update({ clearable: true })
    view.clearBtn()!.click()
    flush()
    expect(input.value).toBe('')
    expect(document.activeElement).toBe(input)
    expect(onClear).toHaveBeenCalledOnce()
    expect(onValueChange.mock.calls).toEqual([['hello'], ['']])
    expect(submit).not.toHaveBeenCalled()
    expect(view.clearBtn()).toBeNull()

    // Controlled input clear calls both callbacks once and restores DOM if parent rejects
    const controlledClear = vi.fn()
    const controlledChange = vi.fn()
    const controlled = mount({
      label: 'Locked',
      value: 'keep',
      onClear: controlledClear,
      onValueChange: controlledChange,
    })
    controlled.clearBtn()!.click()
    flush()
    expect(controlledClear).toHaveBeenCalledOnce()
    expect(controlledChange).toHaveBeenCalledExactlyOnceWith('')
    expect(document.activeElement).toBe(controlled.input())
    expect(controlled.input()!.value).toBe('keep')
  })

  it('integrates with native FormData, validation attributes, and form reset with cleanup', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const view = mount({
      name: 'quantity',
      type: 'number',
      min: '1',
      max: '10',
      step: '1',
      pattern: '[0-9]+',
      autocomplete: 'off',
      minlength: 1,
      maxlength: 3,
      defaultValue: '2',
    })

    const input = view.input()!
    expect(input.type).toBe('number')
    expect(input.min).toBe('1')
    expect(input.max).toBe('10')
    expect(input.step).toBe('1')
    expect(input.pattern).toBe('[0-9]+')
    expect(input.getAttribute('autocomplete')).toBe('off')
    expect(input.minLength).toBe(1)
    expect(input.maxLength).toBe(3)
    expect(new FormData(view.form()).get('quantity')).toBe('2')

    input.value = '7'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    flush()
    expect(new FormData(view.form()).get('quantity')).toBe('7')

    // Disabled excludes field from FormData; readonly keeps field but blocks edits
    view.update({ disabled: true })
    expect(new FormData(view.form()).has('quantity')).toBe(false)
    view.update({ disabled: false, readonly: true })
    expect(new FormData(view.form()).get('quantity')).toBe('7')
    input.value = '9'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(input.value).toBe('7')
    view.update({ readonly: false })

    // Cancelled reset keeps current value
    const prevent = (event: Event) => event.preventDefault()
    view.form().addEventListener('reset', prevent)
    view.form().reset()
    vi.runAllTimers()
    expect(input.value).toBe('7')

    // Accepted reset restores initial value
    view.form().removeEventListener('reset', prevent)
    view.form().reset()
    vi.runAllTimers()
    expect(input.value).toBe('2')

    // Cleanup removes form reset listener without throwing on subsequent resets
    const form = view.form()
    const removeSpy = vi.spyOn(form, 'removeEventListener')
    disposers.pop()!()
    expect(removeSpy).toHaveBeenCalledWith('reset', expect.any(Function))
    form.reset()
    vi.runAllTimers()
  })

  it('does not break IME composition on controlled inputs', () => {
    const onValueChange = vi.fn()
    const view = mount({
      label: 'Japanese',
      value: 'a',
      onValueChange,
    })

    const input = view.input()!
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    input.value = 'aに'
    input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
    // Mid-composition text must not be clobbered by controlled value
    expect(input.value).toBe('aに')
    expect(onValueChange).not.toHaveBeenCalled()

    input.value = 'a日'
    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '日' }))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('a日')
    flush()
    // Parent rejected the committed change, so DOM restores after composition ends
    expect(input.value).toBe('a')
  })
})
