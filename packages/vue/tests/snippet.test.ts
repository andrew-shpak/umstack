import { createApp, h, nextTick } from 'vue'
import { snippetContract } from '../../core/test-support/snippet-contract.js'
import Snippet from '../src/Snippet.vue'

snippetContract('vue', async text => {
  const container = document.createElement('div')
  document.body.append(container)
  const app = createApp({ render: () => h(Snippet, null, { default: () => text }) })
  app.mount(container)
  await nextTick()
  return {
    container,
    flush: async () => { await Promise.resolve(); await nextTick() },
    destroy: () => app.unmount(),
  }
})
