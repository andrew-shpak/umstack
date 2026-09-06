import '@umstack/core/css/form'
import { Component, input, output } from '@angular/core'
import type { ValidationBehavior } from '@umstack/core'

@Component({
  selector: 'um-form',
  standalone: true,
  template: `
    <form
      class="form"
      [attr.novalidate]="validationBehavior() !== 'native' ? '' : null"
      [attr.data-inline]="inline() ? 'true' : null"
      (submit)="submit.emit($event)"
      (reset)="reset.emit($event)"
      (invalid)="invalid.emit($event)"
    >
      <ng-content />
    </form>
  `,
})
export class UmForm {
  validationBehavior = input<ValidationBehavior>('native')
  inline = input(false)
  submit = output<SubmitEvent>()
  reset = output<Event>()
  invalid = output<Event>()
}
