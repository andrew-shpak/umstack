import { StrictMode, act } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { snippetContract } from '../../core/test-support/snippet-contract.js'
import { Snippet } from '../src/snippet.js'

snippetContract('react', async text => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  flushSync(() => root.render(<StrictMode><Snippet>{text}</Snippet></StrictMode>))
  return {
    container,
    flush: async () => { await act(async () => { await Promise.resolve() }) },
    destroy: () => flushSync(() => root.unmount()),
  }
})
