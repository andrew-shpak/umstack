import '@umstack/core/css/switch'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  output,
} from '@angular/core'
import type { SemanticColor, Size } from '@umstack/core'

@Component({
  selector: 'um-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <label
      class="switch"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-readonly]="readOnly() ? 'true' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      @if (readOnly() && checked()) {
        <input type="hidden" [name]="name() ?? null" [value]="inputValue()" />
      }
      <input
        class="switch-input"
        type="checkbox"
        role="switch"
        [id]="switchId() ?? null"
        [name]="readOnly() ? null : name() ?? null"
        [value]="inputValue()"
        [checked]="checked()"
        [disabled]="disabled() || readOnly()"
        [attr.aria-readonly]="readOnly() ? 'true' : null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        [required]="required()"
        (change)="onChange($event)"
      />
      <span class="switch-wrapper" aria-hidden="true">
        <ng-content select="[startContent]">
        </ng-content>
        <span class="switch-thumb">
          <ng-content select="[thumbIcon]">
          </ng-content>
        </span>
        <ng-content select="[endContent]">
        </ng-content>
      </span>
      <span class="switch-label"><ng-content /></span>
    </label>
  `,
})
export class UmSwitch {
  readonly color = input<SemanticColor>('primary')
  readonly size = input<Size>('md')
  readonly disableAnimation = input(false)
  readonly switchId = input<string | undefined>(undefined)
  readonly name = input<string | undefined>(undefined)
  readonly value = input<string | undefined>(undefined)
  readonly checked = model(false)
  readonly disabled = input(false)
  readonly readOnly = input(false)
  readonly required = input(false)
  readonly ariaLabel = input<string | undefined>(undefined)
  readonly ariaLabelledby = input<string | undefined>(undefined)

  readonly checkedChange = output<boolean>()

  protected inputValue = () => this.value() ?? 'on'

  onChange(event: Event): void {
    const val = (event.target as HTMLInputElement).checked
    this.checked.set(val)
    this.checkedChange.emit(val)
  }
}
