import { createApp, h, nextTick } from 'vue'
import { mediaQueryContract } from '../../core/test-support/media-query-contract.js'
import { useReducedMotion } from '../src/media-query.js'

mediaQueryContract(host => {
  const app = createApp({
    setup() {
      const reduced = useReducedMotion()
      return () => h('output', String(reduced.value))
    },
  })
  app.mount(host)
  return { flush: nextTick, destroy: () => app.unmount() }
})
