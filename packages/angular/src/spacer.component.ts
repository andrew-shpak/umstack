import '@umstack/core/css/spacer'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'

@Component({
  selector: 'um-spacer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="spacer"
      [style.--spacer-x]="x() || null"
      [style.--spacer-y]="y() || null"
      aria-hidden="true"
      [attr.data-inline]="inline() ? '' : null"
    ></div>
  `,
})
export class UmSpacer {
  readonly x = input<string | undefined>(undefined)
  readonly y = input<string | undefined>(undefined)
  readonly inline = input(false)
}
