import '@umstack/core/css/radio'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  inject,
  computed,
  Optional,
} from '@angular/core'
import type { SemanticColor, Size } from '@umstack/core'
import { UmRadioGroup } from './radio-group.component.js'

@Component({
  selector: 'um-radio',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <label
      class="radio"
      [attr.data-color]="resolvedColor()"
      [attr.data-size]="resolvedSize()"
    >
      <input
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
        class="radio-input"
        type="radio"
        [name]="resolvedName()"
        [value]="value()"
        [checked]="resolvedChecked()"
        [disabled]="resolvedDisabled()"
        [required]="resolvedRequired()"
        (change)="onChange()"
      />
      <span class="radio-label-wrapper">
        <span class="radio-label"><ng-content /></span>
        @if (description()) {
          <span class="radio-description">{{ description() }}</span>
        }
      </span>
    </label>
  `,
})
export class UmRadio {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  private readonly group = inject(UmRadioGroup, { optional: true })

  readonly value = input.required<string>()
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly disabled = input(false)
  readonly description = input<string | undefined>(undefined)

  protected readonly resolvedColor = computed(() => this.color() ?? this.group?.color())
  protected readonly resolvedSize = computed(() => this.size() ?? this.group?.size())
  protected readonly resolvedName = computed(() => this.group?.name())
  protected readonly resolvedDisabled = computed(() => Boolean(this.group?.disabled() || this.disabled()))
  protected readonly resolvedRequired = computed(() => Boolean(this.group?.required()))
  protected readonly resolvedChecked = computed(() => {
    const groupValue = this.group?.value()
    return groupValue !== undefined ? groupValue === this.value() : undefined
  })

  onChange(): void {
    if (this.group) {
      this.group.value.set(this.value())
      this.group.valueChange.emit(this.value())
    }
  }
}
