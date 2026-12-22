import { act, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { dateCollectionContract } from '../../core/test-support/date-collection-contract.js'
import type { ContractComponents } from '../../core/test-support/date-collection-contract.js'
import { Calendar } from '../src/calendar.js'
import { DateInput } from '../src/date-input.js'
import { MultiAutocomplete } from '../src/multi-autocomplete.js'

const testGlobal = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
const runAct = async (fn: () => void | Promise<void>) => {
  testGlobal.IS_REACT_ACT_ENVIRONMENT = true
  try {
    await act(fn)
  } finally {
    delete testGlobal.IS_REACT_ACT_ENVIRONMENT
  }
}

dateCollectionContract('React', async (host, kind, initialProps) => {
  const root = createRoot(host)
  let currentProps = initialProps

  const renderComponent = () => {
    if (kind === 'calendar') {
      return <Calendar {...(currentProps as ContractComponents['calendar'])} />
    }
    if (kind === 'date-input') {
      return <DateInput {...(currentProps as ContractComponents['date-input'])} />
    }
    return <MultiAutocomplete {...(currentProps as ContractComponents['multi-autocomplete'])} />
  }

  const draw = () =>
    runAct(async () => {
      root.render(
        <StrictMode>
          <form>{renderComponent()}</form>
        </StrictMode>,
      )
    })

  await draw()

  return {
    update: async next => {
      currentProps = next
      await draw()
    },
    flush: () => runAct(async () => {
      await Promise.resolve()
    }),
    destroy: () => runAct(async () => {
      root.unmount()
    }),
  }
})

it('restores rejected controlled edits in DateInput and renders date/collection components via SSR', async () => {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const onValueChange = vi.fn()

  try {
    await runAct(async () => {
      root.render(
        <StrictMode>
          <form>
            <DateInput name="date" locale="en-US" value="2026-09-15" onValueChange={onValueChange} />
          </form>
        </StrictMode>,
      )
    })
    const day = host.querySelector<HTMLInputElement>('[data-segment="day"]')!
    day.focus()
    await runAct(async () => {
      day.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
    })
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2026-09-16')
    expect(day.value).toBe('15')
    expect(new FormData(host.querySelector('form')!).get('date')).toBe('2026-09-15')

    const html = renderToString(
      <div>
        <Calendar locale="en-US" defaultValue="2026-09-15" />
        <DateInput locale="en-US" defaultValue="2026-09-15" />
        <MultiAutocomplete items={[{ value: 'kyiv', label: 'Kyiv' }]} defaultValue={['kyiv']} />
      </div>,
    )
    expect(html).toContain('calendar-grid')
    expect(html).toContain('date-input-segments')
    expect(html).toContain('autocomplete-wrapper')
  } finally {
    await runAct(async () => {
      root.unmount()
    })
    host.remove()
  }
})

it('moves focus to the first DateInput segment on every rejected submission', async () => {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)

  try {
    await runAct(async () => {
      root.render(
        <form>
          <DateInput name="date" locale="en-US" required />
          <button type="submit">Save</button>
        </form>,
      )
    })
    const form = host.querySelector('form')!
    const submit = host.querySelector('button')!
    const first = host.querySelector<HTMLInputElement>('[data-segment]')!

    for (let attempt = 0; attempt < 2; attempt++) {
      submit.focus()
      await runAct(async () => {
        form.reportValidity()
      })
      expect(document.activeElement, `attempt ${attempt + 1}`).toBe(first)
    }
  } finally {
    await runAct(async () => {
      root.unmount()
    })
    host.remove()
  }
})
