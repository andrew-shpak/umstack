import { clickOnActivationKey } from '@umstack/core'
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
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
      class="listbox"
      role="listbox"
      [attr.aria-multiselectable]="selectionMode() === 'multiple' ? true : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmListbox {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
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
      [attr.aria-selected]="selected() ? 'true' : 'false'"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.data-selected]="selected() ? 'true' : null"
      [attr.data-active]="active() ? 'true' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [tabIndex]="disabled() ? -1 : 0"
      (keydown)="onKeydown($event)"
    >
      <ng-content />
    </div>
  `,
})
export class UmListboxItem {
  selected = input(false)
  active = input(false)
  disabled = input(false)

  protected onKeydown(event: KeyboardEvent) {
    if (!this.disabled()) clickOnActivationKey(event)
  }
}

@Component({
  selector: 'um-listbox-section',
  standalone: true,
  styles: [`:host { display: contents; }`],
  template: `
    <div class="listbox-section" role="group" [attr.aria-label]="ariaLabel() ?? title() ?? null">
      @if (title()) {
        <div class="listbox-section-title">{{ title() }}</div>
      }
      <ng-content />
    </div>
  `,
})
export class UmListboxSection {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  title = input<string>()
}
