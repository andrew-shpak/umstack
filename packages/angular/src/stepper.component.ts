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
import '@umstack/core/css/stepper'

let nextId = 0
@Component({
  selector: 'um-stepper',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <nav
      #rootEl
      [class]="cls('stepper', p.class)"
      [attr.aria-label]="p.label ?? 'Progress'"
      [attr.data-orientation]="p.orientation"
      [attr.data-disabled]="p.disabled || undefined"
      [attr.data-disable-animation]="p.disableAnimation ? '' : undefined"
    >
      <ol class="stepper-list">
        <ng-content />
      </ol>
    </nav>
  `,
})
export class UmStepper {
  readonly activeStep = input<string | undefined>(undefined)
  readonly defaultActiveStep = input<string | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(false)
  readonly error = input<boolean | undefined>(false)
  readonly disableAnimation = input<boolean | undefined>(false)
  readonly orientation = input<Orientation | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)
  readonly id = `um-stepper-${++nextId}`
  readonly cls = cls
  get p() {
    return {
      activeStep: this.activeStep(),
      defaultActiveStep: this.defaultActiveStep(),
      label: this.label(),
      disabled: this.disabled(),
      error: this.error(),
      disableAnimation: this.disableAnimation(),
      orientation: this.orientation(),
      class: this.class(),
    }
  }
  readonly rootEl = viewChild.required<ElementRef<HTMLElement>>('rootEl')
  readonly activeStepChange = output<string>()
  binding: ReturnType<typeof bindStepper> | undefined
  constructor() {
    effect(() => {
      this.p
      this.binding?.sync()
    })
    inject(DestroyRef).onDestroy(() => this.binding?.dispose())
  }
  ngAfterViewInit() {
    this.binding = bindStepper(this.rootEl().nativeElement, () => ({
      ...this.p,
      onActiveStepChange: (value) => this.activeStepChange.emit(value),
    }))
  }
}

export { UmStepperItem } from './stepper-item.component.js'
