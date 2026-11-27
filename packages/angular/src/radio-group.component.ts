import '@umstack/core/css/radio'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  type OutputRef,
} from '@angular/core'
import type { SemanticColor, Size, Orientation } from '@umstack/core'

@Component({
  selector: 'um-radio-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
      class="radio-group"
      role="radiogroup"
      [attr.data-orientation]="orientation() || null"
      [attr.data-disabled]="disabled() ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmRadioGroup {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  readonly name = input<string | undefined>(undefined)
  readonly value = model<string | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly orientation = input<Orientation | undefined>(undefined)
  readonly disabled = input(false)
  readonly required = input(false)

  readonly valueChange: OutputRef<string | undefined> = this.value
}
