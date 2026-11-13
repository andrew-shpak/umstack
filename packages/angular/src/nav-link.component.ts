import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
  effect,
  inject,
  DestroyRef,
  TemplateRef,
} from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import {
  cls,
  CopyController,
  SearchInputController,
  bindStepper,
  statDirectionLabels,
  statDirectionSymbols,
} from '@umstack/core'
import type {
  Size,
  Radius,
  Shadow,
  SemanticColor,
  Orientation,
  LabelPlacement,
  InputVariant,
  ButtonVariant,
  StatDirection,
  StatTone,
  CopyState,
} from '@umstack/core'
import '@umstack/core/css/nav-link'

let nextId = 0
@Component({
  selector: 'um-nav-link',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <a
      [class]="cls('nav-link', p.class)"
      [attr.href]="p.disabled ? undefined : p.href"
      [title]="p.title"
      [attr.aria-label]="p.ariaLabel"
      [attr.aria-current]="p.active ? 'page' : undefined"
      [attr.aria-disabled]="p.disabled || undefined"
      [attr.tabindex]="p.disabled ? -1 : undefined"
      [attr.data-active]="p.active ? 'true' : undefined"
      [attr.data-disabled]="p.disabled ? 'true' : undefined"
      [attr.data-size]="p.size"
      [attr.data-disable-animation]="p.disableAnimation ? '' : undefined"
      (click)="click($event)"
      (auxclick)="block($event)"
      (keydown)="block($event)"
    >
      @if (!!p.icon) {
        <span class="nav-link-icon" aria-hidden="true"
          ><ng-container [ngTemplateOutlet]="p.icon"
        /></span>
      }
      @if (!!p.startContent) {
        <span class="nav-link-start"
          ><ng-container [ngTemplateOutlet]="p.startContent"
        /></span>
      }
      <span class="nav-link-label"><ng-content /></span>
      @if (!!p.endContent) {
        <span class="nav-link-end"
          ><ng-container [ngTemplateOutlet]="p.endContent"
        /></span>
      }
    </a>
  `,
})
export class UmNavLink {
  readonly href = input<string | undefined>(undefined)
  readonly title = input<string | undefined>(undefined)
  readonly ariaLabel = input<string | undefined>(undefined)
  readonly active = input<boolean | undefined>(false)
  readonly disabled = input<boolean | undefined>(false)
  readonly disableAnimation = input<boolean | undefined>(false)
  readonly size = input<Size | undefined>(undefined)
  readonly icon = input<TemplateRef<unknown> | undefined>(undefined)
  readonly startContent = input<TemplateRef<unknown> | undefined>(undefined)
  readonly endContent = input<TemplateRef<unknown> | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)
  readonly id = `um-nav-link-${++nextId}`
  readonly cls = cls
  get p() {
    return {
      href: this.href(),
      title: this.title(),
      ariaLabel: this.ariaLabel(),
      active: this.active(),
      disabled: this.disabled(),
      disableAnimation: this.disableAnimation(),
      size: this.size(),
      icon: this.icon(),
      startContent: this.startContent(),
      endContent: this.endContent(),
      class: this.class(),
    }
  }
  readonly activated = output<MouseEvent>()
  click(event: MouseEvent) {
    if (this.disabled()) {
      event.preventDefault()
      event.stopPropagation()
    } else this.activated.emit(event)
  }
  block(event: MouseEvent | KeyboardEvent) {
    if (
      this.disabled() &&
      (!('key' in event) || event.key === 'Enter' || event.key === ' ')
    )
      event.preventDefault()
  }
}
