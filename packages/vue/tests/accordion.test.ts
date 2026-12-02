import { createApp, h, nextTick } from 'vue'
import { it } from 'vitest'
import { expectDisabledSummaries } from '../../core/test-support/accordion-disabled.js'
import Accordion from '../src/Accordion.vue'
import AccordionItem from '../src/AccordionItem.vue'

it('does not toggle disabled items from click or keyboard activation', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const app = createApp({ render: () => h(Accordion, null, () => [
    h(AccordionItem, { title: 'Locked', disabled: true }, () => 'Hidden'),
    h(AccordionItem, { title: 'Open' }, () => 'Shown'),
  ]) })
  try {
    app.mount(container); await nextTick()
    expectDisabledSummaries(container)
  } finally { app.unmount(); container.remove() }
})
