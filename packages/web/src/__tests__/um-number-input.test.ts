import { describe, it, expect, beforeAll } from 'vitest'
import { UmNumberInput } from '../elements/um-number-input.js'

beforeAll(() => {
  if (!customElements.get('um-number-input')) {
    customElements.define('um-number-input', UmNumberInput)
  }
})

describe('UmNumberInput', () => {
  it('renders number input wrapper', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    document.body.appendChild(el)

    const wrapper = el.querySelector('.number-input-wrapper')
    expect(wrapper).toBeTruthy()

    const input = el.querySelector('.number-input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.type).toBe('text')
    expect(input.inputMode).toBe('decimal')

    el.remove()
  })

  it('sets variant, color, size, radius', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('variant', 'bordered')
    el.setAttribute('color', 'primary')
    el.setAttribute('size', 'lg')
    el.setAttribute('radius', 'md')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.number-input-wrapper') as HTMLElement
    expect(wrapper.dataset.variant).toBe('bordered')
    expect(wrapper.dataset.color).toBe('primary')
    expect(wrapper.dataset.size).toBe('lg')
    expect(wrapper.dataset.radius).toBe('md')

    el.remove()
  })

  it('renders label', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('label', 'Quantity')
    document.body.appendChild(el)

    const label = el.querySelector('.number-input-label')
    expect(label).toBeTruthy()
    expect(label!.textContent).toBe('Quantity')

    el.remove()
  })

  it('sets disabled state', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.number-input-wrapper') as HTMLElement
    expect(wrapper.dataset.disabled).toBe('true')

    const input = el.querySelector('.number-input') as HTMLInputElement
    expect(input.disabled).toBe(true)

    el.remove()
  })

  it('renders stepper buttons', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    document.body.appendChild(el)

    const steppers = el.querySelectorAll('.number-input-stepper')
    expect(steppers.length).toBe(2)

    el.remove()
  })

  it('hides stepper when hide-stepper is set', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('hide-stepper', '')
    document.body.appendChild(el)

    const steppers = el.querySelectorAll('.number-input-stepper')
    expect(steppers.length).toBe(0)

    el.remove()
  })

  it('renders error message', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('error-message', 'Required field')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.number-input-wrapper') as HTMLElement
    expect(wrapper.dataset.invalid).toBe('true')

    const error = el.querySelector('.input-error')
    expect(error).toBeTruthy()
    expect(error!.textContent).toBe('Required field')

    el.remove()
  })

  it('sets required state', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('required', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('.number-input-wrapper') as HTMLElement
    expect(wrapper.dataset.required).toBe('true')

    const input = el.querySelector('.number-input') as HTMLInputElement
    expect(input.required).toBe(true)

    el.remove()
  })

  it('increments value on stepper click', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('value', '5')
    el.setAttribute('step', '1')
    document.body.appendChild(el)

    const incBtn = el.querySelectorAll('.number-input-stepper')[0] as HTMLButtonElement
    incBtn.click()

    const input = el.querySelector('.number-input') as HTMLInputElement
    expect(input.value).toBe('6')

    el.remove()
  })

  it('decrements value on stepper click', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('value', '5')
    el.setAttribute('step', '1')
    document.body.appendChild(el)

    const decBtn = el.querySelectorAll('.number-input-stepper')[1] as HTMLButtonElement
    decBtn.click()

    const input = el.querySelector('.number-input') as HTMLInputElement
    expect(input.value).toBe('4')

    el.remove()
  })

  it('respects min/max bounds', () => {
    const el = document.createElement('um-number-input') as UmNumberInput
    el.setAttribute('value', '0')
    el.setAttribute('min', '0')
    el.setAttribute('max', '10')
    el.setAttribute('step', '1')
    document.body.appendChild(el)

    const decBtn = el.querySelectorAll('.number-input-stepper')[1] as HTMLButtonElement
    decBtn.click()

    const input = el.querySelector('.number-input') as HTMLInputElement
    expect(input.value).toBe('0')

    el.remove()
  })
})
