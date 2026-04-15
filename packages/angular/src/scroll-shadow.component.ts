import '@umstack/core/css/scroll-shadow'
import {
  Component,
  ChangeDetectionStrategy,
  input,
  signal,
  ElementRef,
  viewChild,
  afterNextRender,
} from '@angular/core'
import type { Orientation, Size } from '@umstack/core'

@Component({
  selector: 'um-scroll-shadow',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
  },
  template: `
    <div
      #container
      class="scroll-shadow"
      [attr.data-size]="size() || null"
      [attr.data-orientation]="orientation()"
      [attr.data-scroll]="scrollState() || null"
      [attr.data-hide-scrollbar]="hideScrollBar() ? '' : null"
      (scroll)="updateScroll()"
    >
      <ng-content />
    </div>
  `,
})
export class UmScrollShadow {
  readonly size = input<Size | undefined>(undefined)
  readonly orientation = input<Orientation>('vertical')
  readonly hideScrollBar = input(false)

  protected readonly scrollState = signal<string | undefined>(undefined)
  private readonly container = viewChild<ElementRef<HTMLDivElement>>('container')

  constructor() {
    afterNextRender(() => this.updateScroll())
  }

  protected updateScroll() {
    const el = this.container()?.nativeElement
    if (!el) return

    const isVertical = this.orientation() === 'vertical'
    let atStart: boolean
    let atEnd: boolean

    if (isVertical) {
      atStart = el.scrollTop <= 1
      atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
    } else {
      atStart = el.scrollLeft <= 1
      atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    }

    if (atStart && atEnd) {
      this.scrollState.set(undefined)
    } else if (atStart) {
      this.scrollState.set('end')
    } else if (atEnd) {
      this.scrollState.set('start')
    } else {
      this.scrollState.set('both')
    }
  }
}
