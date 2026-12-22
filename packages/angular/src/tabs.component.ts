import '@umstack/core/css/tabs'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { TabsVariant, SemanticColor, Size, Radius } from '@umstack/core'

@Component({
  selector: 'um-tabs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="tabs"
      [attr.data-variant]="variant() || null"
      [attr.data-color]="color() || null"
      [attr.data-size]="size() || null"
      [attr.data-radius]="radius() || null"
      [attr.data-full-width]="fullWidth() ? '' : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmTabs {
  readonly variant = input<TabsVariant | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly fullWidth = input(false)
}

@Component({
  selector: 'um-tab-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="tabs-list"
      role="tablist"
      [attr.aria-label]="ariaLabel() || null"
    >
      <ng-content />
    </div>
  `,
})
export class UmTabList {
  readonly ariaLabel = input<string | undefined>(undefined)
}

@Component({
  selector: 'um-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <button
      type="button"
      class="tab"
      role="tab"
      [id]="'tab-' + tabId()"
      [attr.aria-selected]="selected() ? 'true' : 'false'"
      [attr.aria-controls]="'panel-' + tabId()"
      [attr.data-key]="tabId()"
      [attr.data-selected]="selected() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [disabled]="disabled()"
      [attr.tabindex]="selected() ? 0 : -1"
    >
      <ng-content />
    </button>
  `,
})
export class UmTab {
  readonly tabId = input.required<string>()
  readonly selected = input(false)
  readonly disabled = input(false)
}

@Component({
  selector: 'um-tab-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="tab-panel"
      role="tabpanel"
      [id]="'panel-' + tabId()"
      [attr.aria-labelledby]="'tab-' + tabId()"
      [attr.data-key]="tabId()"
      [attr.data-hidden]="hidden() ? 'true' : null"
      [hidden]="hidden()"
    >
      <ng-content />
    </div>
  `,
})
export class UmTabPanel {
  readonly tabId = input.required<string>()
  readonly hidden = input(false)
}
