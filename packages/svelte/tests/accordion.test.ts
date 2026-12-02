import { flushSync, mount, unmount } from 'svelte'
import { it } from 'vitest'
import { expectDisabledSummaries } from '../../core/test-support/accordion-disabled.js'
import Harness from './AccordionDisabledHarness.svelte'

it('does not toggle disabled items from click or keyboard activation', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = mount(Harness, { target: container })
  try {
    flushSync()
    expectDisabledSummaries(container)
  } finally { await unmount(app); container.remove() }
})
