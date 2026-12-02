import { render } from '@solidjs/web'
import { expect, it } from 'vitest'
import { Slider } from '../src/slider.js'

it('fills ranges narrower than one unit proportionally', () => {
  const container = document.createElement('div'); document.body.append(container)
  const dispose = render(() => <Slider aria-label="Opacity" min={0} max={0.5} step={0.05} value={0.25} />, container)
  try {
    expect(container.querySelector('input')!.style.getPropertyValue('--slider-percent')).toBe('50%')
  } finally { dispose(); container.remove() }
})
