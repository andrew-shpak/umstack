import '@umstack/core/css/layout'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core'
import {
  aspectRatioStyle,
  cls,
  gridStyle,
  stackStyle,
} from '@umstack/core'
import type {
  AspectRatioOptions,
  ContainerOptions,
  ContainerSize,
  GridOptions,
  LayoutAlign,
  LayoutJustify,
  Orientation,
  StackOptions,
} from '@umstack/core'

export type {
  AspectRatioOptions,
  ContainerOptions,
  ContainerSize,
  GridOptions,
  LayoutAlign,
  LayoutJustify,
  Orientation,
  StackOptions,
}

@Component({
  selector: 'um-stack',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      [class]="cls('layout-stack', class())"
      [attr.data-direction]="direction() ?? null"
      [attr.data-align]="align() ?? null"
      [attr.data-justify]="justify() ?? null"
      [attr.data-wrap]="wrap() ? '' : null"
      [style.--stack-gap]="styles()['--stack-gap'] ?? null"
    >
      <ng-content />
    </div>
  `,
})
export class UmStack {
  readonly direction = input<Orientation | undefined>(undefined)
  readonly gap = input<number | string | undefined>(undefined)
  readonly align = input<LayoutAlign | undefined>(undefined)
  readonly justify = input<LayoutJustify | undefined>(undefined)
  readonly wrap = input(false)
  readonly class = input<string | undefined>(undefined)

  protected readonly cls = cls
  protected readonly styles = computed(() => stackStyle({ gap: this.gap() }))
}

@Component({
  selector: 'um-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      [class]="cls('layout-grid', class())"
      [attr.data-auto-fit]="autoFit() ? '' : null"
      [style.--grid-columns]="styles()['--grid-columns'] ?? null"
      [style.--grid-min]="styles()['--grid-min'] ?? null"
      [style.--grid-gap]="styles()['--grid-gap'] ?? null"
    >
      <ng-content />
    </div>
  `,
})
export class UmGrid {
  readonly columns = input<number | undefined>(undefined)
  readonly minItemWidth = input<number | string | undefined>(undefined)
  readonly gap = input<number | string | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)

  protected readonly cls = cls
  protected readonly styles = computed(() =>
    gridStyle({
      columns: this.columns(),
      minItemWidth: this.minItemWidth(),
      gap: this.gap(),
    }),
  )
  protected readonly autoFit = computed(() => this.styles()['--grid-min'] !== undefined)
}

@Component({
  selector: 'um-container',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      [class]="cls('layout-container', class())"
      [attr.data-size]="size() ?? null"
      [attr.data-flush]="flush() ? '' : null"
    >
      <ng-content />
    </div>
  `,
})
export class UmContainer {
  readonly size = input<ContainerSize | undefined>(undefined)
  readonly flush = input(false)
  readonly class = input<string | undefined>(undefined)

  protected readonly cls = cls
}

@Component({
  selector: 'um-aspect-ratio',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div
      [class]="cls('aspect-ratio', class())"
      [style.--aspect-ratio]="styles()['--aspect-ratio'] ?? null"
    >
      <ng-content />
    </div>
  `,
})
export class UmAspectRatio {
  readonly ratio = input<number | string | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)

  protected readonly cls = cls
  protected readonly styles = computed(() => aspectRatioStyle({ ratio: this.ratio() }))
}
