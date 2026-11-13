import { describeTooltipTrigger } from '@umstack/core'
import '@umstack/core/css/tooltip'
import {
  Component,
  input,
  viewChild,
  afterRenderEffect,
  ElementRef,
  OnDestroy,
} from '@angular/core'
import type { TooltipPlacement, TooltipColor, Radius } from '@umstack/core'

let tooltipCounter = 0

function getPlacementSide(placement: string): string {
  if (placement.startsWith('top')) return 'top'
  if (placement.startsWith('bottom')) return 'bottom'
  if (placement.startsWith('left')) return 'left'
  return 'right'
}

@Component({
  selector: 'um-tooltip',
  standalone: true,
  styles: [`:host { display: inline; }`],
  template: `
    <span
      #triggerEl
      class="tooltip-trigger"
      [style]="'anchor-name: ' + anchorName"
      [attr.aria-describedby]="!isDisabled() ? id : null"
      [attr.data-disabled]="isDisabled() ? '' : null"
      (pointerenter)="showTooltip(delay())"
      (pointerleave)="hideTooltip(closeDelay())"
      (focusin)="showTooltip(delay())"
      (focusout)="handleFocusout()"
      (keydown)="handleKeydown($event)"
    >
      <ng-content />
    </span>
    <div
      #tooltipEl
      [id]="id"
      class="tooltip"
      popover="manual"
      [attr.data-color]="color()"
      [attr.data-radius]="radius()"
      [attr.data-placement]="placement()"
      [attr.data-side]="side"
      [style]="'position-anchor: ' + anchorName + '; --tooltip-offset: ' + offset + 'px'"
      [attr.role]="!isDisabled() ? 'tooltip' : null"
      [attr.aria-hidden]="isDisabled() ? 'true' : null"
      [attr.data-disabled]="isDisabled() ? '' : null"
      [attr.data-show-arrow]="showArrow() ? '' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <span *ngIf="showArrow()" class="tooltip-arrow" aria-hidden="true"></span>
      <div class="tooltip-content">{{ content() }}</div>
    </div>
  `,
})
export class UmTooltip implements OnDestroy {
  content = input.required<string>()
  color = input<TooltipColor>()
  radius = input<Radius>('sm')
  placement = input<TooltipPlacement>('top')
  delay = input(0)
  closeDelay = input(0)
  showArrow = input(false)
  isDisabled = input(false)
  disableAnimation = input(false)

  private tooltipElRef = viewChild<ElementRef<HTMLElement>>('tooltipEl')
  private triggerElRef = viewChild<ElementRef<HTMLElement>>('triggerEl')
  private showTimeoutId: ReturnType<typeof setTimeout> | undefined
  private hideTimeoutId: ReturnType<typeof setTimeout> | undefined

  readonly id: string
  readonly anchorName: string
  readonly side: string
  readonly offset: number

  constructor() {
    const count = tooltipCounter++
    this.id = `um-tooltip-${count}`
    this.anchorName = `--um-tooltip-anchor-${count}`
    this.side = getPlacementSide(this.placement())
    this.offset = this.showArrow() ? 7 : 3

    afterRenderEffect(onCleanup => {
      const trigger = this.triggerElRef()?.nativeElement
      if (trigger && !this.isDisabled()) onCleanup(describeTooltipTrigger(trigger, this.id))
    })
  }

  private clearTimeouts() {
    if (this.showTimeoutId) { clearTimeout(this.showTimeoutId); this.showTimeoutId = undefined }
    if (this.hideTimeoutId) { clearTimeout(this.hideTimeoutId); this.hideTimeoutId = undefined }
  }

  showTooltip(delayMs: number) {
    if (this.isDisabled()) return
    this.clearTimeouts()
    this.showTimeoutId = setTimeout(() => {
      const el = this.tooltipElRef()?.nativeElement
      if (!el) return
      try { if (!el.matches(':popover-open')) el.showPopover() } catch {}
      el.setAttribute('data-open', '')
      this.triggerElRef()?.nativeElement?.setAttribute('data-open', '')
      this.showTimeoutId = undefined
    }, delayMs)
  }

  hideTooltip(delayMs: number) {
    this.clearTimeouts()
    this.hideTimeoutId = setTimeout(() => {
      const el = this.tooltipElRef()?.nativeElement
      if (!el) return
      try { if (el.matches(':popover-open')) el.hidePopover() } catch {}
      el.removeAttribute('data-open')
      this.triggerElRef()?.nativeElement?.removeAttribute('data-open')
      this.hideTimeoutId = undefined
    }, delayMs)
  }

  handleFocusout() {
    requestAnimationFrame(() => {
      if (!this.triggerElRef()?.nativeElement?.contains(document.activeElement)) {
        this.hideTooltip(this.closeDelay())
      }
    })
  }

  handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') this.hideTooltip(0)
  }

  ngOnDestroy() {
    this.clearTimeouts()
  }
}
