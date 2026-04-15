import '@umstack/core/css/listbox'
import {
  Component,
  input,
} from '@angular/core'

@Component({
  selector: 'um-listbox',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="listbox"
      role="listbox"
      [attr.aria-multiselectable]="selectionMode() === 'multiple' ? true : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmListbox {
  selectionMode = input<'single' | 'multiple'>()
}

@Component({
  selector: 'um-listbox-item',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div
      class="listbox-item"
      role="option"
      [attr.aria-selected]="selected() || null"
      [attr.data-selected]="selected() ? 'true' : null"
      [attr.data-active]="active() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [tabIndex]="disabled() ? -1 : 0"
    >
      <ng-content />
    </div>
  `,
})
export class UmListboxItem {
  selected = input(false)
  active = input(false)
  disabled = input(false)
}

@Component({
  selector: 'um-listbox-section',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div class="listbox-section" role="group">
      @if (title()) {
        <div class="listbox-section-title">{{ title() }}</div>
      }
      <ng-content />
    </div>
  `,
})
export class UmListboxSection {
  title = input<string>()
}
