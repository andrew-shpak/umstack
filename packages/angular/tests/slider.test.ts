import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { expect, it } from 'vitest'
import { UmSlider } from '../dist/slider.js'

it('fills ranges narrower than one unit proportionally', async () => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const host = document.createElement('div')
  document.body.append(host)
  const ref = createComponent(UmSlider, { environmentInjector: app.injector, hostElement: host })
  for (const [name, value] of Object.entries({ 'aria-label': 'Opacity', min: 0, max: 0.5, step: 0.05, value: 0.25 })) ref.setInput(name, value)
  app.attachView(ref.hostView)
  try {
    app.tick()
    expect(host.querySelector('input')!.style.getPropertyValue('--slider-percent')).toBe('50%')
  } finally { ref.destroy(); app.destroy(); host.remove() }
})
