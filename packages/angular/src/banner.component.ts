import '@umstack/core/css/banner'
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core'
import { cls, xIcon } from '@umstack/core'
import type { BannerOptions, SemanticColor } from '@umstack/core'

export type { BannerOptions }

@Component({
  selector: 'um-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      [class]="cls('banner', class())"
      role="region"
      [attr.aria-label]="label() || 'Announcement'"
      [attr.data-color]="color() ?? null"
      [attr.data-dismissible]="dismissible() ? '' : null"
      [hidden]="dismissed()"
    >
      <div class="banner-content"><ng-content /></div>
      <div #actionsEl class="banner-actions" hidden><ng-content select="[actions]" /></div>
      @if (dismissible()) {
        <button
          type="button"
          class="banner-close"
          [attr.aria-label]="closeLabel() || 'Dismiss'"
          (click)="handleDismiss()"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path [attr.d]="xIcon" />
          </svg>
        </button>
      }
    </div>
  `,
})
export class UmBanner {
  readonly label = input<string | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly dismissible = input(false)
  readonly closeLabel = input<string | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)

  readonly dismiss = output<void>()

  protected readonly cls = cls
  protected readonly xIcon = xIcon
  protected readonly dismissed = signal(false)
  private readonly actionsEl = viewChild<ElementRef<HTMLElement>>('actionsEl')

  constructor() {
    afterRenderEffect(() => {
      const el = this.actionsEl()?.nativeElement
      if (el) el.hidden = el.childNodes.length === 0
    })
  }

  protected handleDismiss(): void {
    if (this.dismissed()) return
    this.dismissed.set(true)
    this.dismiss.emit()
  }
}
