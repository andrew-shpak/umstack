import '@umstack/core/css/skeleton'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { Radius } from '@umstack/core'

@Component({
  selector: 'um-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="skeleton"
      [attr.data-loaded]="isLoaded() ? 'true' : null"
      [attr.data-radius]="radius() || null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmSkeleton {
  readonly isLoaded = input(false)
  readonly radius = input<Radius | undefined>(undefined)
  readonly disableAnimation = input(false)
}
