import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { expect, it } from 'vitest'
import { UmSelect } from '../dist/select.js'

it('applies public accessibility input aliases to the compiled native select', async () => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const host = document.createElement('div')
  document.body.append(host)
  const ref = createComponent(UmSelect, { environmentInjector: app.injector, hostElement: host })
  app.attachView(ref.hostView)
  try {
    ref.setInput('aria-label', 'Delivery choice')
    ref.setInput('aria-labelledby', 'delivery-label')
    ref.setInput('aria-describedby', 'delivery-help delivery-help')
    ref.setInput('description', 'Choose one')
    app.tick()

    const select = host.querySelector('select')!
    const helper = host.querySelector('.select-helper')!
    expect(select.getAttribute('aria-label')).toBe('Delivery choice')
    expect(select.getAttribute('aria-labelledby')).toBe('delivery-label')
    expect(select.getAttribute('aria-describedby')).toBe(`${helper.id} delivery-help`)

    ref.setInput('errorMessage', 'Choose a supported option')
    ref.setInput('aria-describedby', undefined)
    app.tick()
    expect(select.getAttribute('aria-describedby')).toBe(helper.id)
    expect(select.getAttribute('aria-invalid')).toBe('true')
    expect(helper.textContent).toBe('Choose a supported option')
  } finally {
    ref.destroy()
    app.destroy()
    host.remove()
  }
})
