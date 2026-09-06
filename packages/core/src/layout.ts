import type { Orientation } from './types.js'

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
  if (start && end) delete node.dataset.scroll
  else node.dataset.scroll = start ? 'end' : end ? 'start' : 'both'
}

export function observeScrollShadow(node: HTMLElement, orientation: () => Orientation = () => 'vertical'): () => void {
  const update = () => updateScrollShadow(node, orientation())
  const resize = new ResizeObserver(update)
  const observeSize = () => {
    resize.disconnect()
    resize.observe(node)
    for (const child of node.children) resize.observe(child)
    update()
  }
  const content = new MutationObserver(observeSize)
  content.observe(node, { childList: true, subtree: true, characterData: true })
  node.addEventListener('scroll', update)
  observeSize()
  return () => { resize.disconnect(); content.disconnect(); node.removeEventListener('scroll', update) }
}
