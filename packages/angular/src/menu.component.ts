import { clickOnActivationKey } from '@umstack/core'
import '@umstack/core/css/menu'
import {
  Component,
  input,
} from '@angular/core'

@Component({
  selector: 'um-menu',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()" class="menu" role="menu">
      <ng-content />
    </div>
  `,
})
export class UmMenu {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
}

@Component({
  selector: 'um-menu-item',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="menu-item"
      role="menuitem"
      [tabIndex]="disabled() ? -1 : 0"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-active]="active() ? 'true' : null"
      [attr.data-selected]="selected() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-danger]="danger() ? 'true' : null"
      (keydown)="onKeydown($event)"
    >
      <ng-content />
    </div>
  `,
})
export class UmMenuItem {
  active = input(false)
  selected = input(false)
  disabled = input(false)
  danger = input(false)

  protected onKeydown(event: KeyboardEvent) {
    if (!this.disabled()) clickOnActivationKey(event)
  }
}

@Component({
  selector: 'um-menu-section',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div class="menu-section" role="group" [attr.aria-label]="ariaLabel() ?? title() ?? null">
      @if (title()) {
        <div class="menu-section-title">{{ title() }}</div>
      }
      <ng-content />
    </div>
  `,
})
export class UmMenuSection {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  title = input<string>()
}

@Component({
  selector: 'um-menu-divider',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `<hr class="menu-divider" />`,
})
export class UmMenuDivider {}
