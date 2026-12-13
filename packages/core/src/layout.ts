import type { Orientation } from './types.js'

export function tooltipPlacementSide(placement: string): 'top' | 'bottom' | 'left' | 'right' {
  if (placement.startsWith('top')) return 'top'
  if (placement.startsWith('bottom')) return 'bottom'
  if (placement.startsWith('left')) return 'left'
  return 'right'
}

/** Numeric dimensions are pixels; explicit CSS lengths remain intact. */
export function cssLength(value: string | number | null | undefined): string | undefined {
  if (value == null || String(value).trim() === '') return
  const number = Number(value)
  if (Number.isFinite(number)) return `${number}px`
  return typeof value === 'string' ? value : undefined
}

export function updateScrollShadow(node: HTMLElement, orientation: Orientation = 'vertical') {
  const vertical = orientation === 'vertical'
  const position = vertical ? node.scrollTop : Math.abs(node.scrollLeft)
  const extent = vertical ? node.scrollHeight - node.clientHeight : node.scrollWidth - node.clientWidth
  const start = position <= 1
  const end = position >= extent - 1
  const state = start && end ? undefined : start ? 'end' : end ? 'start' : 'both'
  if (node.dataset.scroll === state) return
  if (state === undefined) delete node.dataset.scroll
  else node.dataset.scroll = state
}

export function observeScrollShadow(node: HTMLElement, orientation: () => Orientation = () => 'vertical'): () => void {
  const update = () => updateScrollShadow(node, orientation())
  const resize = new ResizeObserver(update)
  const observed = new Set<Element>()
  const observeSize = () => {
    const children = new Set(node.children)
    for (const child of observed) {
      if (!children.has(child)) { resize.unobserve(child); observed.delete(child) }
    }
    for (const child of children) {
      if (!observed.has(child)) { resize.observe(child); observed.add(child) }
    }
    update()
  }
  const content = new MutationObserver(observeSize)
  content.observe(node, { childList: true, subtree: true, characterData: true })
  node.addEventListener('scroll', update)
  resize.observe(node)
  observeSize()
  return () => { resize.disconnect(); observed.clear(); content.disconnect(); node.removeEventListener('scroll', update) }
}
