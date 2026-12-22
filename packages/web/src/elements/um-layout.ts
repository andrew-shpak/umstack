import '@umstack/core/css/layout'
import { aspectRatioStyle, gridStyle, stackStyle } from '@umstack/core'

export type {
  AspectRatioOptions,
  ContainerOptions,
  ContainerSize,
  GridOptions,
  LayoutAlign,
  LayoutJustify,
  StackOptions,
} from '@umstack/core'

const LAYOUT_ALIGNS = new Set(['start', 'center', 'end', 'stretch', 'baseline'])
const LAYOUT_JUSTIFIES = new Set(['start', 'center', 'end', 'between', 'around', 'evenly'])
const CONTAINER_SIZES = new Set(['sm', 'md', 'lg', 'xl', '2xl', 'full'])

function applyStyleProps(element: HTMLElement, styles: Record<string, string | undefined>) {
  for (const [name, value] of Object.entries(styles)) {
    if (value === undefined) element.style.removeProperty(name)
    else element.style.setProperty(name, value)
  }
}

abstract class UmLayoutBox extends HTMLElement {
  protected root: HTMLDivElement | undefined
  private observer: MutationObserver | undefined
  protected abstract readonly rootClassName: string

  connectedCallback() {
    if (!this.root) {
      this.root = document.createElement('div')
      this.root.className = this.rootClassName
      this.append(this.root)
    } else if (this.root.parentNode !== this) {
      this.append(this.root)
    }
    this.observer?.disconnect()
    this.observer = new MutationObserver(() => this.adopt())
    this.observer.observe(this, { childList: true })
    this.adopt()
    this.patch()
  }

  disconnectedCallback() {
    this.observer?.disconnect()
  }

  attributeChangedCallback() {
    if (this.isConnected && this.root) this.patch()
  }

  protected adopt() {
    const root = this.root
    if (!root) return
    for (const node of [...this.childNodes]) {
      if (node !== root) root.append(node)
    }
  }

  protected abstract patch(): void
}

export class UmStack extends UmLayoutBox {
  static observedAttributes = ['direction', 'gap', 'align', 'justify', 'wrap']
  protected readonly rootClassName = 'layout-stack'

  protected patch() {
    const root = this.root!
    const direction = this.getAttribute('direction')
    root.dataset.direction = direction === 'horizontal' ? 'horizontal' : 'vertical'
    const align = this.getAttribute('align')
    if (align && LAYOUT_ALIGNS.has(align)) root.dataset.align = align
    else delete root.dataset.align
    const justify = this.getAttribute('justify')
    if (justify && LAYOUT_JUSTIFIES.has(justify)) root.dataset.justify = justify
    else delete root.dataset.justify
    if (this.hasAttribute('wrap')) root.dataset.wrap = ''
    else delete root.dataset.wrap
    applyStyleProps(root, stackStyle({ gap: this.getAttribute('gap') ?? undefined }))
  }
}

export class UmGrid extends UmLayoutBox {
  static observedAttributes = ['columns', 'min-item-width', 'gap']
  protected readonly rootClassName = 'layout-grid'

  protected patch() {
    const root = this.root!
    const rawColumns = this.getAttribute('columns')
    const columns = rawColumns !== null && rawColumns.trim() !== '' ? Number(rawColumns) : undefined
    const minItemWidth = this.getAttribute('min-item-width') ?? undefined
    const gap = this.getAttribute('gap') ?? undefined
    const styles = gridStyle({ columns, minItemWidth, gap })
    applyStyleProps(root, styles)
    if (styles['--grid-min'] !== undefined) root.dataset.autoFit = ''
    else delete root.dataset.autoFit
  }
}

export class UmContainer extends UmLayoutBox {
  static observedAttributes = ['size', 'flush']
  protected readonly rootClassName = 'layout-container'

  protected patch() {
    const root = this.root!
    const size = this.getAttribute('size')
    root.dataset.size = size && CONTAINER_SIZES.has(size) ? size : 'lg'
    if (this.hasAttribute('flush')) root.dataset.flush = ''
    else delete root.dataset.flush
  }
}

export class UmAspectRatio extends UmLayoutBox {
  static observedAttributes = ['ratio']
  protected readonly rootClassName = 'aspect-ratio'

  protected patch() {
    applyStyleProps(this.root!, aspectRatioStyle({ ratio: this.getAttribute('ratio') ?? undefined }))
  }
}
