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
import '@umstack/core/css/button'
import '@umstack/core/css/copy-button'

let nextId = 0
@Component({
  selector: 'um-copy-button',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <span class="copy-button-group"
      ><button
        type="button"
        [class]="cls('btn', 'copy-button', p.class)"
        [title]="p.title"
        [disabled]="p.disabled || !p.text || state() === 'pending'"
        [attr.aria-busy]="state() === 'pending' || undefined"
        [attr.aria-label]="
          p.iconOnly ? feedback || p.label || 'Copy' : undefined
        "
        [attr.aria-describedby]="id"
        [attr.data-state]="state()"
        [attr.data-variant]="p.variant ?? 'bordered'"
        [attr.data-color]="p.color ?? 'default'"
        [attr.data-size]="p.size ?? 'sm'"
        [attr.data-radius]="p.radius"
        [attr.data-icon-only]="p.iconOnly ? '' : undefined"
        [attr.data-disable-animation]="p.disableAnimation ? '' : undefined"
        (click)="controller?.copy()"
      >
        <span class="copy-button-icons" aria-hidden="true"
          ><svg
            class="copy-button-icon copy-button-copy-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path
              d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
            /></svg
          ><svg
            class="copy-button-icon copy-button-check-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="m5 12 4 4L19 6" /></svg
          ><svg
            class="copy-button-icon copy-button-error-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v5m0 3v.01" /></svg
          ><span
            class="copy-button-icon copy-button-pending-icon btn-spinner"
          ></span
        ></span>
        @if (!p.iconOnly) {
          <span class="copy-button-label">{{
            feedback || p.label || 'Copy'
          }}</span>
        }</button
      ><span
        [id]="id"
        class="copy-button-status"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        >{{ feedback }}</span
      ></span
    >
  `,
})
export class UmCopyButton {
  readonly text = input.required<string>()
  readonly label = input<string | undefined>(undefined)
  readonly pendingLabel = input<string | undefined>(undefined)
  readonly copiedLabel = input<string | undefined>(undefined)
  readonly errorLabel = input<string | undefined>(undefined)
  readonly title = input<string | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(false)
  readonly iconOnly = input<boolean | undefined>(false)
  readonly disableAnimation = input<boolean | undefined>(false)
  readonly size = input<Size | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly variant = input<ButtonVariant | undefined>(undefined)
  readonly resetDelay = input<number | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)
  readonly id = `um-copy-button-${++nextId}`
  readonly cls = cls
  get p() {
    return {
      text: this.text(),
      label: this.label(),
      pendingLabel: this.pendingLabel(),
      copiedLabel: this.copiedLabel(),
      errorLabel: this.errorLabel(),
      title: this.title(),
      disabled: this.disabled(),
      iconOnly: this.iconOnly(),
      disableAnimation: this.disableAnimation(),
      size: this.size(),
      color: this.color(),
      radius: this.radius(),
      variant: this.variant(),
      resetDelay: this.resetDelay(),
      class: this.class(),
    }
  }
  readonly copied = output<string>()
  readonly copyError = output<{ error: unknown; text: string }>()
  readonly state = signal<CopyState>('idle')
  controller: CopyController | undefined
  get feedback() {
    const p = this.p
    return this.state() === 'pending'
      ? (p.pendingLabel ?? 'Copying…')
      : this.state() === 'copied'
        ? (p.copiedLabel ?? 'Copied')
        : this.state() === 'error'
          ? (p.errorLabel ?? 'Copy failed')
          : ''
  }
  constructor() {
    effect(() => {
      this.text()
      this.disabled()
      this.controller?.sync()
    })
    inject(DestroyRef).onDestroy(() => this.controller?.dispose())
  }
  ngOnInit() {
    this.controller = new CopyController({
      text: () => this.text(),
      disabled: () => !!this.disabled(),
      resetDelay: () => this.resetDelay() ?? 2000,
      onStateChange: (value) => this.state.set(value),
      onCopy: (text) => this.copied.emit(text),
      onCopyError: (error, text) => this.copyError.emit({ error, text }),
    })
  }
}
