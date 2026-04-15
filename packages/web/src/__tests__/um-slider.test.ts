import { describe, it, expect, beforeAll } from 'vitest'
import { UmSlider } from '../elements/um-slider.js'

beforeAll(() => {
  if (!customElements.get('um-slider')) {
    customElements.define('um-slider', UmSlider)
  }
})

describe('UmSlider', () => {
  it('renders a wrapper div with slider class containing a range input', () => {
    const el = document.createElement('um-slider') as UmSlider
    document.body.appendChild(el)

    const wrapper = el.querySelector('div.slider')
    expect(wrapper).toBeTruthy()
    const input = el.querySelector('input.slider-input') as HTMLInputElement
    expect(input).toBeTruthy()
    expect(input.type).toBe('range')

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('color', 'success')
    document.body.appendChild(el)

    const wrapper = el.querySelector('div.slider') as HTMLDivElement
    expect(wrapper.dataset.color).toBe('success')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const wrapper = el.querySelector('div.slider') as HTMLDivElement
    expect(wrapper.dataset.size).toBe('lg')

    el.remove()
  })

  it('uses default min=0, max=100, step=1', () => {
    const el = document.createElement('um-slider') as UmSlider
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.min).toBe('0')
    expect(input.max).toBe('100')
    expect(input.step).toBe('1')

    el.remove()
  })

  it('sets custom min, max, step, value', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('min', '10')
    el.setAttribute('max', '50')
    el.setAttribute('step', '5')
    el.setAttribute('value', '25')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.min).toBe('10')
    expect(input.max).toBe('50')
    expect(input.step).toBe('5')
    expect(input.value).toBe('25')

    el.remove()
  })

  it('sets --slider-percent CSS variable', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('value', '50')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.style.getPropertyValue('--slider-percent')).toBe('50%')

    el.remove()
  })

  it('handles disabled state', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('disabled', '')
    document.body.appendChild(el)

    const wrapper = el.querySelector('div.slider') as HTMLDivElement
    expect(wrapper.dataset.disabled).toBe('true')
    const input = el.querySelector('input') as HTMLInputElement
    expect(input.disabled).toBe(true)

    el.remove()
  })

  it('shows label when label attribute is set', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('label', 'Volume')
    document.body.appendChild(el)

    const label = el.querySelector('.slider-label') as HTMLLabelElement
    expect(label.textContent).toBe('Volume')
    expect(label.style.display).not.toBe('none')

    el.remove()
  })

  it('shows value when show-value attribute is set', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('show-value', '')
    el.setAttribute('value', '75')
    document.body.appendChild(el)

    const valueEl = el.querySelector('.slider-value') as HTMLSpanElement
    expect(valueEl.textContent).toBe('75')
    expect(valueEl.style.display).not.toBe('none')

    el.remove()
  })

  it('hides label wrapper when no label and no show-value', () => {
    const el = document.createElement('um-slider') as UmSlider
    document.body.appendChild(el)

    const labelWrapper = el.querySelector('.slider-label-wrapper') as HTMLDivElement
    expect(labelWrapper.style.display).toBe('none')

    el.remove()
  })

  it('dispatches um-change event on input', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('value', '50')
    document.body.appendChild(el)

    let detail: any = null
    el.addEventListener('um-change', (e: any) => {
      detail = e.detail
    })

    const input = el.querySelector('input') as HTMLInputElement
    input.value = '75'
    input.dispatchEvent(new Event('input', { bubbles: true }))

    expect(detail).toEqual({ value: 75 })

    el.remove()
  })

  it('sets name attribute on input', () => {
    const el = document.createElement('um-slider') as UmSlider
    el.setAttribute('name', 'volume')
    document.body.appendChild(el)

    const input = el.querySelector('input') as HTMLInputElement
    expect(input.name).toBe('volume')

    el.remove()
  })
})
