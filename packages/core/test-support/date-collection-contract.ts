import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CalendarOptions } from '../src/calendar.js'
import type { DateFieldOptions } from '../src/date-field.js'
import type { AutocompleteItem, ValidationBehavior } from '../src/types.js'

interface FieldProps {
  name?: string
  label?: string
  description?: string
  errorMessage?: string
  validationBehavior?: ValidationBehavior
}
export interface CalendarContractProps extends CalendarOptions {
  label?: string
  description?: string
  errorMessage?: string
  showMonthAndYearPickers?: boolean
  onValueChange?: (value: string) => void
}
export interface DateInputContractProps extends DateFieldOptions, FieldProps {
  clearable?: boolean
  onValueChange?: (value: string) => void
}
export interface MultiAutocompleteContractProps extends FieldProps {
  items: readonly AutocompleteItem[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  required?: boolean
  disabled?: boolean
  onSelectionChange?: (keys: string[]) => void
}
export interface ContractComponents {
  calendar: CalendarContractProps
  'date-input': DateInputContractProps
  'multi-autocomplete': MultiAutocompleteContractProps
}
export interface DateCollectionHarness<Kind extends keyof ContractComponents> {
  /** Replace all component props on the mounted instance. */
  update(props: ContractComponents[Kind]): void | Promise<void>
  flush(): void | Promise<void>
  destroy(): void | Promise<void>
}

/** Mount the requested component inside a native form in `host`. */
export function dateCollectionContract(
  name: string,
  mount: <Kind extends keyof ContractComponents>(
    host: HTMLElement, kind: Kind, props: ContractComponents[Kind],
  ) => DateCollectionHarness<Kind> | Promise<DateCollectionHarness<Kind>>,
) {
  describe(`${name} date and multiple selection components`, () => {
    let host: HTMLElement
    let app: DateCollectionHarness<never> | undefined
    const start = async <Kind extends keyof ContractComponents>(kind: Kind, props: ContractComponents[Kind]) => {
      const harness = await mount(host, kind, props)
      app = harness as unknown as DateCollectionHarness<never>
      await harness.flush()
      return harness
    }
    // Focus moves and form resets run after the render that caused them.
    const settle = async () => {
      await app!.flush()
      await vi.advanceTimersByTimeAsync(0)
      await app!.flush()
    }
    const form = () => host.querySelector('form')!
    const day = (value: string) => host.querySelector<HTMLButtonElement>(`[data-date="${value}"]`)!
    const selected = () => [...host.querySelectorAll<HTMLElement>('[aria-selected="true"] [data-date]')].map(node => node.dataset.date)
    const segment = (type: string) => host.querySelector<HTMLInputElement>(`[data-segment="${type}"]`)!
    const active = () => document.activeElement as HTMLElement
    const key = async (value: string, init: KeyboardEventInit = {}) => {
      active().dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, ...init }))
      await settle()
    }
    const type = async (input: HTMLInputElement, value: string) => {
      input.focus()
      input.value = value
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await settle()
    }

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      // jsdom has no top layer. Browser tests cover popup visibility.
      for (const [method, state] of [['showPopover', 'open'], ['hidePopover', 'closed']] as const) {
        Object.defineProperty(HTMLElement.prototype, method, {
          configurable: true,
          value(this: HTMLElement) {
            this.dispatchEvent(Object.assign(new Event('toggle'), { newState: state }))
          },
        })
      }
      host = document.createElement('div')
      document.body.append(host)
    })
    afterEach(async () => {
      await app?.destroy()
      app = undefined
      document.body.replaceChildren()
      Reflect.deleteProperty(HTMLElement.prototype, 'showPopover')
      Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover')
      vi.useRealTimers()
    })

    it('Calendar moves one tab stop by keyboard and selects a date', async () => {
      const onValueChange = vi.fn()
      await start('calendar', { label: 'Travel dates', locale: 'en-US', defaultValue: '2024-03-31', onValueChange })
      expect(host.querySelector('.calendar')?.getAttribute('aria-label')).toBe('Travel dates')
      day('2024-03-31').focus()
      await key('PageUp')
      expect(active().dataset.date).toBe('2024-02-29')
      expect(host.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1)
      active().click()
      await settle()
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2024-02-29')
      expect(selected()).toEqual(['2024-02-29'])
    })

    it('Calendar keeps a controlled value and blocks unavailable or out-of-range days', async () => {
      const onValueChange = vi.fn()
      const props = { locale: 'en-US', value: '2026-09-15', min: '2026-09-10', max: '2026-09-20', unavailableDates: ['2026-09-16'], onValueChange }
      const calendar = await start('calendar', props)
      day('2026-09-16').click()
      day('2026-09-09').click()
      await settle()
      expect(onValueChange).not.toHaveBeenCalled()
      day('2026-09-17').click()
      await settle()
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2026-09-17')
      expect(selected()).toEqual(['2026-09-15'])
      await calendar.update({ ...props, value: '2026-09-17' })
      await settle()
      expect(selected()).toEqual(['2026-09-17'])
    })

    it('Calendar describes its group with the description, then with the error', async () => {
      const props = { locale: 'en-US', defaultValue: '2026-09-15', description: 'Weekdays only' }
      const describedBy = () => host.querySelector('.calendar')!.getAttribute('aria-describedby')
      const calendar = await start('calendar', props)
      expect(document.getElementById(describedBy()!)?.textContent).toBe('Weekdays only')
      await calendar.update({ ...props, errorMessage: 'Choose a date' })
      await settle()
      expect(document.getElementById(describedBy()!)?.textContent).toBe('Choose a date')
      await calendar.update({ locale: 'en-US', defaultValue: '2026-09-15' })
      await settle()
      expect(describedBy()).toBeNull()
    })

    it('Calendar pages months from its buttons and pickers without submitting the form', async () => {
      await start('calendar', { locale: 'en-US', defaultValue: '2026-09-15', showMonthAndYearPickers: true })
      const submit = vi.fn((event: Event) => event.preventDefault())
      form().addEventListener('submit', submit)
      host.querySelector<HTMLButtonElement>('[aria-label="Next month"]')!.click()
      await settle()
      expect(host.querySelector('.calendar-title')?.textContent).toBe('October 2026')
      const month = host.querySelector<HTMLSelectElement>('select[aria-label="Month"]')!
      month.value = '12'
      month.dispatchEvent(new Event('change', { bubbles: true }))
      await settle()
      expect(host.querySelector('.calendar-title')?.textContent).toBe('December 2026')
      expect(submit).not.toHaveBeenCalled()
    })

    it('DateInput advances through segments and submits one ISO value', async () => {
      const onValueChange = vi.fn()
      await start('date-input', { label: 'Birthday', name: 'date', locale: 'en-US', placeholderValue: '2024-01-01', required: true, onValueChange })
      expect(form().checkValidity()).toBe(false)
      expect(host.querySelector('label')?.htmlFor).toBe(segment('month').id)
      await type(segment('month'), '02')
      expect(active()).toBe(segment('day'))
      await type(segment('day'), '29')
      expect(new FormData(form()).get('date')).toBe('')
      await type(segment('year'), '2024')
      expect(new FormData(form()).getAll('date')).toEqual(['2024-02-29'])
      expect(form().checkValidity()).toBe(true)
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2024-02-29')
    })

    it('DateInput steps a segment by keyboard and restores its default on form reset', async () => {
      await start('date-input', { name: 'date', locale: 'en-US', defaultValue: '2026-09-15' })
      segment('day').focus()
      await key('ArrowUp')
      expect(new FormData(form()).get('date')).toBe('2026-09-16')
      expect(segment('day').getAttribute('aria-valuenow')).toBe('16')
      form().reset()
      await settle()
      expect(new FormData(form()).get('date')).toBe('2026-09-15')
      form().addEventListener('reset', event => event.preventDefault(), { once: true })
      segment('day').focus()
      await key('ArrowUp')
      form().reset()
      await settle()
      expect(new FormData(form()).get('date')).toBe('2026-09-16')
    })

    it('DateInput connects help and errors to every segment and clears its value', async () => {
      const props = { name: 'date', locale: 'en-US', defaultValue: '2026-09-15', description: 'First day of term', clearable: true }
      const field = await start('date-input', props)
      const described = () => segment('year').getAttribute('aria-describedby')?.split(' ').map(id => document.getElementById(id)?.textContent)
      expect(described()).toEqual(['First day of term'])
      await field.update({ ...props, errorMessage: 'Term has started' })
      await settle()
      expect(described()).toEqual(['First day of term', 'Term has started'])
      expect(segment('year').getAttribute('aria-invalid')).toBe('true')
      host.querySelector<HTMLButtonElement>('[aria-label="Clear date"]')!.click()
      await settle()
      expect(new FormData(form()).get('date')).toBe('')
      expect(host.querySelector('[data-segment]')).toBe(document.activeElement)
    })

    const items = [
      { value: 'kyiv', label: 'Kyiv' },
      { value: 'lviv', label: 'Lviv' },
      { value: 'odesa', label: 'Odesa', disabled: true },
    ]
    const combobox = () => host.querySelector<HTMLInputElement>('[role="combobox"]')!

    it('MultiAutocomplete selects by keyboard and submits repeated values before notifying', async () => {
      const submitted: FormDataEntryValue[][] = []
      const onSelectionChange = vi.fn(() => { submitted.push(new FormData(form()).getAll('cities')) })
      await start('multi-autocomplete', { items, label: 'Cities', name: 'cities', defaultValue: ['kyiv'], onSelectionChange })
      expect(host.querySelector('label')?.htmlFor).toBe(combobox().id)
      await type(combobox(), 'lv')
      expect([...host.querySelectorAll('[role="option"]')].map(option => option.textContent)).toEqual(['Lviv'])
      if (!combobox().getAttribute('aria-activedescendant')) await key('ArrowDown')
      await key('Enter')
      expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(['kyiv', 'lviv'])
      expect(submitted).toEqual([['kyiv', 'lviv']])
      expect(active()).toBe(combobox())
    })

    it('MultiAutocomplete removes tags and leaves controlled selection to its owner', async () => {
      const onSelectionChange = vi.fn()
      const props = { items, label: 'Cities', name: 'cities', value: ['kyiv', 'lviv'], onSelectionChange }
      const field = await start('multi-autocomplete', props)
      const remove = () => [...host.querySelectorAll<HTMLButtonElement>('.autocomplete-tags button')]
      expect(remove().map(button => button.getAttribute('aria-label'))).toEqual(['Remove Kyiv', 'Remove Lviv'])
      remove()[0]!.click()
      await settle()
      expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(['lviv'])
      expect(new FormData(form()).getAll('cities')).toEqual(['kyiv', 'lviv'])
      await field.update({ ...props, value: ['lviv'] })
      await settle()
      expect(new FormData(form()).getAll('cities')).toEqual(['lviv'])
      expect(remove()).toHaveLength(1)
    })

    it('MultiAutocomplete enforces native required validation', async () => {
      await start('multi-autocomplete', { items, label: 'Cities', name: 'cities', required: true })
      expect(form().checkValidity()).toBe(false)
      await type(combobox(), 'ky')
      if (!combobox().getAttribute('aria-activedescendant')) await key('ArrowDown')
      await key('Enter')
      expect(form().checkValidity()).toBe(true)
    })
  })
}
