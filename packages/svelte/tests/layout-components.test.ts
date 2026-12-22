import { flushSync, mount, tick, unmount } from 'svelte'
import { layoutComponentsContract } from '../../core/test-support/layout-components-contract.js'
import Harness from './LayoutComponentsHarness.svelte'

layoutComponentsContract('Svelte', (host, callbacks) => {
  const app = mount(Harness, { target: host, props: callbacks })
  const flush = async () => {
    flushSync()
    await tick()
  }
  return {
    flush,
    destroy: () => unmount(app),
  }
})
