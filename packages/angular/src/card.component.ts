import '@umstack/core/css/card'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { CardRadius, Shadow } from '@umstack/core'

@Component({
  selector: 'um-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="card"
      [attr.data-radius]="radius() || null"
      [attr.data-shadow]="shadow() || null"
      [attr.data-full-width]="fullWidth() ? '' : null"
      [attr.data-hoverable]="hoverable() ? '' : null"
      [attr.data-pressable]="pressable() ? '' : null"
      [attr.data-blurred]="blurred() ? '' : null"
      [attr.data-footer-blurred]="footerBlurred() ? '' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmCard {
  readonly radius = input<CardRadius | undefined>(undefined)
  readonly shadow = input<Shadow | undefined>(undefined)
  readonly fullWidth = input(false)
  readonly hoverable = input(false)
  readonly pressable = input(false)
  readonly blurred = input(false)
  readonly footerBlurred = input(false)
  readonly disableAnimation = input(false)
  readonly disabled = input(false)
}

@Component({
  selector: 'um-card-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="card-header">
      <ng-content />
    </header>
  `,
})
export class UmCardHeader {}

@Component({
  selector: 'um-card-body',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card-body">
      <ng-content />
    </div>
  `,
})
export class UmCardBody {}

@Component({
  selector: 'um-card-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="card-footer">
      <ng-content />
    </footer>
  `,
})
export class UmCardFooter {}
