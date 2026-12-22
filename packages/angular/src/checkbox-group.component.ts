import '@umstack/core/css/checkbox-group'
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core'
import { CheckboxGroupState, cls, mergeAriaIds } from '@umstack/core'
import type {
  CheckboxGroupBinding,
  CheckboxGroupConfiguration,
  CheckboxGroupOptions,
  CheckboxGroupSnapshot,
  Orientation,
  Radius,
  SemanticColor,
  Size,
  ValidationBehavior,
  ValidationState,
} from '@umstack/core'
import { CHECKBOX_GROUP_BINDING } from './checkbox-group-context.js'

export type {
  CheckboxGroupBinding,
  CheckboxGroupConfiguration,
  CheckboxGroupOptions,
  CheckboxGroupSnapshot,
}
export { CHECKBOX_GROUP_BINDING }

let nextGroupId = 0

@Component({
  selector: 'um-checkbox-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  providers: [
    {
      provide: CHECKBOX_GROUP_BINDING,
      useFactory: () => inject(UmCheckboxGroup).binding,
    },
  ],
  template: `
    <fieldset
      #fieldsetEl
      [class]="cls('checkbox-group', class())"
      [disabled]="disabled() ?? false"
      [attr.aria-label]="ariaLabel() ?? null"
      [attr.aria-labelledby]="ariaLabelledby() ?? null"
      [attr.aria-describedby]="describedBy() ?? null"
      [attr.data-invalid]="snapshot().invalid ? 'true' : null"
      [attr.data-required]="required() ? 'true' : null"
      [attr.data-orientation]="orientation() ?? null"
    >
      @if (label()) {
        <legend class="checkbox-group-label">{{ label() }}</legend>
      }
      <div class="checkbox-group-options"><ng-content /></div>
      @if (snapshot().helper) {
        <div [id]="snapshot().helperId" class="checkbox-group-helper">{{ snapshot().helper }}</div>
      }
    </fieldset>
  `,
})
export class UmCheckboxGroup {
  readonly value = input<readonly string[] | undefined>(undefined)
  readonly defaultValue = input<readonly string[] | undefined>(undefined)
  readonly name = input<string | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly description = input<string | undefined>(undefined)
  readonly errorMessage = input<string | undefined>(undefined)
  readonly orientation = input<Orientation | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly lineThrough = input<boolean | undefined>(undefined)
  readonly disableAnimation = input<boolean | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(undefined)
  readonly readOnly = input<boolean | undefined>(undefined)
  readonly required = input<boolean | undefined>(undefined)
  readonly validationBehavior = input<ValidationBehavior | undefined>(undefined)
  readonly validationState = input<ValidationState | undefined>(undefined)
  readonly validate = input<((value: readonly string[]) => string | undefined | null) | undefined>(undefined)
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' })
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' })
  readonly class = input<string | undefined>(undefined)

  readonly valueChange = output<string[]>()

  protected readonly cls = cls
  private readonly fieldsetEl = viewChild.required<ElementRef<HTMLFieldSetElement>>('fieldsetEl')
  private readonly state = new CheckboxGroupState()
  private readonly version = signal(0)
  private readonly noValidate = signal(false)
  private readonly helperId = `um-checkbox-group-${++nextGroupId}-helper`
  private readonly inputs = new Set<() => void>()

  readonly snapshot = computed<CheckboxGroupSnapshot>(() => {
    this.version()
    const options: CheckboxGroupConfiguration = {
      value: this.value(),
      defaultValue: this.defaultValue(),
      name: this.name(),
      label: this.label(),
      description: this.description(),
      errorMessage: this.errorMessage(),
      orientation: this.orientation(),
      color: this.color(),
      size: this.size(),
      radius: this.radius(),
      lineThrough: this.lineThrough(),
      disableAnimation: this.disableAnimation(),
      disabled: this.disabled(),
      readOnly: this.readOnly(),
      required: this.required(),
      validationBehavior: this.validationBehavior() ?? (this.noValidate() ? 'aria' : 'native'),
      validationState: this.validationState(),
      validate: this.validate(),
    }
    this.state.update(options)
    const invalid = this.state.invalid
    const helper = invalid ? this.state.error : options.description
    return {
      value: this.state.value,
      defaultValue: this.state.defaultValue,
      invalid,
      nativeError: this.state.nativeError,
      helper,
      helperId: helper ? this.helperId : undefined,
      options,
    }
  })

  protected readonly describedBy = computed(() =>
    mergeAriaIds(this.ariaDescribedby(), this.snapshot().helperId),
  )

  readonly binding: CheckboxGroupBinding = this.createBinding()

  constructor() {
    const destroyRef = inject(DestroyRef)

    afterRenderEffect(() => {
      this.snapshot()
      untracked(() => this.syncInputs())
    })

    afterNextRender(() => {
      const form = this.fieldsetEl().nativeElement.closest('form')
      if (!form) return
      let active = true
      const updateForm = () => {
        this.noValidate.set(form.noValidate)
      }
      const onReset = (event: Event) => {
        queueMicrotask(() => {
          if (!active || event.defaultPrevented) return
          this.state.reset()
          this.version.update((v) => v + 1)
          this.syncInputs()
        })
      }
      updateForm()
      form.addEventListener('reset', onReset)
      const observer = typeof MutationObserver !== 'undefined' ? new MutationObserver(updateForm) : undefined
      observer?.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
      destroyRef.onDestroy(() => {
        active = false
        form.removeEventListener('reset', onReset)
        observer?.disconnect()
      })
    })

    destroyRef.onDestroy(() => {
      this.inputs.clear()
    })
  }

  private createBinding(): CheckboxGroupBinding {
    const self = this
    return {
      get snapshot() {
        return self.snapshot()
      },
      select: (value: string, checked: boolean) => {
        self.snapshot()
        const next = self.state.select(value, checked)
        if (!next) return
        self.version.update((v) => v + 1)
        self.syncInputs()
        self.valueChange.emit(next)
      },
      reportInvalid: () => {
        self.state.reportInvalid()
        self.version.update((v) => v + 1)
      },
      register: (sync: () => void) => {
        self.inputs.add(sync)
        sync()
        return () => {
          self.inputs.delete(sync)
        }
      },
    }
  }

  private syncInputs(): void {
    for (const sync of this.inputs) sync()
  }
}
