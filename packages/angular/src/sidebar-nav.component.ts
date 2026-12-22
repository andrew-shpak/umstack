import '@umstack/core/css/sidebar-nav'
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core'
import { cls } from '@umstack/core'
import type { SidebarNavGroupOptions, SidebarNavOptions } from '@umstack/core'

export type { SidebarNavGroupOptions, SidebarNavOptions }

@Component({
  selector: 'um-sidebar-nav',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <nav [class]="cls('sidebar-nav', class())" [attr.aria-label]="label()">
      <ng-content />
    </nav>
  `,
})
export class UmSidebarNav {
  readonly label = input.required<string>()
  readonly class = input<string | undefined>(undefined)

  protected readonly cls = cls
}

@Component({
  selector: 'um-sidebar-nav-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <details [class]="cls('sidebar-nav-group', class())" [open]="defaultOpen()">
      <summary class="sidebar-nav-title">{{ title() }}</summary>
      <div class="sidebar-nav-items"><ng-content /></div>
    </details>
  `,
})
export class UmSidebarNavGroup {
  readonly title = input.required<string>()
  readonly defaultOpen = input(false)
  readonly class = input<string | undefined>(undefined)

  protected readonly cls = cls
}
