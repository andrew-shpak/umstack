import '@umstack/core/css/toast'
import {
  Component,
  input,
  output,
} from '@angular/core'
import type { SemanticColor, ToastVariant, ToastPlacement } from '@umstack/core'

@Component({
  selector: 'um-toast-region',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="toast-region"
      role="region"
      [attr.aria-label]="label() || 'Notifications'"
      [attr.data-placement]="placement() || null"
      aria-live="polite"
    >
      <ng-content />
    </div>
  `,
})
export class UmToastRegion {
  placement = input<ToastPlacement>()
  label = input<string | undefined>(undefined)
}

@Component({
  selector: 'um-toast',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="toast"
      role="alert"
      [attr.data-variant]="variant() || null"
      [attr.data-color]="color() || null"
      [attr.data-exiting]="exiting() ? 'true' : null"
    >
      <ng-content select="[icon]" />
      <div class="toast-body">
        <ng-content select="[title]" />
        <ng-content />
      </div>
      @if (closeable()) {
        <button type="button" class="toast-close" aria-label="Dismiss" (click)="close.emit()">
          <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
          </svg>
        </button>
      }
      @if (duration() && duration()! > 0) {
        <div class="toast-progress" aria-hidden="true" [style.--toast-duration]="duration() + 'ms'"></div>
      }
    </div>
  `,
})
export class UmToast {
  color = input<SemanticColor>()
  variant = input<ToastVariant>()
  closeable = input(false)
  exiting = input(false)
  duration = input<number>()
  close = output<void>()
}
