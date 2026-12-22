import { createSignal, flush } from 'solid-js'
import { render } from '@solidjs/web'
import { describe, expect, it } from 'vitest'
import { dateCollectionContract } from '../../core/test-support/date-collection-contract.js'
import type {
  CalendarContractProps,
  ContractComponents,
  DateInputContractProps,
  MultiAutocompleteContractProps,
} from '../../core/test-support/date-collection-contract.js'
import { Calendar } from '../src/calendar.js'
import { DateInput } from '../src/date-input.js'
import { MultiAutocomplete } from '../src/multi-autocomplete.js'

dateCollectionContract('Solid', <Kind extends keyof ContractComponents>(
  host: HTMLElement,
  kind: Kind,
  initial: ContractComponents[Kind],
) => {
  const [props, setProps] = createSignal<ContractComponents[keyof ContractComponents]>({ ...initial })
  const destroy = render(() => (
    <form>
      {kind === 'calendar' && <Calendar {...(props() as CalendarContractProps)} />}
      {kind === 'date-input' && <DateInput {...(props() as DateInputContractProps)} />}
      {kind === 'multi-autocomplete' && <MultiAutocomplete {...(props() as MultiAutocompleteContractProps)} />}
    </form>
  ), host)
  const flushSolid = async () => {
    flush()
    await Promise.resolve()
    flush()
  }
  return {
    update: async next => {
      setProps(() => ({ ...next }))
      await flushSolid()
    },
    flush: flushSolid,
    destroy,
  }
})

describe('Solid date and collection specifics', () => {
  it('keeps calendar day buttons and date segments mounted across edits', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const dispose = render(() => (
      <div>
        <Calendar locale="en-US" defaultValue="2026-09-15" />
        <DateInput locale="en-US" defaultValue="2026-09-15" />
      </div>
    ), host)
    try {
      flush()
      const day16 = host.querySelector<HTMLButtonElement>('[data-date="2026-09-16"]')!
      const daySegment = host.querySelector<HTMLInputElement>('[data-segment="day"]')!
      day16.click()
      flush()
      expect(host.querySelector('[data-date="2026-09-16"]')).toBe(day16)
      expect(day16.dataset.selected).toBe('true')

      daySegment.focus()
      daySegment.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
      flush()
      expect(host.querySelector('[data-segment="day"]')).toBe(daySegment)
      expect(daySegment.value).toBe('16')
      expect(document.activeElement).toBe(daySegment)
    } finally {
      dispose()
      host.remove()
    }
  })
})
