import '@umstack/core/css/checkbox'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  output,
  viewChild,
  ElementRef,
  effect,
} from '@angular/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-checkbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <label
      class="checkbox"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-radius]="radius() || null"
      [attr.data-line-through]="lineThrough() ? '' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <span class="checkbox-icon-wrapper">
        <input
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
          #inputEl
          class="checkbox-input"
          type="checkbox"
          [name]="name() ?? null"
          [value]="value() ?? null"
          [checked]="checked()"
          [disabled]="disabled()"
          [readOnly]="readOnly()"
          [required]="required()"
          [attr.aria-checked]="indeterminate() ? 'mixed' : null"
          (change)="onChange($event)"
        />
        <span class="checkbox-icon" aria-hidden="true">
          <ng-content select="[icon]">
            <svg
              viewBox="0 0 24 24"
              width="1em"
              height="1em"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
            >
              <polyline points="4 12 10 18 20 6" />
            </svg>
          </ng-content>
        </span>
      </span>
      <span class="checkbox-label"><ng-content /></span>
    </label>
  `,
})
export class UmCheckbox {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly lineThrough = input(false)
  readonly disableAnimation = input(false)
  readonly name = input<string | undefined>(undefined)
  readonly value = input<string | undefined>(undefined)
  readonly checked = model(false)
  readonly indeterminate = input(false)
  readonly disabled = input(false)
  readonly readOnly = input(false)
  readonly required = input(false)

  readonly checkedChange = output<boolean>()

  readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('inputEl')

  constructor() {
    effect(() => {
      const el = this.inputEl().nativeElement
      el.indeterminate = this.indeterminate()
    })
  }

  onChange(event: Event): void {
    const val = (event.target as HTMLInputElement).checked
    this.checked.set(val)
    this.checkedChange.emit(val)
  }
}
