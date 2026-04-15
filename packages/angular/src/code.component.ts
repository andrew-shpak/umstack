import '@umstack/core/css/code'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-code',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <code
      class="code"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-radius]="radius() || null"
    >
      <ng-content />
    </code>
  `,
})
export class UmCode {
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
}
