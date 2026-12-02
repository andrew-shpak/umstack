import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Radio, RadioGroup } from '../radio.js'
import type { RadioGroupProps } from '../radio.js'
import { Slider } from '../slider.js'
import { Switch } from '../switch.js'
import { ToggleButton, ToggleButtonGroup } from '../toggle-button.js'

let root: ReturnType<typeof createRoot>
afterEach(() => { root?.dispose(); document.body.replaceChildren() })
function mount(node: RemixNode) {
  const container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  root.render(node)
  root.flush()
  return container
}
function inputValue(input: HTMLInputElement, value: string) {
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  root.flush()
}
async function flushReset() { await new Promise<void>(resolve => queueMicrotask(resolve)); root.flush() }
function radios(props: RadioGroupProps = {}) {
  return <form><RadioGroup name="option" {...props}>
    <Radio value="a" description="First option">Alpha</Radio>
    <Radio value="b">Beta</Radio>
    <Radio value="c" disabled>Gamma</Radio>
  </RadioGroup></form>
}

describe('Switch', () => {
  it('preserves native uncontrolled selection across rerenders and submits the selected value', () => {
    const container = mount(<form><Switch name="enabled" value="yes" defaultChecked>Enabled</Switch></form>)
    const input = container.querySelector<HTMLInputElement>('input')!
    const form = container.querySelector('form')!
    expect(new FormData(form).get('enabled')).toBe('yes')
    input.click()
    root.flush()
    expect(input.checked).toBe(false)
    expect(new FormData(form).has('enabled')).toBe(false)
    root.render(<form><Switch name="enabled" value="yes" defaultChecked>Updated label</Switch></form>)
    root.flush()
    expect(input.checked).toBe(false)
    expect(container.querySelector('.switch-label')!.textContent).toBe('Updated label')
  })

  it('keeps controlled selection pending until the parent supplies new props', () => {
    const change = vi.fn()
    const container = mount(<Switch checked onValueChange={change}>Enabled</Switch>)
    const input = container.querySelector<HTMLInputElement>('input')!
    input.click()
    root.flush()
    expect(input.checked).toBe(true)
    expect(change).toHaveBeenCalledExactlyOnceWith(false)
    root.render(<Switch checked={false}>Enabled</Switch>)
    root.flush()
    expect(input.checked).toBe(false)
  })

  it('uses the latest callback once and accepts synchronous parent updates', () => {
    const first = vi.fn()
    const second = vi.fn()
    const container = mount(<Switch onValueChange={first}>Enabled</Switch>)
    const input = container.querySelector<HTMLInputElement>('input')!
    input.click()
    expect(first).toHaveBeenCalledExactlyOnceWith(true)
    root.render(<Switch onValueChange={second}>Enabled</Switch>)
    input.click()
    expect(second).toHaveBeenCalledExactlyOnceWith(false)
    expect(first).toHaveBeenCalledOnce()
    root.render(<Switch checked={false} onValueChange={checked => root.render(<Switch checked={checked}>Enabled</Switch>)}>Enabled</Switch>)
    input.click()
    root.flush()
    expect(input.checked).toBe(true)
    root.render(<Switch disabled onValueChange={second}>Enabled</Switch>)
    input.click()
    expect(second).toHaveBeenCalledOnce()
  })

  it('locks readonly values while preserving submission and excludes disabled values', () => {
    const container = mount(<form><Switch name="enabled" value="yes" checked readOnly required>Enabled</Switch></form>)
    const form = container.querySelector('form')!
    const input = container.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    input.click()
    expect(input.checked).toBe(true)
    expect(input.getAttribute('aria-readonly')).toBe('true')
    expect(new FormData(form).getAll('enabled')).toEqual(['yes'])
    expect(form.checkValidity()).toBe(true)
    root.render(<form><Switch name="enabled" value="yes" checked disabled>Enabled</Switch></form>)
    root.flush()
    expect(new FormData(form).has('enabled')).toBe(false)
    expect(container.querySelector('input[type="hidden"]')).toBeNull()
  })

  it('restores defaults on form reset without reporting changes and preserves controlled values', async () => {
    const change = vi.fn()
    const container = mount(<form><Switch defaultChecked onValueChange={change}>Enabled</Switch></form>)
    const input = container.querySelector<HTMLInputElement>('input')!
    const form = container.querySelector('form')!
    input.click()
    root.flush()
    form.reset()
    await flushReset()
    root.render(<form><Switch defaultChecked onValueChange={change}>Enabled</Switch></form>)
    root.flush()
    expect(input.checked).toBe(true)
    expect(change).toHaveBeenCalledOnce()
    root.render(<form><Switch checked={false} defaultChecked>Enabled</Switch></form>)
    form.reset()
    await flushReset()
    expect(input.checked).toBe(false)
  })

  it('exposes style, animation, accessible naming, and custom thumb content', () => {
    const container = mount(<Switch setup={{ color: 'success', size: 'lg', disableAnimation: true }}
      id="notifications" aria-label="Notifications" startContent="On" endContent="Off" thumbIcon="✓"
      class="custom">Notifications</Switch>)
    const label = container.querySelector('label')!
    const input = container.querySelector('input')!
    expect(label.classList.contains('custom')).toBe(true)
    expect(label.dataset.color).toBe('success')
    expect(label.dataset.size).toBe('lg')
    expect(label.hasAttribute('data-disable-animation')).toBe(true)
    expect(input.getAttribute('role')).toBe('switch')
    expect(input.getAttribute('aria-label')).toBe('Notifications')
    expect(input.id).toBe('notifications')
    expect(container.querySelector('.switch-thumb-icon')!.textContent).toBe('✓')
    expect(container.querySelector('.switch-wrapper')!.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('RadioGroup', () => {
  it('selects one uncontrolled value, retains it on rerender, and ignores disabled options', () => {
    const first = vi.fn()
    const second = vi.fn()
    const container = mount(radios({ defaultValue: 'a', onValueChange: first }))
    const inputs = [...container.querySelectorAll<HTMLInputElement>('input')]
    const form = container.querySelector('form')!
    inputs[1]!.click()
    root.flush()
    expect(inputs.map(input => input.checked)).toEqual([false, true, false])
    expect(new FormData(form).getAll('option')).toEqual(['b'])
    expect(first).toHaveBeenCalledExactlyOnceWith('b')
    root.render(radios({ defaultValue: 'a', onValueChange: second }))
    root.flush()
    inputs[2]!.click()
    expect(inputs.map(input => input.checked)).toEqual([false, true, false])
    expect(second).not.toHaveBeenCalled()
    inputs[0]!.click()
    root.flush()
    expect(second).toHaveBeenCalledExactlyOnceWith('a')
    expect(first).toHaveBeenCalledOnce()
  })

  it('waits for controlled values and updates existing children when group props change', () => {
    const change = vi.fn()
    const container = mount(radios({ value: 'a', onValueChange: change }))
    const inputs = [...container.querySelectorAll<HTMLInputElement>('input')]
    inputs[1]!.click()
    root.flush()
    expect(inputs.map(input => input.checked)).toEqual([true, false, false])
    expect(change).toHaveBeenCalledExactlyOnceWith('b')
    inputs[1]!.focus()
    root.render(radios({ value: 'b', name: 'updated', disabled: true, onValueChange: change }))
    root.flush()
    expect(inputs.map(input => input.checked)).toEqual([false, true, false])
    expect(inputs.every(input => input.name === 'updated' && input.disabled)).toBe(true)
    inputs[0]!.click()
    expect(change).toHaveBeenCalledOnce()
    root.render(radios({ value: 'a' }))
    root.flush()
    expect(inputs.map(input => input.disabled)).toEqual([false, false, true])
    expect(container.querySelectorAll('input')[1]).toBe(inputs[1])
  })

  it('inherits styles and native required validation without losing child overrides', () => {
    const container = mount(<form><RadioGroup setup={{ color: 'success', size: 'lg', orientation: 'horizontal' }}
      name="option" required>
      <Radio value="a" description="First option">Alpha</Radio>
      <Radio setup={{ color: 'danger', size: 'sm' }} value="b">Beta</Radio>
    </RadioGroup></form>)
    const form = container.querySelector('form')!
    const inputs = [...container.querySelectorAll<HTMLInputElement>('input')]
    const labels = [...container.querySelectorAll<HTMLElement>('label')]
    expect(form.checkValidity()).toBe(false)
    inputs[1]!.click()
    expect(form.checkValidity()).toBe(true)
    expect(labels.map(label => label.dataset.color)).toEqual(['success', 'danger'])
    expect(labels.map(label => label.dataset.size)).toEqual(['lg', 'sm'])
    expect(container.querySelector('[role="radiogroup"]')!.getAttribute('data-orientation')).toBe('horizontal')
    expect(container.querySelector('.radio-description')!.textContent).toBe('First option')
  })

  it('restores defaults on form reset without reporting changes and honors cancelled resets', async () => {
    const change = vi.fn()
    const container = mount(radios({ defaultValue: 'a', onValueChange: change }))
    const inputs = [...container.querySelectorAll<HTMLInputElement>('input')]
    const form = container.querySelector('form')!
    inputs[1]!.click()
    root.flush()
    form.reset()
    await flushReset()
    root.render(radios({ defaultValue: 'a', onValueChange: change }))
    root.flush()
    expect(inputs.map(input => input.checked)).toEqual([true, false, false])
    expect(change).toHaveBeenCalledOnce()
    inputs[1]!.click()
    root.flush()
    form.addEventListener('reset', event => event.preventDefault(), { once: true })
    form.reset()
    await flushReset()
    expect(inputs.map(input => input.checked)).toEqual([false, true, false])
    root.render(radios({ value: 'b', defaultValue: 'a' }))
    form.reset()
    await flushReset()
    expect(inputs.map(input => input.checked)).toEqual([false, true, false])
  })
})

describe('ToggleButton', () => {
  it('updates controlled pressed state, style and animation attributes without submitting its form', () => {
    const container = mount(<form><ToggleButtonGroup setup={{ orientation: 'vertical' }}>
      <ToggleButton setup={{ variant: 'ghost', color: 'primary', size: 'lg', iconOnly: true, disableAnimation: true }}
        isSelected class="custom">Bold</ToggleButton>
    </ToggleButtonGroup></form>)
    const form = container.querySelector('form')!
    let submits = 0
    form.addEventListener('submit', event => { event.preventDefault(); submits++ })
    const button = container.querySelector('button')!
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(button.dataset.selected).toBe('true')
    expect(button.dataset.variant).toBe('ghost')
    expect(button.dataset.color).toBe('primary')
    expect(button.dataset.size).toBe('lg')
    expect(button.hasAttribute('data-icon-only')).toBe(true)
    expect(button.hasAttribute('data-disable-animation')).toBe(true)
    expect(button.classList.contains('custom')).toBe(true)
    expect(container.querySelector('[role="group"]')!.getAttribute('data-orientation')).toBe('vertical')
    button.click()
    expect(submits).toBe(0)
    root.render(<form><ToggleButtonGroup><ToggleButton isSelected={false} disabled>Bold</ToggleButton></ToggleButtonGroup></form>)
    root.flush()
    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(button.hasAttribute('data-selected')).toBe(false)
    expect(button.disabled).toBe(true)
    expect(button.dataset.disabled).toBe('true')
  })
})

describe('Slider', () => {
  it('updates uncontrolled values, displayed output, fill, and form data and preserves them on rerender', () => {
    const first = vi.fn()
    const second = vi.fn()
    const container = mount(<form><Slider setup={{ showValue: true }} name="volume" label="Volume"
      min={10} max={30} defaultValue={15} step={0.5} onValueChange={first} /></form>)
    const input = container.querySelector<HTMLInputElement>('input')!
    inputValue(input, '22.5')
    expect(container.querySelector('.slider-value')!.textContent).toBe('22.5')
    expect(input.style.getPropertyValue('--slider-percent')).toBe('62.5%')
    expect(new FormData(container.querySelector('form')!).get('volume')).toBe('22.5')
    expect(first).toHaveBeenCalledExactlyOnceWith(22.5)
    expect(container.querySelector('label')!.htmlFor).toBe(input.id)
    root.render(<form><Slider setup={{ showValue: true }} name="volume" label="Volume" min={10} max={30} defaultValue={15} onValueChange={second} /></form>)
    root.flush()
    expect(input.value).toBe('22.5')
    expect(input.step).toBe('1')
    inputValue(input, '24')
    expect(second).toHaveBeenCalledExactlyOnceWith(24)
    expect(first).toHaveBeenCalledOnce()
  })

  it('waits for controlled values and follows prop changes without replacing the focused input', () => {
    const change = vi.fn()
    const container = mount(<Slider setup={{ showValue: true }} value={25} label="Volume" onValueChange={change} />)
    const input = container.querySelector<HTMLInputElement>('input')!
    input.focus()
    inputValue(input, '75')
    expect(input.value).toBe('25')
    expect(container.querySelector('.slider-value')!.textContent).toBe('25')
    expect(change).toHaveBeenCalledExactlyOnceWith(75)
    root.render(<Slider setup={{ showValue: true }} value={75} label="Volume" />)
    root.flush()
    expect(input.value).toBe('75')
    expect(container.querySelector('.slider-value')!.textContent).toBe('75')
    expect(document.activeElement).toBe(input)
  })

  it('accepts synchronous parent updates and ignores input events while disabled', () => {
    const change = vi.fn()
    const container = mount(<Slider value={10} onValueChange={value => root.render(<Slider value={value} />)} />)
    const input = container.querySelector<HTMLInputElement>('input')!
    inputValue(input, '30')
    expect(input.value).toBe('30')
    root.render(<Slider value={30} disabled onValueChange={change} />)
    inputValue(input, '80')
    expect(input.value).toBe('30')
    expect(change).not.toHaveBeenCalled()
  })

  it('restores defaults on form reset without reporting changes and preserves controlled values', async () => {
    const change = vi.fn()
    const container = mount(<form><Slider defaultValue={10} onValueChange={change} /></form>)
    const input = container.querySelector<HTMLInputElement>('input')!
    const form = container.querySelector('form')!
    inputValue(input, '30')
    form.reset()
    await flushReset()
    root.render(<form><Slider defaultValue={10} onValueChange={change} /></form>)
    root.flush()
    expect(input.value).toBe('10')
    expect(change).toHaveBeenCalledOnce()
    root.render(<form><Slider value={20} defaultValue={10} /></form>)
    form.reset()
    await flushReset()
    expect(input.value).toBe('20')
  })

  it('fills ranges narrower than one unit proportionally', () => {
    const container = mount(<Slider aria-label="Opacity" min={0} max={0.5} step={0.05} value={0.25} />)
    expect(container.querySelector('input')!.style.getPropertyValue('--slider-percent')).toBe('50%')
  })

  it('clamps values and updates disabled state and native range constraints', () => {
    const container = mount(<form><Slider setup={{ color: 'success', size: 'lg', showValue: true }}
      name="amount" min={10} max={20} value={99} disabled /></form>)
    const input = container.querySelector<HTMLInputElement>('input')!
    expect(input.value).toBe('20')
    expect(input.style.getPropertyValue('--slider-percent')).toBe('100%')
    expect(container.querySelector('.slider')!.getAttribute('data-color')).toBe('success')
    expect(container.querySelector('.slider')!.getAttribute('data-size')).toBe('lg')
    expect(new FormData(container.querySelector('form')!).has('amount')).toBe(false)
    root.render(<form><Slider setup={{ showValue: true }} name="amount" min={0} max={50} value={-1} step={5} /></form>)
    root.flush()
    expect(input.value).toBe('0')
    expect(input.disabled).toBe(false)
    expect(input.min).toBe('0')
    expect(input.max).toBe('50')
    expect(input.step).toBe('5')
    expect(input.style.getPropertyValue('--slider-percent')).toBe('0%')
  })
})
