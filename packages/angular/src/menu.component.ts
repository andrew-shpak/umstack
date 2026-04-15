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
    <div class="menu" role="menu">
      <ng-content />
    </div>
  `,
})
export class UmMenu {}

@Component({
  selector: 'um-menu-item',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="menu-item"
      role="menuitem"
      [tabIndex]="disabled() ? -1 : 0"
      [attr.data-active]="active() ? 'true' : null"
      [attr.data-selected]="selected() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-danger]="danger() ? 'true' : null"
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
}

@Component({
  selector: 'um-menu-section',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div class="menu-section" role="group">
      @if (title()) {
        <div class="menu-section-title">{{ title() }}</div>
      }
      <ng-content />
    </div>
  `,
})
export class UmMenuSection {
  title = input<string>()
}

@Component({
  selector: 'um-menu-divider',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `<div class="menu-divider" role="separator"></div>`,
})
export class UmMenuDivider {}
