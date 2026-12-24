import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { Slider } from '../src/slider.js'

let cleanup = () => {}
afterEach(() => { cleanup(); vi.useRealTimers(); document.body.replaceChildren() })

it('fills ranges narrower than one unit proportionally', () => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() => root.render(<StrictMode><Slider aria-label="Opacity" min={0} max={0.5} step={0.05} value={0.25} /></StrictMode>))
  cleanup = () => flushSync(() => root.unmount())
  expect(container.querySelector('input')!.style.getPropertyValue('--slider-percent')).toBe('50%')
})

it('restores defaultValue, fill, and value label on uncontrolled native form reset', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const onChange = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() =>
    root.render(
      <StrictMode>
        <form>
          <Slider label="Volume" name="volume" min={0} max={100} defaultValue={25} showValue onChange={onChange} />
        </form>
      </StrictMode>,
    ),
  )
  cleanup = () => flushSync(() => root.unmount())
  const form = container.querySelector('form')!
  const input = container.querySelector<HTMLInputElement>('input[type="range"]')!
  const valueLabel = container.querySelector('.slider-value')!

  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  setter.call(input, '80')
  flushSync(() => input.dispatchEvent(new Event('input', { bubbles: true })))
  expect(input.value).toBe('80')
  expect(input.style.getPropertyValue('--slider-percent')).toBe('80%')
  expect(valueLabel.textContent).toBe('80')
  expect(onChange).toHaveBeenCalledExactlyOnceWith(80)

  onChange.mockClear()
  const cancel = (e: Event) => e.preventDefault()
  form.addEventListener('reset', cancel)
  form.reset()
  flushSync(() => { vi.runAllTimers() })
  expect(input.value).toBe('80')
  expect(input.style.getPropertyValue('--slider-percent')).toBe('80%')
  expect(valueLabel.textContent).toBe('80')
  form.removeEventListener('reset', cancel)

  form.reset()
  flushSync(() => { vi.runAllTimers() })
  expect(input.value).toBe('25')
  expect(input.style.getPropertyValue('--slider-percent')).toBe('25%')
  expect(valueLabel.textContent).toBe('25')
  expect(new FormData(form).get('volume')).toBe('25')
  expect(onChange).not.toHaveBeenCalled()
})
