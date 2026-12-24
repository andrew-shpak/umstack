import '@umstack/core/css/button'
import '@umstack/core/css/ripple'
import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  InjectionToken,
  input,
  type Signal,
} from '@angular/core'
import { triggerRipple } from '@umstack/core'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'

interface ButtonGroupContext {
  readonly variant: Signal<ButtonVariant | undefined>
  readonly color: Signal<SemanticColor | undefined>
  readonly size: Signal<Size | undefined>
  readonly radius: Signal<Radius | undefined>
  readonly disabled: Signal<boolean | undefined>
}

const BUTTON_GROUP_CONTEXT = new InjectionToken<ButtonGroupContext>('UM_BUTTON_GROUP_CONTEXT')

@Component({
  selector: 'um-btn',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <ng-template #spinnerTpl>
      <ng-content select="[slot=spinner]"><span class="btn-spinner" aria-hidden="true"></span></ng-content>
    </ng-template>
    <ng-template #contentTpl>
      @if (loading() && resolvedSpinnerPlacement() === 'start') {
        <ng-container [ngTemplateOutlet]="spinnerTpl" />
      }
      <ng-content />
      @if (loading() && resolvedSpinnerPlacement() === 'end') {
        <ng-container [ngTemplateOutlet]="spinnerTpl" />
      }
    </ng-template>
    @if (href()) {
      <a
        class="btn"
        [attr.href]="inactive() ? null : (href() ?? null)"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledby() ?? null"
        [attr.aria-describedby]="ariaDescribedby() ?? null"
        [attr.aria-disabled]="inactive() ? 'true' : null"
        [attr.aria-busy]="loading() ? 'true' : null"
        [attr.tabindex]="inactive() ? '-1' : null"
        [attr.title]="title() ?? null"
        [attr.data-variant]="resolvedVariant()"
        [attr.data-color]="resolvedColor()"
        [attr.data-size]="resolvedSize()"
        [attr.data-radius]="resolvedRadius()"
        [attr.data-full-width]="fullWidth() ? '' : null"
        [attr.data-icon-only]="iconOnly() ? '' : null"
        [attr.data-disable-animation]="disableAnimation() ? '' : null"
        [attr.data-loading]="loading() ? 'true' : null"
        [attr.data-disabled]="inactive() ? 'true' : null"
        (click)="onClick($event)"
        (pointerdown)="onPointerDown($event)"
      ><ng-container [ngTemplateOutlet]="contentTpl" /></a>
    } @else {
      <button
        class="btn"
        [attr.type]="resolvedType()"
        [disabled]="inactive()"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledby() ?? null"
        [attr.aria-describedby]="ariaDescribedby() ?? null"
        [attr.aria-busy]="loading() ? 'true' : null"
        [attr.name]="name() ?? null"
        [attr.value]="value() ?? null"
        [attr.form]="formId() ?? null"
        [attr.title]="title() ?? null"
        [attr.data-variant]="resolvedVariant()"
        [attr.data-color]="resolvedColor()"
        [attr.data-size]="resolvedSize()"
        [attr.data-radius]="resolvedRadius()"
        [attr.data-full-width]="fullWidth() ? '' : null"
        [attr.data-icon-only]="iconOnly() ? '' : null"
        [attr.data-disable-animation]="disableAnimation() ? '' : null"
        [attr.data-loading]="loading() ? 'true' : null"
        [attr.data-disabled]="inactive() ? 'true' : null"
        (click)="onClick($event)"
        (pointerdown)="onPointerDown($event)"
      ><ng-container [ngTemplateOutlet]="contentTpl" /></button>
    }
  `,
})
export class UmButton {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  variant = input<ButtonVariant>()
  color = input<SemanticColor>()
  size = input<Size>()
  radius = input<Radius>()
  disabled = input<boolean | undefined>(undefined)
  loading = input(false)
  fullWidth = input(false)
  iconOnly = input(false)
  disableAnimation = input(false)
  disableRipple = input(false)
  spinnerPlacement = input<'start' | 'end'>()
  href = input<string>()
  type = input<'button' | 'submit' | 'reset'>()
  name = input<string>()
  value = input<string>()
  formId = input<string>()
  title = input<string>()

  private readonly group = inject(BUTTON_GROUP_CONTEXT, { optional: true })

  protected readonly resolvedVariant = computed(() => this.variant() ?? this.group?.variant() ?? 'solid')
  protected readonly resolvedColor = computed(() => this.color() ?? this.group?.color() ?? 'default')
  protected readonly resolvedSize = computed(() => this.size() ?? this.group?.size() ?? 'md')
  protected readonly resolvedRadius = computed(() => this.radius() ?? this.group?.radius() ?? null)
  protected readonly resolvedDisabled = computed(() => this.disabled() ?? this.group?.disabled() ?? false)
  protected readonly inactive = computed(() => this.resolvedDisabled() || this.loading())
  protected readonly resolvedType = computed(() => this.type() ?? 'button')
  protected readonly resolvedSpinnerPlacement = computed(() => this.spinnerPlacement() ?? 'start')

  protected onClick(event: MouseEvent): void {
    if (this.inactive()) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return
    if (this.disableRipple() || this.disableAnimation() || this.inactive()) return
    const target = event.currentTarget
    if (target instanceof HTMLElement) triggerRipple(target, event)
  }
}

@Component({
  selector: 'um-btn-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  providers: [
    {
      provide: BUTTON_GROUP_CONTEXT,
      useExisting: forwardRef(() => UmButtonGroup),
    },
  ],
  template: `
    <div
      class="btn-group"
      role="group"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.aria-labelledby]="ariaLabelledby() ?? null"
      [attr.aria-describedby]="ariaDescribedby() ?? null"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-variant]="variant() ?? null"
      [attr.data-color]="color() ?? null"
      [attr.data-size]="size() ?? null"
      [attr.data-radius]="radius() ?? null"
      [attr.data-full-width]="fullWidth() ? '' : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmButtonGroup {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  variant = input<ButtonVariant>()
  color = input<SemanticColor>()
  size = input<Size>()
  radius = input<Radius>()
  disabled = input<boolean | undefined>(undefined)
  fullWidth = input(false)
}
