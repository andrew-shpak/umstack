import '@umstack/core/css/pagination'
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core'
import {
  clampPage,
  cls,
  pageCount,
  paginationControls,
  paginationKeyTarget,
  paginationTarget,
} from '@umstack/core'
import type {
  PaginationControl,
  PaginationControlValue,
  PaginationItem,
  PaginationOptions,
  Radius,
  SemanticColor,
  Size,
} from '@umstack/core'

export type { PaginationControl, PaginationControlValue, PaginationItem, PaginationOptions }

@Component({
  selector: 'um-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <nav
      #navEl
      [class]="cls('pagination', classNames()?.base, class())"
      [attr.aria-label]="ariaLabel() ?? label() ?? 'Pagination'"
      [attr.data-size]="size() ?? null"
      [attr.data-color]="color() ?? null"
      [attr.data-radius]="radius() ?? null"
      [attr.style]="style() ?? null"
      [attr.dir]="dir() ?? null"
      (keydown)="onKeydown($event)"
      (focusin)="onFocusIn($event)"
      (focusout)="onFocusOut($event)"
    >
      @for (item of controls(); track item.value) {
        @if (compact() && item.value === 'next') {
          <span
            [class]="cls('pagination-summary', classNames()?.summary)"
            aria-live="polite"
            aria-atomic="true"
          >{{ currentPage() }} / {{ resolvedTotal() }}</span>
        }
        <button
          type="button"
          [class]="itemClass(item)"
          [attr.data-control]="item.value"
          [attr.aria-label]="item.label"
          [attr.aria-current]="item.selected ? 'page' : null"
          [disabled]="item.disabled"
          (click)="select(item.page)"
        >
          <span [class.pagination-chevron]="item.value === 'previous' || item.value === 'next'">{{ item.text }}</span>
        </button>
      }
    </nav>
  `,
})
export class UmPagination implements OnInit {
  readonly total = input.required<number>()
  readonly page = input<number | undefined>(undefined)
  readonly defaultPage = input<number | undefined>(undefined)
  readonly siblings = input<number | undefined>(undefined)
  readonly boundaries = input<number | undefined>(undefined)
  readonly dotsJump = input<number | undefined>(undefined)
  readonly disabled = input<boolean | undefined>(undefined)
  readonly showControls = input<boolean | undefined>(undefined)
  readonly loop = input<boolean | undefined>(undefined)
  readonly compact = input<boolean | undefined>(undefined)
  readonly size = input<Size | undefined>(undefined)
  readonly color = input<SemanticColor | undefined>(undefined)
  readonly radius = input<Radius | undefined>(undefined)
  readonly label = input<string | undefined>(undefined)
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' })
  readonly getItemAriaLabel = input<((value: PaginationControlValue, page: number) => string) | undefined>(undefined)
  readonly classNames = input<PaginationOptions['classNames'] | undefined>(undefined)
  readonly class = input<string | undefined>(undefined)
  readonly style = input<string | undefined>(undefined)
  readonly dir = input<'ltr' | 'rtl' | undefined>(undefined)

  readonly pageChange = output<number>()

  protected readonly cls = cls
  private readonly navEl = viewChild<ElementRef<HTMLElement>>('navEl')
  private readonly internalPage = signal<number | undefined>(undefined)
  private initialized = false
  private pendingFocus = false
  private lastFocusedButton: HTMLButtonElement | undefined

  protected readonly resolvedTotal = computed(() => pageCount(this.total()))
  protected readonly currentPage = computed(() => {
    const controlled = this.page()
    if (controlled !== undefined) return clampPage(controlled, this.resolvedTotal())
    const current = this.internalPage()
    return clampPage(current ?? this.defaultPage() ?? 1, this.resolvedTotal())
  })
  protected readonly controls = computed<PaginationControl[]>(() =>
    paginationControls({
      total: this.total(),
      page: this.currentPage(),
      siblings: this.siblings(),
      boundaries: this.boundaries(),
      dotsJump: this.dotsJump(),
      disabled: this.disabled(),
      showControls: this.showControls(),
      loop: this.loop(),
      compact: this.compact(),
      size: this.size(),
      color: this.color(),
      radius: this.radius(),
      label: this.label(),
      getItemAriaLabel: this.getItemAriaLabel(),
      classNames: this.classNames(),
    }),
  )

  constructor() {
    afterRenderEffect(() => {
      this.controls()
      this.currentPage()
      const nav = this.navEl()?.nativeElement
      if (!nav || !nav.isConnected) return
      if (this.pendingFocus) {
        this.pendingFocus = false
        this.focusCurrent(nav)
        return
      }
      const active = this.lastFocusedButton
      if (
        active &&
        (!nav.contains(active) || active.disabled) &&
        (document.activeElement === document.body || document.activeElement === active || !document.activeElement)
      ) {
        this.focusCurrent(nav)
      }
    })
  }

  ngOnInit(): void {
    if (!this.initialized) {
      this.initialized = true
      if (this.internalPage() === undefined) {
        this.internalPage.set(this.defaultPage() ?? 1)
      }
    }
  }

  protected itemClass(item: PaginationControl): string {
    const names = this.classNames()
    return cls(
      'pagination-item',
      names?.item,
      item.value === 'previous' ? names?.previous : item.value === 'next' ? names?.next : undefined,
    )
  }

  protected select(target: number, focus = false): void {
    if (this.disabled()) return
    const next = paginationTarget(target, this.resolvedTotal(), this.loop())
    const changed = next !== this.currentPage()
    if (changed) {
      if (this.page() === undefined) this.internalPage.set(next)
      this.pageChange.emit(next)
    }
    if (focus) {
      if (changed) {
        this.pendingFocus = true
      } else {
        const nav = this.navEl()?.nativeElement
        if (nav) this.focusCurrent(nav)
      }
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled() || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
    const nav = this.navEl()?.nativeElement
    if (!nav) return
    const rtl = typeof getComputedStyle !== 'undefined' && getComputedStyle(nav).direction === 'rtl'
    const next = paginationKeyTarget(event.key, this.currentPage(), this.resolvedTotal(), rtl)
    if (next === undefined) return
    event.preventDefault()
    this.select(next, true)
  }

  protected onFocusIn(event: FocusEvent): void {
    if (event.target instanceof HTMLButtonElement) {
      this.lastFocusedButton = event.target
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    const nav = this.navEl()?.nativeElement
    const related = event.relatedTarget
    if (related instanceof Node && nav && !nav.contains(related)) {
      this.lastFocusedButton = undefined
    }
  }

  private focusCurrent(nav: HTMLElement): void {
    const target =
      nav.querySelector<HTMLButtonElement>('button[aria-current="page"]:not(:disabled)') ??
      nav.querySelector<HTMLButtonElement>('button:not(:disabled)')
    if (target) {
      target.focus()
      this.lastFocusedButton = target
    }
  }
}
