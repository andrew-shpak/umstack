export interface ElementSize {
  width: number
  height: number
}

/** Report the border-box size now and after each resize. Returns the cleanup function. */
export function observeElementSize(element: Element, listener: (size: ElementSize) => void): () => void {
  if (typeof ResizeObserver === 'undefined') return () => {}
  let current: ElementSize | undefined
  const observer = new ResizeObserver(entries => {
    const entry = entries.at(-1)
    if (!entry) return
    const box = entry.borderBoxSize?.[0]
    const vertical = box && getComputedStyle(element).writingMode.startsWith('vertical')
    const rect = box ? undefined : element.getBoundingClientRect()
    const size = {
      width: box ? (vertical ? box.blockSize : box.inlineSize) : rect!.width,
      height: box ? (vertical ? box.inlineSize : box.blockSize) : rect!.height,
    }
    if (current?.width === size.width && current.height === size.height) return
    current = size
    listener(size)
  })
  observer.observe(element, { box: 'border-box' })
  return () => observer.disconnect()
}
