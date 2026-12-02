import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { expect, it, vi } from 'vitest'
import { UmChip } from '../dist/chip.js'

it('disables the close button of a disabled chip', async () => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const host = document.createElement('div')
  document.body.append(host)
  const ref = createComponent(UmChip, { environmentInjector: app.injector, hostElement: host, projectableNodes: [[document.createTextNode('Tag')]] })
  ref.setInput('closeable', true)
  ref.setInput('disabled', true)
  app.attachView(ref.hostView)
  const close = vi.fn()
  ref.instance.close.subscribe(close)
  try {
    app.tick()
    const button = host.querySelector<HTMLButtonElement>('.chip-close')!
    expect(button.disabled).toBe(true)
    button.click()
    expect(close).not.toHaveBeenCalled()
  } finally { ref.destroy(); app.destroy(); host.remove() }
})
