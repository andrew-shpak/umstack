# Calendar, DateInput, and DatePicker

`Calendar` and `DateInput` are exported from `@umstack/web`, `@umstack/remix`, `@umstack/react`, `@umstack/svelte`, and `@umstack/solid` (with Vue and Angular root-barrel exports pending). `DatePicker` is available through `@umstack/remix` and `@umstack/web` and their `/date-picker` subpaths; other framework adapters retain their previous DatePicker behavior. Import `@umstack/web` to register all custom elements. When registering individual classes yourself, register `UmCalendar` as `um-calendar` before using `UmDatePicker`. Styles are included with the components and exposed through the corresponding `@umstack/core/css/*` subpaths.

## Date values and display

Values use ISO strings: `2026-09-15`, local date-time `2026-09-15T15:45`, or zoned date-time `2026-09-15T15:45[Europe/Kyiv]`. Zoned values serialize with their offset, seconds, and IANA zone. `locale` controls segment order, numbers, month names, and week starts; `calendar` overrides the locale's calendar system. Displaying a Buddhist year still produces a Gregorian ISO value.

`granularity` accepts `day`, `hour`, `minute`, or `second`. Dates default to day precision; date-times default to minute precision. `hourCycle` (`hour-cycle`) accepts 12 or 24, `timeZone` (`time-zone`) converts time values to an IANA zone, and `hideTimeZone` hides its display. Calendar selection preserves existing time and zone fields. `placeholderValue` supplies the date/time template for empty segments; it does not select a date. `placeholder` displays an empty-field hint when no description is supplied.

Date arithmetic and formatting use [@internationalized/date](https://react-aria.adobe.com/internationalized/date/).

## Remix

```tsx
import type { Handle } from '@remix-run/component'
import { Calendar, DateInput, DatePicker } from '@umstack/remix'

export function Booking(handle: Handle) {
  let date = '2026-09-15'
  return () => (
    <form>
      <DatePicker label="Booking date" name="booking" value={date}
        min="2026-09-10" max="2026-10-20" required
        unavailableDates={['2026-09-16']} locale="en-US"
        setup={{ variant: 'bordered', clearable: true }}
        onValueChange={next => { date = next; handle.update() }} />
      <DateInput label="Birthday" name="birthday" locale="uk-UA" />
      <Calendar label="Travel dates" defaultValue="2026-09-15" visibleMonths={2} />
      <button type="submit">Save</button>
      <button type="reset">Reset</button>
    </form>
  )
}
```

`value` is controlled: a completed edit calls `onValueChange`, and the parent must supply the accepted value. Use `defaultValue` for uncontrolled state. Partial input remains editable across unchanged props without emitting a completed value. Clearing emits an empty string. DateInput and DatePicker accept `startContent`, `endContent`, `class`, and `mix`; field appearance is configured through `setup` (`variant`, `color`, `size`, `radius`, `labelPlacement`, `clearable`, `fullWidth`). Calendar supports `color`, `class`, and `mix` directly.

## Web Components

```html
<um-date-picker label="Booking date" name="booking" locale="en-US"
  default-value="2026-09-15" min="2026-09-10" max="2026-10-20"
  unavailable-dates='["2026-09-16"]' required clearable
  show-month-and-year-pickers></um-date-picker>

<um-date-input label="Meeting" name="meeting" locale="en-US"
  default-value="2026-09-15T15:45[Europe/Kyiv]" hour-cycle="12">
</um-date-input>

<um-calendar label="Travel dates" default-value="2026-09-15"
  visible-months="2" first-day-of-week="mon"></um-calendar>
```

Read or assign `.value` to get/set the current value. The `value` attribute also sets current state; user edits do not rewrite it. `default-value` determines reset state, falling back to the initially supplied value. Programmatic assignments do not emit events. User completion or selection emits one bubbling `um-value-change` with `event.detail.value`. `isDateUnavailable` is a property accepting an ISO-date predicate; `unavailable-dates` is a JSON array. DateInput/DatePicker accept start content with `slot="start"`; other children become end content.

## Calendar interaction

`visibleMonths` (`visible-months`) displays 1–12 months. `fixedWeeks` (`fixed-weeks`) uses six grid rows. `showMonthAndYearPickers` enables direct month and year navigation. `focusedValue`/`defaultFocusedValue` set Remix keyboard focus separately from selection; `onFocusChange` reports it. Web exposes `focused-value`, `.focusedValue`, `.focusDate(value?)`, and `um-focus-change`.

Arrow keys move by day/week, Home/End move to the locale's week boundaries, PageUp/PageDown move by month, and Shift+PageUp/PageDown move by year. Enter/Space select. Only one day is in the tab sequence across visible months. Unavailable days remain focusable but cannot be selected; out-of-range days are disabled. Readonly calendars allow navigation without changing selection.

DateInput uses locale-ordered spinbuttons. Type numbers or use Up/Down to adjust a segment, Left/Right to move between segments, Home/End for segment bounds, and Delete/Backspace to clear a segment. Pasting a complete supported ISO value replaces the date. Segment labels and helper/error descriptions are associated with the visible inputs.

DatePicker opens through its calendar button, Alt+Down, or F4. Its nonmodal popup closes on selection, Escape, the close button, outside interaction, or focus leaving the component. Selection and explicit dismissal return focus to the calendar button. Keyboard behavior follows the [WAI date-picker pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/); the popup does not trap focus.

## Validation and forms

DateInput/DatePicker submit one canonical string under `name`. Partial or intrinsically invalid drafts serialize as an empty string. `required`, `min`, `max`, unavailable dates, and `errorMessage` participate in native validation. Date-only bounds include their entire day; time bounds compare time values. Out-of-range complete values remain editable but block native submission. Description and error text are associated with the visible segments, and a validation attempt focuses the first segment.

`validationBehavior="aria"` (`validation-behavior="aria"`) displays errors without native blocking. Web fields inherit this setting from `um-form`; Remix fields inherit aria behavior from a form with `noValidate`. Native reset restores defaults without emitting a change callback and respects canceled resets. Readonly fields submit unchanged values and do not block validation; disabled fields are omitted from FormData. Calendar alone does not submit a form value.

Presets, range selection, and externally controlled popup visibility are not included in this checkpoint.
