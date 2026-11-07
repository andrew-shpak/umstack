import { createRoot } from '@remix-run/component'
import type { RemixNode } from '@remix-run/component'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Radio, RadioGroup } from '../radio.js'
import { Slider } from '../slider.js'
import { Switch } from '../switch.js'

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

describe('Slider accessibility', () => {
  it('names a label-less range and lets callers own the input id', () => {
    const container = mount(<Slider aria-label="Volume" />)
    const input = container.querySelector('input')!
    expect(input.getAttribute('aria-label')).toBe('Volume')
    root.render(<><span id="speed-label">Speed</span><Slider id="speed" aria-labelledby="speed-label" label="Speed" /></>)
    root.flush()
    const next = container.querySelector('input')!
    expect(next.id).toBe('speed')
    expect(next.getAttribute('aria-labelledby')).toBe('speed-label')
    expect(container.querySelector<HTMLLabelElement>('.slider-label')!.control).toBe(next)
  })
})

describe('Switch readonly', () => {
  it('keeps a readonly switch focusable, locked and natively submitted', () => {
    const change = vi.fn()
    const container = mount(<form><Switch name="alerts" value="yes" defaultChecked readOnly onValueChange={change}>Alerts</Switch></form>)
    const form = container.querySelector('form')!
    const input = container.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    expect(input.disabled).toBe(false)
    input.focus()
    expect(document.activeElement).toBe(input)
    input.click()
    root.flush()
    expect(input.checked).toBe(true)
    expect(change).not.toHaveBeenCalled()
    expect(new FormData(form).getAll('alerts')).toEqual(['yes'])
    expect(container.querySelectorAll('input')).toHaveLength(1)
  })
})

describe('RadioGroup accessibility', () => {
  it('exposes orientation, disabled and required state on the radiogroup', () => {
    const container = mount(<RadioGroup name="choice"><Radio value="a">A</Radio></RadioGroup>)
    const group = container.querySelector('[role="radiogroup"]')!
    expect(group.getAttribute('aria-orientation')).toBe('vertical')
    expect(group.hasAttribute('aria-disabled')).toBe(false)
    root.render(<RadioGroup setup={{ orientation: 'horizontal' }} name="choice" disabled required><Radio value="a">A</Radio></RadioGroup>)
    root.flush()
    const next = container.querySelector('[role="radiogroup"]')!
    expect(next.getAttribute('aria-disabled')).toBe('true')
    expect(next.getAttribute('aria-required')).toBe('true')
  })

  it('orients a horizontal group from setup', () => {
    const container = mount(<RadioGroup setup={{ orientation: 'horizontal' }} name="choice"><Radio value="a">A</Radio></RadioGroup>)
    expect(container.querySelector('[role="radiogroup"]')!.getAttribute('aria-orientation')).toBe('horizontal')
  })
})
