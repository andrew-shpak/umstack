import { flushSync, mount, tick, unmount } from 'svelte'
import { dateCollectionContract } from '../../core/test-support/date-collection-contract.js'
import Harness from './DateCollectionHarness.svelte'

dateCollectionContract('Svelte', (host, kind, props) => {
  const app = mount(Harness, { target: host, props: { kind, initial: props } })
  const flush = async () => {
    flushSync()
    await tick()
    await Promise.resolve()
    flushSync()
    await tick()
  }
  return {
    update: async (next) => {
      app.update(next)
      await flush()
    },
    flush,
    destroy: () => unmount(app),
  }
})
