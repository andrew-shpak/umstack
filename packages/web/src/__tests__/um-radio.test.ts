import { describe, it, expect, beforeAll } from 'vitest'
import { UmRadioGroup } from '../elements/um-radio-group.js'
import { UmRadio } from '../elements/um-radio.js'

beforeAll(() => {
  if (!customElements.get('um-radio-group')) {
    customElements.define('um-radio-group', UmRadioGroup)
  }
  if (!customElements.get('um-radio')) {
    customElements.define('um-radio', UmRadio)
  }
})

describe('UmRadioGroup', () => {
  it('renders a div with radio-group class and radiogroup role', () => {
    const el = document.createElement('um-radio-group') as UmRadioGroup
    document.body.appendChild(el)

    const wrapper = el.querySelector('.radio-group')
    expect(wrapper).toBeTruthy()
    expect(wrapper?.getAttribute('role')).toBe('radiogroup')

    el.remove()
  })

  it('sets data-orientation', () => {
    const el = document.createElement('um-radio-group') as UmRadioGroup
    el.setAttribute('orientation', 'horizontal')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.radio-group') as HTMLDivElement
    expect(wrapper.dataset.orientation).toBe('horizontal')

    el.remove()
  })

  it('sets data-disabled', () => {
    const el = document.createElement('um-radio-group') as UmRadioGroup
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.radio-group') as HTMLDivElement
    expect(wrapper.dataset.disabled).toBe('true')

    el.remove()
  })
})

describe('UmRadio', () => {
  it('renders a label with radio class wrapping a radio input', () => {
    const el = document.createElement('um-radio') as UmRadio
    document.body.appendChild(el)

    const label = el.querySelector('label.radio')
    expect(label).toBeTruthy()
    const input = el.querySelector('input.radio-input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.type).toBe('radio')

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-radio') as UmRadio
    el.setAttribute('color', 'danger')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.color).toBe('danger')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-radio') as UmRadio
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const label = el.querySelector('label') as HTMLLabelElement
    expect(label.dataset.size).toBe('lg')

    el.remove()
  })

  it('sets name and value on input', () => {
    const el = document.createElement('um-radio') as UmRadio
    el.setAttribute('name', 'choice')
    el.setAttribute('value', 'option1')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.name).toBe('choice')
    expect(input.value).toBe('option1')

    el.remove()
  })

  it('shows description text', () => {
    const el = document.createElement('um-radio') as UmRadio
    el.setAttribute('description', 'Some info')
    document.body.appendChild(el)

    const desc = el.querySelector('.radio-description')
    expect(desc?.textContent).toBe('Some info')

    el.remove()
  })

  it('sets checked state', () => {
    const el = document.createElement('um-radio') as UmRadio
    el.setAttribute('checked', '')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.checked).toBe(true)

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-radio') as UmRadio
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.disabled).toBe(true)

    el.remove()
  })

  it('inherits name from parent radio-group', () => {
    const group = document.createElement('um-radio-group') as UmRadioGroup
    group.setAttribute('name', 'group-name')

    const radio = document.createElement('um-radio') as UmRadio
    radio.setAttribute('value', 'a')
    group.appendChild(radio)
    document.body.appendChild(group)

    const input = radio.querySelector('input') as HTMLInputElement
    expect(input.name).toBe('group-name')

    group.remove()
  })
})
