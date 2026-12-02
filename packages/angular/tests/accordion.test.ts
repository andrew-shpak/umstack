import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { it } from 'vitest'
import { expectDisabledSummaries } from '../../core/test-support/accordion-disabled.js'
import { UmAccordionItem } from '../dist/accordion.js'

it('does not toggle disabled items from click or keyboard activation', async () => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const container = document.createElement('div')
  document.body.append(container)
  const items = [true, false].map(disabled => {
    const host = document.createElement('div')
    container.append(host)
    const ref = createComponent(UmAccordionItem, { environmentInjector: app.injector, hostElement: host })
    ref.setInput('title', disabled ? 'Locked' : 'Open')
    ref.setInput('disabled', disabled)
    app.attachView(ref.hostView)
    return ref
  })
  try {
    app.tick()
    expectDisabledSummaries(container)
  } finally { items.forEach(ref => ref.destroy()); app.destroy(); container.remove() }
})
