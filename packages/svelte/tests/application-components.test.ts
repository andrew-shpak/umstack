import { mount, unmount, tick, flushSync } from 'svelte'
import { applicationComponentsContract } from '../../core/test-support/application-components-contract.js'
import Harness from './ApplicationHarness.svelte'
applicationComponentsContract('Svelte', async (initial) => {
  const container = document.createElement('div')
  document.body.append(container)
  const app = mount(Harness, { target: container, props: { initial } })
  const flush = async () => {
    flushSync()
    await tick()
    await Promise.resolve()
    flushSync()
    await tick()
  }
  await flush()
  return {
    container,
    flush,
    update: async (next) => {
      app.update(next)
      await flush()
    },
    destroy: () => unmount(app),
  }
})
