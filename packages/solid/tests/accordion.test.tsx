import { render } from '@solidjs/web'
import { it } from 'vitest'
import { expectDisabledSummaries } from '../../core/test-support/accordion-disabled.js'
import { Accordion, AccordionItem } from '../src/accordion.js'

it('does not toggle disabled items from click or keyboard activation', () => {
  const container = document.createElement('div'); document.body.append(container)
  const dispose = render(() => (
    <Accordion>
      <AccordionItem title="Locked" disabled>Hidden</AccordionItem>
      <AccordionItem title="Open">Shown</AccordionItem>
    </Accordion>
  ), container)
  try { expectDisabledSummaries(container) } finally { dispose(); container.remove() }
})
