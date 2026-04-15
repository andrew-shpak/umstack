import '@umstack/core/css/divider'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { Orientation } from '@umstack/core'

@Component({
  selector: 'um-divider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <hr
      class="divider"
      role="separator"
      [attr.aria-orientation]="orientation() ?? 'horizontal'"
      [attr.data-orientation]="orientation() || null"
      [attr.data-color]="color() || null"
    />
  `,
})
export class UmDivider {
  readonly orientation = input<Orientation | undefined>(undefined)
  readonly color = input<'primary' | 'secondary' | undefined>(undefined)
}
