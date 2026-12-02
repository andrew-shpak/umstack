import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it } from 'vitest'
import { expectDisabledSummaries } from '../../core/test-support/accordion-disabled.js'
import { Accordion, AccordionItem } from '../src/accordion.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

function mount() {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const draw = (label: string) => flushSync(() => root.render(
    <Accordion>
      <AccordionItem title="Locked" disabled>Hidden</AccordionItem>
      <AccordionItem title={label}>Shown</AccordionItem>
    </Accordion>,
  ))
  draw('Open')
  cleanup = () => flushSync(() => root.unmount())
  return { container, draw }
}

it('does not toggle disabled items from click or keyboard activation', () => {
  expectDisabledSummaries(mount().container)
})

it('keeps generated item keys stable across renders', () => {
  const { container, draw } = mount()
  const keys = () => [...container.querySelectorAll('details')].map(item => item.dataset.key)
  const before = keys()
  draw('Renamed')
  expect(keys()).toEqual(before)
  expect(new Set(before).size).toBe(2)
})
