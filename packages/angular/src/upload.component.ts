import { mergeAriaIds } from '@umstack/core'
import '@umstack/core/css/upload'
import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core'

let nextFieldId = 0

@Component({
  selector: 'um-upload',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="upload-wrapper"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-invalid]="errorMessage() ? 'true' : null"
    >
      @if (label()) {
        <label [attr.for]="fieldId()" class="upload-label">{{ label() }}</label>
      }

      <div
        class="upload-dropzone"
        [attr.data-disabled]="disabled() ? 'true' : null"
      >
        <input
        [id]="fieldId()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="mergeAriaIds(ariaDescribedby(), description() ? fieldId() + '-description' : undefined, errorMessage() ? fieldId() + '-error' : undefined)"
        [attr.aria-invalid]="!!errorMessage() || null"
          type="file"
          [name]="name() || null"
          [accept]="accept() || null"
          [multiple]="multiple()"
          [disabled]="disabled()"
          [required]="required()"
        />
        <svg
          aria-hidden="true"
          class="upload-dropzone-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
          />
        </svg>
        <p class="upload-dropzone-text">{{ placeholder() || 'Drop files here or click to browse' }}</p>
        @if (hint() || accept()) {
          <p class="upload-dropzone-hint">{{ hint() || accept() }}</p>
        }
      </div>

      @if (description()) {
        <p class="upload-description" [id]="fieldId() + '-description'">{{ description() }}</p>
      }
      @if (errorMessage()) {
        <p class="upload-error-message" [id]="fieldId() + '-error'">{{ errorMessage() }}</p>
      }
    </div>
  `,
})
export class UmUpload {
  readonly fieldId = input('um-upload-' + nextFieldId++)
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  protected readonly mergeAriaIds = mergeAriaIds
  readonly name = input<string | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly placeholder = input<string | undefined>(undefined)
  readonly hint = input<string | undefined>(undefined)
  readonly accept = input<string | undefined>(undefined)
  readonly multiple = input(false)
  readonly maxSize = input<number | undefined>(undefined)
  readonly maxFiles = input<number | undefined>(undefined)
  readonly disabled = input(false)
  readonly required = input(false)
}
