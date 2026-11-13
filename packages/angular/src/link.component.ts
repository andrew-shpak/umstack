import '@umstack/core/css/link'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
} from '@angular/core'
import type { LinkColor, LinkUnderline, Size } from '@umstack/core'

@Component({
  selector: 'um-link',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <a
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-describedby]="ariaDescribedby()"
      class="link"
      [attr.href]="disabled() ? null : href() || null"
      [attr.data-color]="color()"
      [attr.data-size]="size() || null"
      [attr.data-underline]="underline() || null"
      [attr.data-block]="block() ? '' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.target]="external() ? '_blank' : null"
      [attr.rel]="external() ? 'noreferrer' : null"
      [attr.aria-disabled]="disabled() || null"
      [attr.tabindex]="disabled() ? -1 : null"
    >
      <ng-content />
      @if (external() && showAnchorIcon()) {
        <span class="link-icon" aria-hidden="true">
          <svg
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" x2="21" y1="14" y2="3" />
          </svg>
        </span>
      }
    </a>
  `,
})
export class UmLink {
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  readonly href = input<string | undefined>(undefined)
  readonly color = input<LinkColor>('primary')
  readonly size = input<Size | undefined>(undefined)
  readonly underline = input<LinkUnderline | undefined>(undefined)
  readonly block = input(false)
  readonly disabled = input(false)
  readonly external = input(false)
  readonly showAnchorIcon = input(true)
  readonly disableAnimation = input(false)
}
