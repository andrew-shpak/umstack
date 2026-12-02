import { createApp, h, nextTick } from 'vue'
import { expect, it } from 'vitest'
import Slider from '../src/Slider.vue'

it('fills ranges narrower than one unit proportionally', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({ render: () => h(Slider, { ariaLabel: 'Opacity', min: 0, max: 0.5, step: 0.05, modelValue: 0.25 }) })
  try {
    app.mount(container); await nextTick()
    expect(container.querySelector('input')!.style.getPropertyValue('--slider-percent')).toBe('50%')
  } finally { app.unmount(); container.remove() }
})
