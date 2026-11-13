import '@umstack/core/css/toggle-button'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { ToggleVariant, SemanticColor, Size, Orientation } from '@umstack/core'

@Component({
  selector: 'um-toggle-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <button
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
      type="button"
      class="toggle-btn"
      [attr.aria-pressed]="isSelected() ? 'true' : 'false'"
      [attr.data-variant]="variant()"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-selected]="isSelected() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-icon-only]="iconOnly() ? '' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
      [disabled]="disabled()"
    >
      <ng-content />
    </button>
  `,
})
export class UmToggleButton {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  readonly variant = input<ToggleVariant>('default')
  readonly color = input<SemanticColor>('default')
  readonly size = input<Size>('md')
  readonly isSelected = input(false)
  readonly iconOnly = input(false)
  readonly disabled = input(false)
  readonly disableAnimation = input(false)
}

@Component({
  selector: 'um-toggle-button-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="toggle-btn-group"
      role="group"
      [attr.data-orientation]="orientation()"
    >
      <ng-content />
    </div>
  `,
})
export class UmToggleButtonGroup {
  readonly orientation = input<Orientation>('horizontal')
}
