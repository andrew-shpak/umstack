import '@umstack/core/css/image'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  signal,
} from '@angular/core'
import type { Shadow, Radius } from '@umstack/core'

@Component({
  selector: 'um-image',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      class="img-frame"
      [attr.data-shadow]="shadow() || null"
      [attr.data-radius]="radius() || null"
      [attr.data-loading]="!loaded() && !error() ? 'true' : null"
    >
      @if (!error()) {
        <img
          class="img"
          [src]="src()"
          [alt]="alt() ?? ''"
          [attr.width]="width() || null"
          [attr.height]="height() || null"
          [attr.loading]="imgLoading() || null"
          [attr.data-radius]="radius() || null"
          [attr.data-loaded]="loaded() ? 'true' : null"
          (load)="onLoad()"
          (error)="onError()"
        />
      }
      @if (error() && fallback()) {
        <span class="img-fallback">{{ fallback() }}</span>
      }
    </div>
  `,
})
export class UmImage {
  readonly src = input.required<string>()
  readonly alt = input<string | undefined>(undefined)
  readonly fallback = input<string | undefined>(undefined)
  readonly shadow = input<Shadow | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly width = input<number | string | undefined>(undefined)
  readonly height = input<number | string | undefined>(undefined)
  readonly imgLoading = input<'eager' | 'lazy' | undefined>(undefined)

  protected readonly loaded = signal(false)
  protected readonly error = signal(false)

  protected onLoad() {
    this.loaded.set(true)
  }

  protected onError() {
    this.error.set(true)
  }
}
