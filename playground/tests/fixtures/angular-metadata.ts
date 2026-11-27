import '@angular/compiler'
import { Component, createComponent, signal } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { UmCheckbox } from '@umstack/angular/checkbox'
import { UmTextarea } from '@umstack/angular/textarea'
import { UmTooltip } from '@umstack/angular/tooltip'

@Component({
  selector: 'angular-metadata-fixture',
  imports: [UmCheckbox, UmTextarea, UmTooltip],
  template: `
    <um-checkbox color="secondary" size="lg" [disableAnimation]="true"
      [aria-label]="'Include archived courses'" [(checked)]="checked"
      (checkedChange)="countChange()">
      Archived courses
    </um-checkbox>
    <output aria-label="Checkbox changes">{{ changes() }} changes, {{ checked() ? 'checked' : 'unchecked' }}</output>
    <um-textarea label="Notes" [minLength]="2" [maxLength]="12" />
    <um-tooltip [content]="'Downloads a CSV file'" [placement]="placement()"
      [showArrow]="showArrow()" [disableAnimation]="true">
      <button class="btn" type="button">Export roster</button>
    </um-tooltip>
    <button type="button" (click)="placement.set('top'); showArrow.set(false)">Move tooltip above</button>
  `,
})
class AngularMetadataFixture {
  readonly checked = signal(false)
  readonly changes = signal(0)
  readonly placement = signal<'top' | 'bottom'>('bottom')
  readonly showArrow = signal(true)

  countChange() {
    this.changes.update(count => count + 1)
  }
}

document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const app = await createApplication()
const ref = createComponent(AngularMetadataFixture, {
  environmentInjector: app.injector,
  hostElement: document.querySelector('main')!,
})
app.attachView(ref.hostView)
app.tick()
