import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
  effect,
  inject,
  DestroyRef,
  TemplateRef,
} from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import {
  cls,
  CopyController,
  SearchInputController,
  bindStepper,
  statDirectionLabels,
  statDirectionSymbols,
} from '@umstack/core'
import type {
  Size,
  Radius,
  Shadow,
  SemanticColor,
  Orientation,
  LabelPlacement,
  InputVariant,
  ButtonVariant,
  StatDirection,
  StatTone,
  CopyState,
} from '@umstack/core'
import '@umstack/core/css/stepper'

let nextId = 0
@Component({
  selector: 'um-stepper-item',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <li
      [class]="cls('stepper-item', p.class)"
      [attr.data-value]="p.value"
      [attr.data-item-disabled]="p.disabled ? 'true' : 'false'"
      [attr.data-error-prop]="p.error ? 'true' : 'false'"
      [attr.data-completed-prop]="
        p.completed === undefined ? undefined : p.completed ? 'true' : 'false'
      "
    >
      <button
        type="button"
        class="stepper-trigger"
        [disabled]="p.disabled"
        [attr.aria-controls]="p.panelId"
        [attr.aria-label]="p.ariaLabel"
        [attr.data-label]="p.ariaLabel"
      >
        <span class="stepper-circle" aria-hidden="true"
          ><span class="stepper-number"></span>
          @if (!!p.icon) {
            <span class="stepper-icon"
              ><ng-container [ngTemplateOutlet]="p.icon"
            /></span>
          }
          <span class="stepper-check" hidden
            ><svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
            >
              <path d="m5 12 4 4L19 6" /></svg></span
          ><span class="stepper-error-icon" hidden
            ><svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="m12 3 10 18H2L12 3Z M12 9v5m0 3h.01" /></svg></span
          ><span class="stepper-pulse" hidden></span></span
        ><span class="stepper-label"
          ><span class="stepper-caption"></span
          ><span class="stepper-title">{{ p.title }}<ng-content /></span
        ></span>
      </button>
      @if (p.description != null) {
        <span class="stepper-description" [id]="id + '-description'">{{
          p.description
        }}</span>
      }
      @if (p.errorMessage != null) {
        <span
          class="stepper-error-message"
          role="status"
          [id]="id + '-error'"
          >{{ p.errorMessage }}</span
        >
      }
      <span class="stepper-connector" aria-hidden="true"></span>
    </li>
  `,
})
export class UmStepperItem {
  readonly value = input.required<string>()
  readonly title = input<string | undefined>(undefined)
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly panelId = input<string | undefined>(undefined)
  readonly ariaLabel = input<string | undefined>(undefined)
  readonly error = input<boolean | undefined>(false)
  readonly completed = input<boolean | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(false)
  readonly icon = input<TemplateRef<unknown> | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)
  readonly id = `um-stepper-item-${++nextId}`
  readonly cls = cls
  get p() {
    return {
      value: this.value(),
      title: this.title(),
      description: this.description(),
      errorMessage: this.errorMessage(),
      panelId: this.panelId(),
      ariaLabel: this.ariaLabel(),
      error: this.error(),
      completed: this.completed(),
      disabled: this.disabled(),
      icon: this.icon(),
      class: this.class(),
    }
  }
}
