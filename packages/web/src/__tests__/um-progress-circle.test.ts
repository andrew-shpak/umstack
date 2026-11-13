import { describe, it, expect, beforeAll } from 'vitest'
import { UmProgressCircle } from '../elements/um-progress-circle.js'

const RADIUS = 16
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

beforeAll(() => {
  if (!customElements.get('um-progress-circle')) {
    customElements.define('um-progress-circle', UmProgressCircle)
  }
})

describe('UmProgressCircle', () => {
  it('renders a native progress element and decorative SVG', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    document.body.appendChild(el)

    const div = el.querySelector('.progress-circle') as HTMLDivElement
    expect(div).toBeTruthy()
    const progress = el.querySelector('progress')!
    expect(progress).toBeInstanceOf(HTMLProgressElement)
    expect(div.hasAttribute('role')).toBe(false)

    const svg = el.querySelector('.progress-circle-track')
    expect(svg).toBeTruthy()

    const bgCircle = el.querySelector('.progress-circle-bg')
    expect(bgCircle).toBeTruthy()

    const fillCircle = el.querySelector('.progress-circle-fill')
    expect(fillCircle).toBeTruthy()

    el.remove()
  })

  it('computes stroke-dashoffset from value', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    el.setAttribute('value', '50')
    document.body.appendChild(el)

    const fill = el.querySelector('.progress-circle-fill') as SVGCircleElement
    const expectedOffset = CIRCUMFERENCE - (50 / 100) * CIRCUMFERENCE
    expect(fill.getAttribute('stroke-dashoffset')).toBe(String(expectedOffset))

    el.remove()
  })

  it('sets data-color', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    el.setAttribute('color', 'danger')
    document.body.appendChild(el)

    const div = el.querySelector('.progress-circle') as HTMLDivElement
    expect(div.dataset.color).toBe('danger')

    el.remove()
  })

  it('sets data-size', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const div = el.querySelector('.progress-circle') as HTMLDivElement
    expect(div.dataset.size).toBe('lg')

    el.remove()
  })

  it('handles indeterminate state', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    el.setAttribute('indeterminate', '')
    document.body.appendChild(el)

    const div = el.querySelector('.progress-circle') as HTMLDivElement
    expect('indeterminate' in div.dataset).toBe(true)
    expect(el.querySelector('progress')!.hasAttribute('value')).toBe(false)

    el.remove()
  })

  it('uses custom stroke-width', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    el.setAttribute('stroke-width', '5')
    document.body.appendChild(el)

    const bg = el.querySelector('.progress-circle-bg') as SVGCircleElement
    expect(bg.getAttribute('stroke-width')).toBe('5')

    const fill = el.querySelector('.progress-circle-fill') as SVGCircleElement
    expect(fill.getAttribute('stroke-width')).toBe('5')

    el.remove()
  })

  it('sets data-disable-animation', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const div = el.querySelector('.progress-circle') as HTMLDivElement
    expect('disableAnimation' in div.dataset).toBe(true)

    el.remove()
  })

  it('re-renders on attribute change', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    el.setAttribute('value', '25')
    document.body.appendChild(el)

    const offset25 = CIRCUMFERENCE - (25 / 100) * CIRCUMFERENCE
    let fill = el.querySelector('.progress-circle-fill') as SVGCircleElement
    expect(fill.getAttribute('stroke-dashoffset')).toBe(String(offset25))

    el.setAttribute('value', '75')
    fill = el.querySelector('.progress-circle-fill') as SVGCircleElement
    const offset75 = CIRCUMFERENCE - (75 / 100) * CIRCUMFERENCE
    expect(fill.getAttribute('stroke-dashoffset')).toBe(String(offset75))

    el.remove()
  })
})

 it('preserves authored content without nesting old circles across updates or reconnection', () => {
    const el = document.createElement('um-progress-circle') as UmProgressCircle
    const label = document.createElement('span'); label.textContent = 'Half complete'
    el.append(label); document.body.append(el)
    for (const value of ['25', '75', '100']) el.setAttribute('value', value)
    el.remove(); document.body.append(el)
    expect(el.querySelectorAll('.progress-circle')).toHaveLength(1)
    expect(el.querySelectorAll('progress')).toHaveLength(1)
    expect(el.querySelector('.progress-circle-content')!.firstChild).toBe(label)
    el.remove()
  })
