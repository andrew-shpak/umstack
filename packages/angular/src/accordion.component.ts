import '@umstack/core/css/accordion'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'
import type { AccordionVariant, SelectionMode } from '@umstack/core'

@Component({
  selector: 'um-accordion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="accordion"
      [attr.data-variant]="variant() || null"
      [attr.data-show-divider]="showDivider() ? 'true' : null"
      [attr.data-compact]="compact() ? 'true' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmAccordion {
  readonly variant = input<AccordionVariant | undefined>(undefined)
  readonly selectionMode = input<SelectionMode | undefined>(undefined)
  readonly showDivider = input(false)
  readonly compact = input(false)
  readonly disableAnimation = input(false)
}

@Component({
  selector: 'um-accordion-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <details
      class="accordion-item"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [open]="defaultOpen() || null"
    >
      <summary
        class="accordion-trigger"
        [attr.aria-disabled]="disabled() || null"
        [attr.tabindex]="disabled() ? -1 : null"
        (click)="onSummaryClick($event)"
      >
        <h2 class="accordion-heading">
          <span class="accordion-title-wrapper">
            <span class="accordion-title">{{ title() }}</span>
            @if (subtitle()) {
              <span class="accordion-subtitle">{{ subtitle() }}</span>
            }
          </span>
        </h2>
        <span class="accordion-trigger-icon" aria-hidden="true">
          <svg
            aria-hidden="true"
            fill="none"
            height="1em"
            viewBox="0 0 24 24"
            width="1em"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
          >
            <path d="M15.5 19l-7-7 7-7" />
          </svg>
        </span>
      </summary>
      <div class="accordion-content">
        <ng-content />
      </div>
    </details>
  `,
})
export class UmAccordionItem {
  readonly title = input.required<string>()
  readonly subtitle = input<string | undefined>(undefined)
  readonly disabled = input(false)
  readonly defaultOpen = input(false)

  /** Keyboard activation of a summary dispatches click; CSS only blocks the pointer. */
  protected onSummaryClick(event: Event): void {
    if (this.disabled()) event.preventDefault()
  }
}
