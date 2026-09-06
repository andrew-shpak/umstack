import { flushSync, mount, tick, unmount } from 'svelte'
import { checkboxGroupContract } from '../../core/test-support/checkbox-group-contract.js'
import Harness from './CheckboxGroupHarness.svelte'

checkboxGroupContract('Svelte', async initial => {
  const container = document.createElement('div')
  document.body.append(container)
  const app = mount(Harness, { target: container, props: { initial } })
  const flush = async () => { flushSync(); await tick(); flushSync(); await tick() }
  await flush()
  return { container, flush, update: async next => { app.update(next); await flush() }, destroy: () => unmount(app) }
})
