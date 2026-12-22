import '@angular/compiler'
import {
  Component,
  createComponent,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { checkboxGroupContract } from '../../core/test-support/checkbox-group-contract.js'
import type {
  CheckboxGroupTestOptions,
  CheckboxTestItem,
} from '../../core/test-support/checkbox-group-contract.js'
import { UmCheckboxGroup } from '../dist/checkbox-group.js'
import { UmCheckbox } from '../dist/checkbox.js'

class CheckboxGroupHost {
  readonly options = signal<CheckboxGroupTestOptions>({ group: {} })

  onGroupChange(value: string[]): void {
    this.options().group.onValueChange?.(value)
  }

  onItemChange(item: CheckboxTestItem, checked: boolean): void {
    item.onValueChange?.(checked)
  }
}

Component({
  standalone: true,
  imports: [UmCheckboxGroup, UmCheckbox],
  template: `
    <form [noValidate]="options().noValidate ?? false">
      <um-checkbox-group
        [value]="options().group.value"
        [defaultValue]="options().group.defaultValue"
        [name]="options().group.name"
        [label]="options().group.label"
        [description]="options().group.description"
        [errorMessage]="options().group.errorMessage"
        [orientation]="options().group.orientation"
        [color]="options().group.color"
        [size]="options().group.size"
        [radius]="options().group.radius"
        [lineThrough]="options().group.lineThrough"
        [disableAnimation]="options().group.disableAnimation"
        [disabled]="options().group.disabled"
        [readOnly]="options().group.readOnly"
        [required]="options().group.required"
        [validationBehavior]="options().group.validationBehavior"
        [validationState]="options().group.validationState"
        [validate]="options().group.validate"
        [aria-label]="options().group['aria-label']"
        [aria-describedby]="options().group['aria-describedby']"
        (valueChange)="onGroupChange($event)"
      >
        @for (item of options().items ?? []; track item.value) {
          <um-checkbox
            [value]="item.value"
            [disabled]="item.disabled ?? false"
            [readOnly]="item.readOnly ?? false"
            [required]="item.required ?? false"
            [indeterminate]="item.indeterminate ?? false"
            [color]="item.color"
            [size]="item.size"
            [radius]="item.radius"
            [lineThrough]="item.lineThrough"
            [disableAnimation]="item.disableAnimation"
            (valueChange)="onItemChange(item, $event)"
          ><strong>{{ item.label ?? item.value }}</strong></um-checkbox>
        }
        @if (options().nested) {
          <um-checkbox-group name="inner" description="Inner help">
            <um-checkbox value="a">Inner A</um-checkbox>
          </um-checkbox-group>
        }
      </um-checkbox-group>
    </form>
  `,
})(CheckboxGroupHost)

checkboxGroupContract('Angular', async (initial) => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const container = document.createElement('div')
  document.body.append(container)
  const ref = createComponent(CheckboxGroupHost, {
    environmentInjector: app.injector,
    hostElement: container,
  })
  ref.instance.options.set(initial)
  app.attachView(ref.hostView)
  const flush = async () => {
    app.tick()
    await Promise.resolve()
    app.tick()
  }
  await flush()
  return {
    container,
    flush,
    async update(next) {
      ref.instance.options.update((current) => ({ ...current, ...next }))
      await flush()
    },
    destroy() {
      ref.destroy()
      app.destroy()
    },
  }
})
