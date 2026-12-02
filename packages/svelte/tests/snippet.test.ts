import { createRawSnippet, flushSync, mount, unmount } from 'svelte'
import { snippetContract } from '../../core/test-support/snippet-contract.js'
import Snippet from '../src/Snippet.svelte'

snippetContract('svelte', async text => {
  const container = document.createElement('div')
  document.body.append(container)
  const children = createRawSnippet(() => ({ render: () => `<span>${text}</span>` }))
  const app = mount(Snippet, { target: container, props: { children } })
  flushSync()
  return {
    container,
    flush: async () => { await Promise.resolve(); flushSync() },
    destroy: () => unmount(app),
  }
})
