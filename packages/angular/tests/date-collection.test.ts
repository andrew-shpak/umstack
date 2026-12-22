import '@angular/compiler'
import {
  Component,
  createComponent,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { dateCollectionContract } from '../../core/test-support/date-collection-contract.js'
import type {
  CalendarContractProps,
  ContractComponents,
  DateCollectionHarness,
  DateInputContractProps,
  MultiAutocompleteContractProps,
} from '../../core/test-support/date-collection-contract.js'
import { UmCalendar } from '../dist/calendar.js'
import { UmDateInput } from '../dist/date-input.js'
import { UmMultiAutocomplete } from '../dist/multi-autocomplete.js'

class CalendarHost {
  readonly props = signal<CalendarContractProps>({})
  onValueChange(value: string): void {
    this.props().onValueChange?.(value)
  }
}
Component({
  standalone: true,
  imports: [UmCalendar],
  template: `
    <form>
      <um-calendar
        [value]="props().value"
        [defaultValue]="props().defaultValue"
        [focusedValue]="props().focusedValue"
        [defaultFocusedValue]="props().defaultFocusedValue"
        [locale]="props().locale"
        [calendar]="props().calendar"
        [firstDayOfWeek]="props().firstDayOfWeek"
        [visibleMonths]="props().visibleMonths"
        [fixedWeeks]="props().fixedWeeks"
        [min]="props().min"
        [max]="props().max"
        [unavailableDates]="props().unavailableDates"
        [isDateUnavailable]="props().isDateUnavailable"
        [disabled]="props().disabled"
        [readOnly]="props().readOnly"
        [label]="props().label"
        [description]="props().description"
        [errorMessage]="props().errorMessage"
        [showMonthAndYearPickers]="props().showMonthAndYearPickers"
        (valueChange)="onValueChange($event)"
      />
    </form>
  `,
})(CalendarHost)

class DateInputHost {
  readonly props = signal<DateInputContractProps>({})
  onValueChange(value: string): void {
    this.props().onValueChange?.(value)
  }
}
Component({
  standalone: true,
  imports: [UmDateInput],
  template: `
    <form>
      <um-date-input
        [value]="props().value"
        [defaultValue]="props().defaultValue"
        [placeholderValue]="props().placeholderValue"
        [locale]="props().locale"
        [calendar]="props().calendar"
        [granularity]="props().granularity"
        [hourCycle]="props().hourCycle"
        [timeZone]="props().timeZone"
        [hideTimeZone]="props().hideTimeZone"
        [min]="props().min"
        [max]="props().max"
        [unavailableDates]="props().unavailableDates"
        [isDateUnavailable]="props().isDateUnavailable"
        [disabled]="props().disabled"
        [readOnly]="props().readOnly"
        [required]="props().required"
        [name]="props().name"
        [label]="props().label"
        [description]="props().description"
        [errorMessage]="props().errorMessage"
        [validationBehavior]="props().validationBehavior"
        [clearable]="props().clearable"
        (valueChange)="onValueChange($event)"
      />
    </form>
  `,
})(DateInputHost)

class MultiAutocompleteHost {
  readonly props = signal<MultiAutocompleteContractProps>({ items: [] })
  onSelectionChange(keys: string[]): void {
    this.props().onSelectionChange?.(keys)
  }
}
Component({
  standalone: true,
  imports: [UmMultiAutocomplete],
  template: `
    <form>
      <um-multi-autocomplete
        [items]="props().items"
        [value]="props().value"
        [defaultValue]="props().defaultValue"
        [name]="props().name"
        [label]="props().label"
        [description]="props().description"
        [errorMessage]="props().errorMessage"
        [validationBehavior]="props().validationBehavior"
        [required]="props().required"
        [disabled]="props().disabled"
        (selectionChange)="onSelectionChange($event)"
      />
    </form>
  `,
})(MultiAutocompleteHost)

dateCollectionContract('Angular', async <Kind extends keyof ContractComponents>(
  host: HTMLElement,
  kind: Kind,
  initial: ContractComponents[Kind],
): Promise<DateCollectionHarness<Kind>> => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const HostComponent =
    kind === 'calendar' ? CalendarHost : kind === 'date-input' ? DateInputHost : MultiAutocompleteHost
  const ref = createComponent(HostComponent as typeof CalendarHost, {
    environmentInjector: app.injector,
    hostElement: host,
  })
  ref.instance.props.set(initial as CalendarContractProps)
  app.attachView(ref.hostView)
  const flush = async () => {
    app.tick()
    await Promise.resolve()
    app.tick()
  }
  return {
    async update(next) {
      ref.instance.props.set(next as CalendarContractProps)
      await flush()
    },
    flush,
    destroy() {
      ref.destroy()
      app.destroy()
    },
  }
})
