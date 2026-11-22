import '@angular/compiler'
import { Component, createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { mediaQueryContract } from '../../core/test-support/media-query-contract.js'
import { injectReducedMotion } from '../dist/index.js'

class Example {
  readonly reduced = injectReducedMotion()
}
Component({ template: '<output>{{ reduced() }}</output>' })(Example)

mediaQueryContract(async host => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const ref = createComponent(Example, { environmentInjector: app.injector, hostElement: host })
  app.attachView(ref.hostView)
  return {
    async flush() {
      app.tick()
      await Promise.resolve()
      app.tick()
    },
    destroy() {
      ref.destroy()
      app.destroy()
    },
  }
})
