import '@umstack/core/css/badge'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
} from '@angular/core'
import type { BadgeVariant, SemanticColor, Size, BadgePlacement, BadgeShape } from '@umstack/core'

@Component({
  selector: 'um-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div class="badge-wrapper">
      <ng-content />
      <span
        class="badge"
        [attr.data-variant]="variant() || null"
        [attr.data-color]="color() || null"
        [attr.data-size]="size() || null"
        [attr.data-placement]="placement() || null"
        [attr.data-shape]="shape() || null"
        [attr.data-invisible]="invisible() ? 'true' : null"
        [attr.data-show-outline]="showOutline() === false ? 'false' : null"
        [attr.data-dot]="dot() ? '' : null"
        [attr.data-one-char]="isOneChar() && !dot() ? '' : null"
        [attr.data-disable-animation]="disableAnimation() ? '' : null"
      >{{ dot() ? '' : contentStr() }}</span>
    </div>
  `,
})
export class UmBadge {
  readonly content = input<string | number | undefined>(undefined)
  readonly variant = input<BadgeVariant | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly placement = input<BadgePlacement | undefined>(undefined)
  readonly shape = input<BadgeShape | undefined>(undefined)
  readonly invisible = input(false)
  readonly dot = input(false)
  readonly showOutline = input<boolean | undefined>(undefined)
  readonly disableAnimation = input(false)

  protected readonly contentStr = computed(() => this.content() != null ? String(this.content()) : '')
  protected readonly isOneChar = computed(() => this.contentStr().length === 1)
}
