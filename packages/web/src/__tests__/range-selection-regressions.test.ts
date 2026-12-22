import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmSlider } from '../elements/um-slider.js'
import { UmSwitch } from '../elements/um-switch.js'
import { UmRadio } from '../elements/um-radio.js'
import { UmRadioGroup } from '../elements/um-radio-group.js'

beforeAll(() => {
  for (const [name, constructor] of [
    ['um-slider', UmSlider], ['um-switch', UmSwitch],
    ['um-radio', UmRadio], ['um-radio-group', UmRadioGroup],
  ] as const) {
    if (!customElements.get(name)) customElements.define(name, constructor)
  }
})
afterEach(() => document.body.replaceChildren())

function mount(markup: string) {
  const form = document.createElement('form')
  form.innerHTML = markup
  document.body.append(form)
  return form
}

describe('native range and selection state', () => {
  it('associates each slider label with its own native range', () => {
    const form = mount('<um-slider label="Volume"></um-slider><um-slider label="Speed"></um-slider>')
    const inputs = [...form.querySelectorAll('input')]
    const labels = [...form.querySelectorAll('label')]
    expect(labels.map(label => label.control)).toEqual(inputs)
    expect(inputs[0]!.id).not.toBe(inputs[1]!.id)
  })

  it('preserves a slider edit and focus when its presentation changes', () => {
    const form = mount('<um-slider name="volume" value="25" show-value></um-slider>')
    const slider = form.querySelector('um-slider')!
    const input = form.querySelector('input')!
    input.focus()
    input.value = '70'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    slider.setAttribute('color', 'danger')
    slider.setAttribute('label', 'Volume')
    expect(input.value).toBe('70')
    expect(document.activeElement).toBe(input)
    expect(slider.querySelector('.slider-value')?.textContent).toBe('70')
    expect(new FormData(form).get('volume')).toBe('70')
  })

  it('uses the sanitized native value for range fill and display', () => {
    const form = mount('<um-slider min="10" max="20" value="99" show-value></um-slider>')
    const input = form.querySelector('input')!
    expect(input.value).toBe('20')
    expect(input.style.getPropertyValue('--slider-percent')).toBe('100%')
    expect(form.querySelector('.slider-value')?.textContent).toBe('20')
  })

  it('restores the slider initial value and visual fill on native form reset', async () => {
    const form = mount('<um-slider name="volume" value="25" show-value></um-slider>')
    const input = form.querySelector('input')!
    input.value = '70'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    form.reset()
    await Promise.resolve()
    expect(input.value).toBe('25')
    expect(input.style.getPropertyValue('--slider-percent')).toBe('25%')
    expect(form.querySelector('.slider-value')?.textContent).toBe('25')
  })

  it('retains slider nodes and edited values across reconnects', () => {
    const form = mount('<um-slider value="25"></um-slider>')
    const slider = form.querySelector('um-slider')!
    const input = form.querySelector('input')!
    input.value = '70'
    slider.remove()
    form.append(slider)
    expect(slider.querySelector('input')).toBe(input)
    expect(input.value).toBe('70')
  })

  it('preserves switch selection on style changes and resets to its checked default', () => {
    const form = mount('<um-switch name="alerts" checked>Alerts</um-switch>')
    const control = form.querySelector('um-switch')!
    const input = form.querySelector('input')!
    input.click()
    control.setAttribute('size', 'lg')
    expect(input.checked).toBe(false)
    form.reset()
    expect(input.checked).toBe(true)
  })

  it('submits a readonly checked switch and omits it when disabled', () => {
    const form = mount('<um-switch name="alerts" value="yes" checked readonly>Alerts</um-switch>')
    const control = form.querySelector('um-switch')!
    expect(new FormData(form).getAll('alerts')).toEqual(['yes'])
    control.setAttribute('disabled', '')
    expect(new FormData(form).getAll('alerts')).toEqual([])
  })

  it('applies radio-group value and live disabled/required/name changes to children', () => {
    const form = mount('<um-radio-group name="old" value="b"><um-radio value="a">A</um-radio><um-radio value="b">B</um-radio></um-radio-group>')
    const group = form.querySelector('um-radio-group')!
    const inputs = [...form.querySelectorAll('input')]
    expect(inputs.map(input => input.checked)).toEqual([false, true])
    group.setAttribute('name', 'choice')
    group.setAttribute('required', '')
    group.setAttribute('disabled', '')
    expect(inputs.every(input => input.disabled && input.required && input.name === 'choice')).toBe(true)
    group.removeAttribute('disabled')
    group.setAttribute('value', 'a')
    expect(new FormData(form).getAll('choice')).toEqual(['a'])
  })

  it('preserves radio user selection during child and group appearance changes', () => {
    const form = mount('<um-radio-group name="choice"><um-radio value="a" checked>A</um-radio><um-radio value="b">B</um-radio></um-radio-group>')
    const group = form.querySelector('um-radio-group')!
    const radios = [...form.querySelectorAll('um-radio')]
    const inputs = [...form.querySelectorAll('input')]
    const onChange = vi.fn()
    group.addEventListener('um-change', onChange)
    inputs[1]!.click()
    group.setAttribute('color', 'danger')
    radios[0]!.setAttribute('description', 'First option')
    radios[1]!.setAttribute('size', 'lg')
    expect(inputs.map(input => input.checked)).toEqual([false, true])
    expect(new FormData(form).getAll('choice')).toEqual(['b'])
    expect(onChange).toHaveBeenCalledTimes(1)
    form.reset()
    expect(inputs.map(input => input.checked)).toEqual([true, false])
  })

  it('does not nest radio wrappers or duplicate change notifications on reconnect', () => {
    const form = mount('<um-radio-group name="choice"><um-radio value="a">A</um-radio><um-radio value="b">B</um-radio></um-radio-group>')
    const group = form.querySelector('um-radio-group')!
    const onChange = vi.fn()
    group.addEventListener('um-change', onChange)
    group.remove()
    form.append(group)
    form.querySelector('input')!.click()
    expect(group.querySelectorAll('.radio-group')).toHaveLength(1)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('starts a value-less slider at min and resets back to min', () => {
    const form = mount('<um-slider min="10" max="30" show-value></um-slider>')
    const input = form.querySelector('input')!
    expect(input.value).toBe('10')
    expect(input.style.getPropertyValue('--slider-percent')).toBe('0%')
    input.value = '25'
    form.reset()
    expect(input.value).toBe('10')
  })

  it('follows live slider value and range attribute changes with sanitized fill', () => {
    const form = mount('<um-slider name="volume" value="25" show-value></um-slider>')
    const slider = form.querySelector('um-slider')!
    const input = form.querySelector('input')!
    slider.setAttribute('value', '40')
    expect(input.value).toBe('40')
    expect(input.style.getPropertyValue('--slider-percent')).toBe('40%')
    slider.setAttribute('max', '30')
    expect(input.value).toBe('30')
    expect(input.style.getPropertyValue('--slider-percent')).toBe('100%')
    expect(form.querySelector('.slider-value')?.textContent).toBe('30')
    slider.setAttribute('disabled', '')
    expect(input.disabled).toBe(true)
    expect(new FormData(form).has('volume')).toBe(false)
  })

  it('names a label-less slider through aria-label and reports native change commits', () => {
    const form = mount('<um-slider aria-label="Volume" value="10"></um-slider>')
    const slider = form.querySelector('um-slider')!
    const input = form.querySelector('input')!
    expect(input.getAttribute('aria-label')).toBe('Volume')
    slider.setAttribute('aria-label', 'Speed')
    expect(input.getAttribute('aria-label')).toBe('Speed')
    const onChange = vi.fn()
    slider.addEventListener('um-change', onChange)
    input.value = '20'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange.mock.calls[0]![0].detail).toEqual({ value: 20 })
  })

  it('keeps rich switch label content and the native input across reconnects', () => {
    const form = mount('<um-switch name="alerts">Email <strong>alerts</strong></um-switch>')
    const control = form.querySelector('um-switch')!
    const input = form.querySelector('input')!
    input.click()
    control.remove()
    form.append(control)
    expect(control.querySelector('input')).toBe(input)
    expect(input.checked).toBe(true)
    expect(control.querySelector('.switch-label strong')?.textContent).toBe('alerts')
    expect(control.querySelectorAll('.switch')).toHaveLength(1)
  })

  it('locks a readonly switch against clicks without dispatching changes', () => {
    const form = mount('<um-switch name="alerts" readonly checked required>Alerts</um-switch>')
    const control = form.querySelector('um-switch')!
    const input = form.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    const onChange = vi.fn()
    control.addEventListener('um-change', onChange)
    input.click()
    expect(input.checked).toBe(true)
    expect(onChange).not.toHaveBeenCalled()
    expect(input.getAttribute('aria-readonly')).toBe('true')
    expect(form.checkValidity()).toBe(true)
    control.removeAttribute('readonly')
    input.click()
    expect(input.checked).toBe(false)
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('treats a changed switch checked attribute as the new default and live state', () => {
    const form = mount('<um-switch name="alerts">Alerts</um-switch>')
    const control = form.querySelector('um-switch')!
    const input = form.querySelector('input')!
    control.setAttribute('checked', '')
    expect(input.checked).toBe(true)
    input.click()
    form.reset()
    expect(input.checked).toBe(true)
  })

  it('exposes radiogroup orientation, disabled and required state to assistive tech', () => {
    const form = mount('<um-radio-group name="choice"><um-radio value="a">A</um-radio></um-radio-group>')
    const group = form.querySelector('um-radio-group')!
    const wrapper = form.querySelector('[role="radiogroup"]')!
    expect(wrapper.getAttribute('aria-orientation')).toBe('vertical')
    group.setAttribute('orientation', 'horizontal')
    group.setAttribute('disabled', '')
    group.setAttribute('required', '')
    expect(wrapper.getAttribute('aria-orientation')).toBe('horizontal')
    expect(wrapper.getAttribute('aria-disabled')).toBe('true')
    expect(wrapper.getAttribute('aria-required')).toBe('true')
  })

  it('keeps rich radio labels and child disabled overrides when group disabled is removed', () => {
    const form = mount('<um-radio-group name="choice" disabled><um-radio value="a">Alpha <em>one</em></um-radio><um-radio value="b" disabled>B</um-radio></um-radio-group>')
    const group = form.querySelector('um-radio-group')!
    const inputs = [...form.querySelectorAll('input')]
    group.removeAttribute('disabled')
    expect(inputs.map(input => input.disabled)).toEqual([false, true])
    expect(form.querySelector('.radio-label em')?.textContent).toBe('one')
  })

  it('treats a radio-group value attribute as the reset default and ignores disabled selection', () => {
    const form = mount('<um-radio-group name="choice" value="a"><um-radio value="a">A</um-radio><um-radio value="b">B</um-radio></um-radio-group>')
    const inputs = [...form.querySelectorAll('input')]
    inputs[1]!.click()
    expect(new FormData(form).getAll('choice')).toEqual(['b'])
    form.reset()
    expect(inputs.map(input => input.checked)).toEqual([true, false])
  })

  it('preserves standalone radio selection and treats its checked attribute as the default', () => {
    const form = mount('<um-radio name="solo" value="x">X</um-radio>')
    const radio = form.querySelector('um-radio')!
    const input = form.querySelector('input')!
    input.click()
    radio.setAttribute('size', 'lg')
    expect(input.checked).toBe(true)
    expect(new FormData(form).getAll('solo')).toEqual(['x'])
    form.reset()
    expect(input.checked).toBe(false)
    radio.setAttribute('checked', '')
    expect(input.checked).toBe(true)
    form.reset()
    expect(input.checked).toBe(true)
  })
})

describe('radio-group adoption of prebuilt radios', () => {
  it('keeps a prebuilt child checked default when the group has no value', () => {
    const staging = mount('<um-radio value="a">A</um-radio><um-radio value="b" checked>B</um-radio>')
    const group = document.createElement('um-radio-group')
    group.setAttribute('name', 'adopted')
    group.append(...staging.querySelectorAll('um-radio'))
    const form = mount('')
    form.append(group)
    const inputs = [...form.querySelectorAll('input')]
    expect(inputs.map(input => input.checked)).toEqual([false, true])
    expect(inputs.every(input => input.name === 'adopted')).toBe(true)
  })
})
