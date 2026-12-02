import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it } from 'vitest'
import { Slider } from '../src/slider.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

it('fills ranges narrower than one unit proportionally', () => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() => root.render(<Slider aria-label="Opacity" min={0} max={0.5} step={0.05} value={0.25} />))
  cleanup = () => flushSync(() => root.unmount())
  expect(container.querySelector('input')!.style.getPropertyValue('--slider-percent')).toBe('50%')
})
