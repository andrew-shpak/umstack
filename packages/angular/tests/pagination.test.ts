import '@angular/compiler'
import {
  Component,
  createComponent,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { paginationContract } from '../../core/test-support/pagination-contract.js'
import type { PaginationTestProps } from '../../core/test-support/pagination-contract.js'
import { UmPagination } from '../dist/pagination.js'

class PaginationHost {
  readonly props = signal<PaginationTestProps>({ total: 1 })
  onPageChange(page: number): void {
    this.props().onPageChange?.(page)
  }
}

Component({
  standalone: true,
  imports: [UmPagination],
  template: `
    <um-pagination
      [total]="props().total"
      [page]="props().page"
      [defaultPage]="props().defaultPage"
      [siblings]="props().siblings"
      [boundaries]="props().boundaries"
      [dotsJump]="props().dotsJump"
      [disabled]="props().disabled"
      [showControls]="props().showControls"
      [loop]="props().loop"
      [compact]="props().compact"
      [size]="props().size"
      [color]="props().color"
      [radius]="props().radius"
      [label]="props().label"
      [getItemAriaLabel]="props().getItemAriaLabel"
      [classNames]="props().classNames"
      [class]="props().class"
      [style]="props().style"
      [dir]="props().dir"
      (pageChange)="onPageChange($event)"
    />
  `,
})(PaginationHost)

paginationContract('Angular', async (initial) => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const container = document.createElement('div')
  document.body.append(container)
  const ref = createComponent(PaginationHost, {
    environmentInjector: app.injector,
    hostElement: container,
  })
  ref.instance.props.set(initial)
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
      ref.instance.props.update((current) => ({ ...current, ...next }))
      await flush()
    },
    destroy() {
      ref.destroy()
      app.destroy()
    },
  }
})
