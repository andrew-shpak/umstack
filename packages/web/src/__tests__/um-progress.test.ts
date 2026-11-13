import { describe, it, expect, beforeAll } from 'vitest'
import { UmProgress } from '../elements/um-progress.js'

beforeAll(() => {
  if (!customElements.get('um-progress')) {
    customElements.define('um-progress', UmProgress)
  }
})

describe('UmProgress', () => {
  it('renders a native progress element with default values', () => {
    const el = document.createElement('um-progress') as UmProgress
    document.body.appendChild(el)

    const div = el.querySelector('.progress') as HTMLDivElement
    expect(div).toBeTruthy()
    const progress = el.querySelector('progress')!
    expect(progress).toBeInstanceOf(HTMLProgressElement)
    expect(div.hasAttribute('role')).toBe(false)
    expect(progress.value).toBe(0)
    expect(progress.position).toBe(0)
    expect(progress.max).toBe(100)

    el.remove()
  })

  it('computes percentage from value/min/max', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('value', '50')
    el.setAttribute('min', '0')
    el.setAttribute('max', '100')
    document.body.appendChild(el)

    const indicator = el.querySelector('.progress-indicator') as HTMLDivElement
    expect(indicator.style.getPropertyValue('--progress-value')).toBe('50%')

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('color', 'success')
    document.body.appendChild(el)

    const div = el.querySelector('.progress') as HTMLDivElement
    expect(div.dataset.color).toBe('success')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('size', 'sm')
    document.body.appendChild(el)

    const div = el.querySelector('.progress') as HTMLDivElement
    expect(div.dataset.size).toBe('sm')

    el.remove()
  })

  it('sets data-radius', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('radius', 'lg')
    document.body.appendChild(el)

    const div = el.querySelector('.progress') as HTMLDivElement
    expect(div.dataset.radius).toBe('lg')

    el.remove()
  })

  it('sets data-striped', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('striped', '')
    document.body.appendChild(el)

    const div = el.querySelector('.progress') as HTMLDivElement
    expect('striped' in div.dataset).toBe(true)

    el.remove()
  })

  it('renders label and value label when specified', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('label', 'Uploading')
    el.setAttribute('show-value-label', '')
    el.setAttribute('value', '75')
    document.body.appendChild(el)

    const label = el.querySelector('.progress-label')
    expect(label).toBeTruthy()
    expect(label!.textContent).toBe('Uploading')

    const valueLabel = el.querySelector('.progress-value')
    expect(valueLabel).toBeTruthy()
    expect(valueLabel!.textContent).toBe('75%')

    el.remove()
  })

  it('handles indeterminate state', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('indeterminate', '')
    document.body.appendChild(el)

    const div = el.querySelector('.progress') as HTMLDivElement
    expect('indeterminate' in div.dataset).toBe(true)
    expect(el.querySelector('progress')!.hasAttribute('value')).toBe(false)

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const div = el.querySelector('.progress') as HTMLDivElement
    expect('disableAnimation' in div.dataset).toBe(true)

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-progress') as UmProgress
    el.setAttribute('value', '25')
    document.body.appendChild(el)

    let indicator = el.querySelector('.progress-indicator') as HTMLDivElement
    expect(indicator.style.getPropertyValue('--progress-value')).toBe('25%')

    el.setAttribute('value', '75')
    indicator = el.querySelector('.progress-indicator') as HTMLDivElement
    expect(indicator.style.getPropertyValue('--progress-value')).toBe('75%')

    el.remove()
  })
})
