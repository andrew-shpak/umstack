import '@umstack/core/css/button'
import '@umstack/core/css/button'
import { Component, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core'
import type { ButtonVariant, SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-btn',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-button
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
      [attr.variant]="variant()"
      [attr.color]="color()"
      [attr.size]="size()"
      [attr.radius]="radius()"
      [attr.disabled]="disabled() ? '' : null"
      [attr.loading]="loading() ? '' : null"
      [attr.full-width]="fullWidth() ? '' : null"
      [attr.icon-only]="iconOnly() ? '' : null"
      [attr.disable-animation]="disableAnimation() ? '' : null"
      [attr.disable-ripple]="disableRipple() ? '' : null"
      [attr.spinner-placement]="spinnerPlacement()"
      [attr.href]="href()"
      [attr.type]="type()"
      [attr.name]="name()"
      [attr.value]="value()"
      [attr.form]="formId()"
      [attr.title]="title()"
    >
      <ng-content select="[slot=spinner]" />
      <ng-content />
    </um-button>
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
  disabled = input(false)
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
}

@Component({
  selector: 'um-btn-group',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <um-button-group
      [attr.variant]="variant()"
      [attr.color]="color()"
      [attr.size]="size()"
      [attr.full-width]="fullWidth() ? '' : null"
    >
      <ng-content />
    </um-button-group>
  `,
})
export class UmButtonGroup {
  variant = input<ButtonVariant>()
  color = input<SemanticColor>()
  size = input<Size>()
  fullWidth = input(false)
}
