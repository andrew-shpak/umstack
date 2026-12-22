import '@umstack/core/css/navbar'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
} from '@angular/core'
import type { NavbarMaxWidth } from '@umstack/core'

@Component({
  selector: 'um-navbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <header
      class="navbar"
      [attr.data-position]="position() || null"
      [attr.data-max-width]="maxWidth() || null"
      [attr.data-bordered]="bordered() ? '' : null"
      [attr.data-blurred]="blurred() ? '' : null"
    >
      <div class="navbar-container">
        <ng-content />
      </div>
    </header>
  `,
})
export class UmNavbar {
  readonly maxWidth = input<NavbarMaxWidth | undefined>(undefined)
  readonly bordered = input(false)
  readonly blurred = input(false)
  readonly position = input<'static' | 'sticky' | undefined>(undefined)
}

@Component({
  selector: 'um-navbar-brand',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div class="navbar-brand">
      <ng-content />
    </div>
  `,
})
export class UmNavbarBrand {}

@Component({
  selector: 'um-navbar-content',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div class="navbar-content" [attr.data-justify]="justify() || null">
      <ng-content />
    </div>
  `,
})
export class UmNavbarContent {
  readonly justify = input<'start' | 'center' | 'end' | undefined>(undefined)
}

@Component({
  selector: 'um-navbar-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div class="navbar-item" [attr.data-active]="active() ? 'true' : null">
      <ng-content />
    </div>
  `,
})
export class UmNavbarItem {
  readonly active = input(false)
}

@Component({
  selector: 'um-navbar-menu-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <button
      type="button"
      class="navbar-toggle"
      aria-label="Toggle navigation"
      [attr.aria-expanded]="isOpen() ? 'true' : 'false'"
      (click)="handleClick()"
    >
      <ng-content>
        <span class="navbar-toggle-icon" aria-hidden="true">&#x2630;</span>
      </ng-content>
    </button>
  `,
})
export class UmNavbarMenuToggle {
  readonly isOpen = input(false)
  readonly onChange = output<boolean>()

  handleClick() {
    this.onChange.emit(!this.isOpen())
  }
}

@Component({
  selector: 'um-navbar-menu',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="navbar-menu"
      role="menu"
      [attr.data-open]="isOpen() ? 'true' : null"
      [hidden]="!isOpen()"
    >
      <ng-content />
    </div>
  `,
})
export class UmNavbarMenu {
  readonly isOpen = input(false)
}
