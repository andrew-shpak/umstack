import { flushSync, mount, unmount } from 'svelte'
import { expect, it } from 'vitest'
import Slider from '../src/Slider.svelte'

it('fills ranges narrower than one unit proportionally', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(Slider, { target: container, props: { 'aria-label': 'Opacity', min: 0, max: 0.5, step: 0.05, value: 0.25 } })
  try {
    flushSync()
    expect(container.querySelector('input')!.style.getPropertyValue('--slider-percent')).toBe('50%')
  } finally { await unmount(app); container.remove() }
})
