import { render } from '@solidjs/web'
import { flush } from 'solid-js'
import { snippetContract } from '../../core/test-support/snippet-contract.js'
import { Snippet } from '../src/snippet.js'

snippetContract('solid', async text => {
  const container = document.createElement('div')
  document.body.append(container)
  const dispose = render(() => <Snippet>{text}</Snippet>, container)
  return {
    container,
    flush: async () => { await Promise.resolve(); flush() },
    destroy: dispose,
  }
})
