import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { snippetContract } from '../../core/test-support/snippet-contract.js'
import { UmSnippet } from '../dist/snippet.js'

snippetContract('angular', async text => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const container = document.createElement('div')
  document.body.append(container)
  const ref = createComponent(UmSnippet, {
    environmentInjector: app.injector,
    hostElement: container,
    projectableNodes: [[document.createTextNode(text)]],
  })
  app.attachView(ref.hostView)
  app.tick()
  return {
    container,
    flush: async () => { await Promise.resolve(); app.tick() },
    destroy: () => { ref.destroy(); app.destroy() },
  }
})
