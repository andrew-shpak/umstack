import '@umstack/core/css/floating-action'
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core'
import { cls } from '@umstack/core'
import type { FloatingActionOptions, FloatingActionPlacement, SemanticColor, Size } from '@umstack/core'

export type { FloatingActionOptions, FloatingActionPlacement }

@Component({
  selector: 'um-floating-action',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <button
      type="button"
      [class]="cls('floating-action', class())"
      [disabled]="disabled()"
      [attr.aria-label]="extended() ? null : label()"
      [attr.data-placement]="placement() ?? null"
      [attr.data-extended]="extended() ? '' : null"
      [attr.data-color]="color() ?? null"
      [attr.data-size]="size() ?? null"
      (click)="handleClick($event)"
    >
      <span #iconEl class="floating-action-icon" aria-hidden="true"><ng-content select="[icon]" /></span>
      @if (extended()) {
        <span class="floating-action-label">{{ label() }}</span>
      }
    </button>
  `,
})
export class UmFloatingAction {
  readonly label = input.required<string>()
  readonly extended = input(false)
  readonly placement = input<FloatingActionPlacement | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly disabled = input(false)
  readonly class = input<string | undefined>(undefined)

  readonly action = output<MouseEvent>()

  protected readonly cls = cls
  private readonly iconEl = viewChild<ElementRef<HTMLElement>>('iconEl')

  constructor() {
    afterRenderEffect(() => {
      const el = this.iconEl()?.nativeElement
      if (el) el.hidden = el.childNodes.length === 0
    })
  }

  protected handleClick(event: MouseEvent): void {
    if (this.disabled()) return
    this.action.emit(event)
  }
}
