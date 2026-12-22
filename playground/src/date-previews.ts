import { grid, section, showcase } from './showcase'

/* ── DatePicker ───────────────────────────────── */

export function calendarPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Keyboard navigation', '<um-calendar label="Appointment dates" locale="en-US" default-value="2026-09-15"></um-calendar><output aria-live="polite">Selected: 2026-09-15</output>'),
    section('Bounded selection', `<um-calendar label="Available dates" locale="en-US" default-value="2026-09-15" min="2026-09-10" max="2026-09-20" unavailable-dates='["2026-09-16"]'></um-calendar>`),
    section('Multiple months', '<um-calendar label="Travel dates" locale="uk-UA" default-value="2026-09-15" visible-months="2" show-month-and-year-pickers></um-calendar>'),
    section('Calendar systems', '<um-calendar label="Buddhist calendar" locale="th-TH-u-ca-buddhist" default-value="2026-09-15"></um-calendar>'),
  )
  c.querySelector('um-calendar')!.addEventListener('um-value-change', event => {
    c.querySelector('output')!.textContent = `Selected: ${(event as CustomEvent<{ value: string }>).detail.value}`
  })
}

export function dateInputPreview(c: HTMLElement) {
  c.innerHTML = showcase(
    section('Native form', `<um-form><um-date-input label="Birthday" name="birthday" locale="en-US" placeholder-value="2024-01-01" required clearable></um-date-input>
      <um-button type="submit">Save birthday</um-button><um-button type="reset">Reset birthday</um-button></um-form><output aria-live="polite">No submission</output>`),
    section('Locale order', '<um-date-input label="Ukrainian date" locale="uk-UA" default-value="2026-09-15"></um-date-input>'),
    section('Zoned date and time', '<um-date-input label="Meeting" locale="en-US" default-value="2026-09-15T15:45[Europe/Kyiv]" hour-cycle="12" clearable></um-date-input>'),
    section('Validation and readonly', `<um-date-input label="Availability" locale="en-US" default-value="2026-09-15" min="2026-09-10" max="2026-09-20" unavailable-dates='["2026-09-16"]'></um-date-input>
      <um-date-input label="Read only" locale="en-US" default-value="2026-09-15" readonly clearable></um-date-input>`),
  )
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    c.querySelector('output')!.textContent = `Saved: ${data.get('birthday')}`
  })
}

export function datePickerPreview(c: HTMLElement) {
  const VARIANTS = ['flat', 'bordered', 'faded', 'underlined'] as const
  const COLORS = ['default', 'primary', 'secondary', 'success', 'warning', 'danger'] as const

  c.innerHTML = showcase(
    section('Booking form', `<um-form><um-date-picker label="Booking date" name="booking" locale="en-US" default-value="2026-09-15" min="2026-09-10" max="2026-10-20" unavailable-dates='["2026-09-16"]' required clearable show-month-and-year-pickers></um-date-picker>
      <um-button type="submit">Save booking</um-button><um-button type="reset">Reset booking</um-button></um-form><output aria-live="polite">No submission</output>`),
    section('Variants', grid(
      VARIANTS.map(v =>
        `<um-date-picker variant="${v}" label-placement="outside" label="${v}" placeholder="Pick a date"></um-date-picker>`
      ).join('')
    )),
    section('Colors', grid(
      COLORS.map(color =>
        `<um-date-picker variant="bordered" color="${color}" label-placement="outside" label="${color}" placeholder="Focus to see ${color}"></um-date-picker>`
      ).join('')
    )),
    section('Sizes', grid([
      '<um-date-picker variant="bordered" size="sm" label-placement="outside" label="Small" placeholder="sm"></um-date-picker>',
      '<um-date-picker variant="bordered" size="md" label-placement="outside" label="Medium" placeholder="md"></um-date-picker>',
      '<um-date-picker variant="bordered" size="lg" label-placement="outside" label="Large" placeholder="lg"></um-date-picker>',
    ].join(''))),
    section('With min/max',
      grid('<um-date-picker variant="bordered" label-placement="outside" label="Within 2026" placeholder="2026 only" min="2026-01-01" max="2026-12-31"></um-date-picker>')
    ),
    section('States', grid([
      '<um-date-picker variant="bordered" label-placement="outside" label="With error" placeholder="Invalid" error-message="Please pick a future date"></um-date-picker>',
      '<um-date-picker variant="bordered" label-placement="outside" label="Disabled" placeholder="Disabled" disabled></um-date-picker>',
    ].join(''))),
  )
  c.querySelector('um-form')!.addEventListener('um-submit', event => {
    event.preventDefault()
    const data = (event as CustomEvent<{ data: FormData }>).detail.data
    c.querySelector('output')!.textContent = `Saved: ${data.get('booking')}`
  })
}
