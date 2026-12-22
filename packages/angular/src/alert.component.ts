import '@umstack/core/css/alert'
import { xIcon } from '@umstack/core'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
} from '@angular/core'
import type { AlertVariant, SemanticColor, Radius } from '@umstack/core'

@Component({
  selector: 'um-alert',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    @if (!dismissed()) {
      <div
        class="alert"
        role="alert"
        [attr.data-variant]="variant()"
        [attr.data-color]="color()"
        [attr.data-radius]="radius() || null"
        [attr.data-dismissible]="dismissible() ? 'true' : null"
        [attr.data-dismissing]="dismissing() ? 'true' : null"
        (animationend)="onAnimationEnd()"
      >
        <span class="alert-icon"><ng-content select="[icon]" /></span>
        <div class="alert-body">
          @if (title()) {
            <div class="alert-title">{{ title() }}</div>
          }
          <div class="alert-description"><ng-content /></div>
        </div>
        @if (dismissible()) {
          <button
            type="button"
            class="alert-close"
            aria-label="Dismiss"
            (click)="handleDismiss()"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path [attr.d]="xIcon" />
            </svg>
          </button>
        }
      </div>
    }
  `,
})
export class UmAlert {
  protected readonly xIcon = xIcon

  readonly variant = input<AlertVariant>('flat')
  readonly color = input<SemanticColor>('default')
  readonly radius = input<Radius | undefined>(undefined)
  readonly title = input<string | undefined>(undefined)
  readonly dismissible = input(false)

  readonly dismiss = output<void>()

  protected readonly dismissing = signal(false)
  protected readonly dismissed = signal(false)

  handleDismiss(): void {
    this.dismissing.set(true)
  }

  onAnimationEnd(): void {
    if (this.dismissing()) {
      this.dismissed.set(true)
      this.dismissing.set(false)
      this.dismiss.emit()
    }
  }
}
