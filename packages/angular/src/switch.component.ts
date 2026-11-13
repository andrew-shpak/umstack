import '@umstack/core/css/switch'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  model,
  viewChild,
  ElementRef,
  afterNextRender,
  DestroyRef,
  inject,
} from '@angular/core'
import type { OnChanges, OnInit, SimpleChanges } from '@angular/core'
import type { SemanticColor, Size } from '@umstack/core'

@Component({
  selector: 'um-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <label
      class="switch"
      [attr.data-color]="color()"
      [attr.data-size]="size()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.data-readonly]="readOnly() ? 'true' : null"
      [attr.data-disable-animation]="disableAnimation() ? '' : null"
    >
      <input
        #inputEl
        class="switch-input"
        type="checkbox"
        role="switch"
        [id]="switchId() ?? null"
        [name]="name() ?? null"
        [value]="inputValue()"
        [checked]="currentChecked()"
        [disabled]="disabled()"
        [attr.aria-readonly]="readOnly() ? 'true' : null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        [attr.aria-describedby]="ariaDescribedby() || null"
        [required]="required() && !readOnly()"
        (click)="onClick($event)"
        (change)="onChange($event)"
      />
      <span class="switch-wrapper" aria-hidden="true">
        <ng-content select="[startContent]">
        </ng-content>
        <span class="switch-thumb">
          <ng-content select="[thumbIcon]">
          </ng-content>
        </span>
        <ng-content select="[endContent]">
        </ng-content>
      </span>
      <span class="switch-label"><ng-content /></span>
    </label>
  `,
})
export class UmSwitch implements OnChanges, OnInit {
  readonly color = input<SemanticColor>('primary')
  readonly size = input<Size>('md')
  readonly disableAnimation = input(false)
  readonly switchId = input<string | undefined>(undefined)
  readonly name = input<string | undefined>(undefined)
  readonly value = input<string | undefined>(undefined)
  readonly checked = model(false)
  readonly defaultChecked = input(false)
  readonly disabled = input(false)
  readonly readOnly = input(false)
  readonly required = input(false)
  readonly ariaLabel = input<string | undefined>(undefined)
  readonly ariaLabelledby = input<string | undefined>(undefined)
  readonly ariaDescribedby = input<string | undefined>(undefined)

  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('inputEl')
  private hasCheckedInput = false
  private initialChecked = false
  private initialized = false

  protected inputValue = () => this.value() ?? 'on'
  protected currentChecked = () => {
    const checked = this.checked()
    return this.initialized ? checked : this.initialChecked
  }

  constructor() {
    const destroy = inject(DestroyRef)
    afterNextRender(() => {
      const input = this.inputEl().nativeElement
      input.defaultChecked = this.initialChecked
      input.checked = this.initialChecked
      this.initialized = true
      // The native field is synchronized before model output subscribers run.
      this.checked.set(this.initialChecked)
      input.checked = this.checked()
      const form = input.form
      const onReset = (event: Event) => {
        queueMicrotask(() => {
          if (event.defaultPrevented || destroy.destroyed) return
          input.checked = this.initialChecked
          this.checked.set(this.initialChecked)
          input.checked = this.checked()
        })
      }
      form?.addEventListener('reset', onReset)
      destroy.onDestroy(() => form?.removeEventListener('reset', onReset))
    })
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['checked']) this.hasCheckedInput = true
  }

  ngOnInit(): void {
    this.initialChecked = this.hasCheckedInput ? this.checked() : this.defaultChecked()
  }

  onClick(event: MouseEvent): void {
    if (this.disabled() || this.readOnly()) event.preventDefault()
  }

  onChange(event: Event): void {
    const input = event.target as HTMLInputElement
    if (!this.disabled() && !this.readOnly()) this.checked.set(input.checked)
    input.checked = this.checked()
  }
}
